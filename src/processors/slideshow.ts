import { type App, MarkdownRenderChild, type Plugin, setIcon, TFile } from "obsidian";
import { t } from "../i18n";
import {
  clampCompareSplit,
  compareSplitAt,
  DEFAULT_COMPARE_SPLIT,
  DEFAULT_PICTURE_SHAPE,
  featureDetails,
  featureRemainder,
  heldWidth,
  imagesForLayout,
  linkpathCandidates,
  parseSlideshow,
  pictureShape,
  SLIDESHOW_LANGUAGE,
  slideshowCounter,
  stageShape,
  stepCompareSplit,
  stepIndex,
  stripJoinsRows,
  stripRows,
  type SlideshowBlock,
  type SlideshowImage
} from "../services/slideshow";
import { claimsHorizontal, classifyTouch } from "../services/slideshow-gesture";
import { applyIcon, installIconFont } from "../ui/icon-font";
import { pressable } from "../ui/pressable";
import { isElementLike, isNodeLike } from "../services/workspace-internals";
import type { PictureActionState } from "../services/picture-embed-actions";

/**
 * The two buttons Obsidian's bar over a picture gains in a note — open or
 * write its description, and star it — for the slideshow, which has no bar
 * of Obsidian's to join. Asked of the plugin's picture actions, so a press
 * here does what it does there and the two cannot disagree.
 */
export interface SlideshowPictureActions {
  stateFor(picture: TFile): PictureActionState;
  /** Answers whether a note was opened; false after a description was written. */
  describeOrOpenPicture(picture: TFile, event: Event): Promise<boolean>;
  /** The star as it stands now, or null when it could not be turned. */
  toggleFavoriteOf(picture: TFile): Promise<boolean | null>;
}

/**
 * Things in a block that answer a press of their own: a control, a tile, the
 * comparison's frame. A tap on one of these is that press, not a request for
 * the header's contents.
 */
const OWN_PRESS_SELECTOR =
  ".schreibstube-slideshow-control, .schreibstube-slideshow-tile, .schreibstube-slideshow-compare";

/**
 * The ```schreibstube-slideshow``` block: two or more images, as one stage
 * with prev/next controls (with or without a filmstrip of thumbnails), as one
 * large scene with its details beside it, all at once as a strip of equal
 * tiles or a masonry of uncropped ones, or as two pictures under a divider
 * the reader drags — each with a fullscreen view.
 *
 * This file is the wiring half: it resolves image paths against the vault and
 * builds the DOM. Every decision — what counts as an image, which layout was
 * asked for, which details stand beside the featured picture, where the
 * divider lands — lives in the tested `services/slideshow` module.
 */
export function registerSlideshow(
  plugin: Plugin,
  pictureActions: () => SlideshowPictureActions | null = () => null
): void {
  plugin.registerMarkdownCodeBlockProcessor(SLIDESHOW_LANGUAGE, (source, el, ctx) => {
    ctx.addChild(new Slideshow(plugin.app, el, source, ctx.sourcePath, pictureActions));
  });
}

/** An image, its file and where the vault serves it from; "" and null when it is not there. */
interface ResolvedImage extends SlideshowImage {
  url: string;
  file: TFile | null;
}

/** How long a written description takes to reach the metadata cache, near enough. */
const DESCRIPTION_SETTLE_MS = 1500;

/** Shows the picture actions for whichever image is current, or none. */
type PictureButtons = (image: ResolvedImage | undefined) => void;

/**
 * One set of picture buttons, as the block keeps track of it: the header's,
 * and the fullscreen view's while it is open.
 */
interface ButtonSet {
  /** Draws the buttons again for the picture they show, as it now stands. */
  redraw(): void;
  /** Turns the star, if these buttons show `file`. */
  showFavorite(file: TFile, favorite: boolean): void;
}

class Slideshow extends MarkdownRenderChild {
  /** Teardown for anything living outside `containerEl` — a document-level key
   *  listener and the fullscreen overlay, which are attached to `document.body`
   *  and so are not removed when Obsidian empties the block's element. */
  private readonly teardown: Array<() => void> = [];

  /**
   * Every set of picture buttons the block has on screen. A picture starred
   * or described in fullscreen is the same picture the header shows, and the
   * header went on showing it as it was until the reader turned away and back.
   */
  private readonly buttonSets = new Set<ButtonSet>();

  constructor(
    private readonly app: App,
    containerEl: HTMLElement,
    private readonly source: string,
    private readonly sourcePath: string,
    private readonly pictureActions: () => SlideshowPictureActions | null = () => null
  ) {
    super(containerEl);
  }

  override onload(): void {
    const result = parseSlideshow(this.source);
    if (!result.ok) {
      this.containerEl.createEl("div", {
        cls: "schreibstube-slideshow-error",
        text: t().common.notice(result.message)
      });
      return;
    }

    // The controls draw from the plugin's own icon font, which is installed
    // per window: a note in a popped-out window has its own document.
    installIconFont(this.containerEl.doc);
    this.render(result);
  }

  override onunload(): void {
    for (const off of this.teardown.splice(0)) off();
  }

  /** A vault-relative resource URL for an image path, or "" when it is not in
   *  the vault — the tile then shows its alt text with no picture. */
  private resolvePath(src: string): TFile | null {
    for (const path of linkpathCandidates(src)) {
      const file =
        this.app.metadataCache.getFirstLinkpathDest(path, this.sourcePath) ??
        this.app.vault.getAbstractFileByPath(path);
      if (file instanceof TFile) return file;
    }
    return null;
  }

  private render(block: SlideshowBlock): void {
    const images: ResolvedImage[] = imagesForLayout(block.layout, block.images).map((img) => {
      const file = this.resolvePath(img.src);
      return { ...img, file, url: file ? this.app.vault.getResourcePath(file) : "" };
    });

    const wrapper = this.containerEl.createEl("div", {
      cls: "schreibstube-slideshow",
      attr: {
        tabindex: "0",
        role: "region",
        "aria-label": regionLabel(block.layout, images.length),
        "data-layout": block.layout
      }
    });

    switch (block.layout) {
      case "feature":
        this.renderFeature(wrapper, images);
        break;
      case "strip":
      case "masonry":
        this.renderGallery(wrapper, images, block.layout);
        break;
      case "filmstrip":
        this.renderStage(wrapper, images, true);
        break;
      case "compare":
        this.renderCompare(wrapper, images);
        break;
      default:
        this.renderStage(wrapper, images, false);
    }

    wireReveal(wrapper);
  }

  /**
   * One stage, one image on it. The header carries the active image's alt text
   * as its caption, where it has always been. With `thumbnails`, every image
   * also sits in a strip under the stage, and pressing one puts it there.
   */
  private renderStage(wrapper: HTMLElement, images: ResolvedImage[], thumbnails: boolean): void {
    const header = wrapper.createEl("div", { cls: "schreibstube-slideshow-header" });
    const caption = header.createEl("span", {
      cls: "schreibstube-slideshow-caption",
      text: images[0]?.alt ?? ""
    });

    let current = 0;
    const actions = header.createEl("div", { cls: "schreibstube-slideshow-actions" });
    const { show: showButtons } = this.pictureButtons(actions, "schreibstube-slideshow-control");
    this.control(actions, "arrows-maximize", "expand", t().slideshow.fullscreen, () =>
      this.openFullscreen(images, current)
    );
    this.control(actions, "chevron-left", "chevron-left", t().slideshow.previous, () =>
      goTo(current - 1)
    );
    this.control(actions, "chevron-right", "chevron-right", t().slideshow.next, () =>
      goTo(current + 1)
    );
    showButtons(images[0]);

    const track = wrapper.createEl("div", { cls: "schreibstube-slideshow-track" });
    const slideEls = images.map((img, idx) => {
      const slide = track.createEl("div", { cls: "schreibstube-slideshow-slide" });
      slide.toggleClass("schreibstube-slideshow-slide-active", idx === 0);
      const image = slide.createEl("img");
      image.alt = img.alt;
      image.draggable = false;
      return image;
    });

    const thumbStrip = thumbnails
      ? wrapper.createEl("div", { cls: "schreibstube-slideshow-thumbs" })
      : null;
    const thumbEls = thumbStrip
      ? images.map((img, index) => {
          const thumb = this.tile(thumbStrip, "schreibstube-slideshow-thumb", () => goTo(index));
          fillTile(thumb, img, t().slideshow.showImage(index + 1));
          thumb.toggleClass("is-active", index === 0);
          // It takes its picture's width now, which moves every one after it.
          thumb.querySelector("img")?.addEventListener("load", () => {
            thumb.addClass("is-loaded");
            if (following) showThumb();
          });
          return thumb;
        })
      : [];

    // The row follows the picture on stage until the reader scrolls it by hand:
    // from then on a thumbnail that loads must not pull it back.
    let following = false;
    const showThumb = (): void => {
      const thumb = thumbEls[current];
      if (!thumbStrip || !thumb) return;
      // Scrolled by hand: scrollIntoView would scroll the note as well, to
      // bring the strip into view, every time the picture changes. Measured
      // against the row itself, wherever on the page the row stands.
      const box = thumb.getBoundingClientRect();
      const row = thumbStrip.getBoundingClientRect();
      thumbStrip.scrollTo({
        left: thumbStrip.scrollLeft + box.left - row.left - (row.width - box.width) / 2,
        behavior: "smooth"
      });
    };
    for (const type of ["pointerdown", "wheel", "touchstart"]) {
      thumbStrip?.addEventListener(type, () => (following = false), { passive: true });
    }

    // Probe every image off-DOM before assigning any src, then lock the track's
    // aspect-ratio to one that suits them all. Without this, text below the block jumps
    // as each image arrives at its own size.
    let settled = 0;
    const shapes: number[] = [];
    images.forEach((img, idx) => {
      const probe = new Image();
      const settle = (): void => {
        if (probe.naturalWidth > 0) {
          shapes.push(probe.naturalWidth / probe.naturalHeight);
        }
        const image = slideEls[idx];
        if (image) image.src = img.url;
        settled += 1;
        const shape = settled === images.length ? stageShape(shapes) : null;
        if (shape !== null) track.style.aspectRatio = String(shape);
      };
      probe.addEventListener("load", settle);
      probe.addEventListener("error", settle);
      probe.src = img.url;
    });

    const goTo = (next: number): void => {
      slideEls[current]?.parentElement?.removeClass("schreibstube-slideshow-slide-active");
      thumbEls[current]?.removeClass("is-active");
      current = stepIndex(current, next - current, images.length);
      slideEls[current]?.parentElement?.addClass("schreibstube-slideshow-slide-active");
      caption.textContent = images[current]?.alt ?? "";
      showButtons(images[current]);

      thumbEls[current]?.addClass("is-active");
      following = true;
      showThumb();
    };

    track.addEventListener("dblclick", () => {
      // On a phone the two taps of a double tap have each turned the header
      // on or off already; it is put away, so the reader comes back to the
      // picture alone whichever of them landed.
      wrapper.removeClass("is-revealed");
      this.openFullscreen(images, current);
    });
    wireArrowKeys(wrapper, (direction) => goTo(current + direction));
    // On the stage only: a sideways swipe along the thumbnails scrolls them.
    wireSwipe(track, (direction) => goTo(current + direction));
  }

  /**
   * One scene, several details: the featured image large, the next two beside
   * it as tiles that bring themselves forward when pressed. The header carries
   * the featured image's alt text, as the stage's does. The last detail counts
   * the pictures still waiting, which nothing else on screen would mention.
   */
  private renderFeature(wrapper: HTMLElement, images: ResolvedImage[]): void {
    const header = wrapper.createEl("div", { cls: "schreibstube-slideshow-header" });
    const caption = header.createEl("span", { cls: "schreibstube-slideshow-caption" });

    let current = 0;
    const actions = header.createEl("div", { cls: "schreibstube-slideshow-actions" });
    const { show: showButtons } = this.pictureButtons(actions, "schreibstube-slideshow-control");
    this.control(actions, "arrows-maximize", "expand", t().slideshow.fullscreen, () =>
      this.openFullscreen(images, current)
    );
    this.control(actions, "chevron-left", "chevron-left", t().slideshow.previous, () =>
      goTo(current - 1)
    );
    this.control(actions, "chevron-right", "chevron-right", t().slideshow.next, () =>
      goTo(current + 1)
    );

    const grid = wrapper.createEl("div", { cls: "schreibstube-slideshow-feature" });
    const main = this.tile(grid, "schreibstube-slideshow-feature-main", () =>
      this.openFullscreen(images, current)
    );
    const column = grid.createEl("div", { cls: "schreibstube-slideshow-feature-details" });
    const detailCount = featureDetails(images.length, 0).length;
    const details = Array.from({ length: detailCount }, () => {
      let target = 0;
      const tile = this.tile(column, "schreibstube-slideshow-feature-detail", () => goTo(target));
      return { tile, setTarget: (index: number) => (target = index) };
    });

    const waiting = featureRemainder(images.length);
    const goTo = (next: number): void => {
      current = stepIndex(current, next - current, images.length);
      fillTile(main, images[current], t().slideshow.fullscreen);
      featureDetails(images.length, current).forEach((index, slot) => {
        const detail = details[slot];
        if (!detail) return;
        detail.setTarget(index);
        fillTile(detail.tile, images[index], t().slideshow.showImage(index + 1));
        if (waiting > 0 && slot === details.length - 1) {
          // For the eye only: the block's own label already says how many.
          detail.tile.createSpan({
            cls: "schreibstube-slideshow-feature-more",
            text: `+${waiting}`,
            attr: { "aria-hidden": "true" }
          });
        }
      });
      caption.textContent = images[current]?.alt ?? "";
      showButtons(images[current]);
    };
    goTo(0);

    wireArrowKeys(wrapper, (direction) => goTo(current + direction));
    wireSwipe(wrapper, (direction) => goTo(current + direction));
  }

  /**
   * Every image at once, uncropped: a strip of rows, each of one height, or a
   * masonry of columns. Nothing rotates; a tile opens the fullscreen view at
   * its place. With no image on stage, the header names the one under the
   * pointer or the keyboard focus, so the alt text still has its one place.
   */
  private renderGallery(
    wrapper: HTMLElement,
    images: ResolvedImage[],
    layout: "strip" | "masonry"
  ): void {
    const header = wrapper.createEl("div", { cls: "schreibstube-slideshow-header" });
    const caption = header.createEl("span", { cls: "schreibstube-slideshow-caption" });

    const actions = header.createEl("div", { cls: "schreibstube-slideshow-actions" });
    this.control(actions, "arrows-maximize", "expand", t().slideshow.fullscreen, () =>
      this.openFullscreen(images, 0)
    );

    const gallery = wrapper.createEl("div", { cls: `schreibstube-slideshow-${layout}` });
    const rows = layout === "strip" ? stripRowEls(gallery, images.length) : [];
    images.forEach((img, index) => {
      const row = rows[index];
      const tile = this.tile(row ?? gallery, `schreibstube-slideshow-${layout}-tile`, () =>
        this.openFullscreen(images, index)
      );
      fillTile(tile, img, t().slideshow.showImage(index + 1));
      const name = (): void => {
        caption.textContent = img.alt;
      };
      tile.addEventListener("pointerenter", name);
      tile.addEventListener("focus", name);
    });
    shapeRows(rows, images);
    const clear = (): void => {
      caption.textContent = "";
    };
    gallery.addEventListener("pointerleave", clear);
    gallery.addEventListener("focusout", clear);
  }

  /**
   * Two pictures of one thing in a single frame, the first laid over the
   * second and clipped to a divider the reader drags across it.
   *
   * The pictures are cropped to the frame rather than shown whole: a wipe only
   * reads as one thing changing while both sides are exactly aligned, and two
   * photographs of the same room are never to the pixel the same shape. The
   * frame takes its proportions from the first picture the vault has, so the
   * crop falls on whatever the other one has spare.
   */
  private renderCompare(wrapper: HTMLElement, images: ResolvedImage[]): void {
    const header = wrapper.createEl("div", { cls: "schreibstube-slideshow-header" });
    // The alt texts label the sides, so the caption stays empty; the header is
    // still built, to keep the fullscreen control where every layout has it.
    header.createEl("span", { cls: "schreibstube-slideshow-caption" });
    const actions = header.createEl("div", { cls: "schreibstube-slideshow-actions" });
    this.control(actions, "arrows-maximize", "expand", t().slideshow.fullscreen, () =>
      this.openFullscreen(images, 0)
    );

    const frame = wrapper.createEl("div", { cls: "schreibstube-slideshow-compare" });
    paintImage(frame.createEl("div", { cls: "schreibstube-slideshow-compare-side" }), images[1]);
    sideLabel(frame, "after", images[1]);

    // Clipped rather than made narrower: a narrower element would scale the
    // picture inside it, and the two sides would no longer line up.
    const reveal = frame.createEl("div", { cls: "schreibstube-slideshow-compare-reveal" });
    paintImage(reveal.createEl("div", { cls: "schreibstube-slideshow-compare-side" }), images[0]);
    sideLabel(reveal, "before", images[0]);

    const handle = frame.createSpan({
      cls: "schreibstube-slideshow-compare-handle",
      attr: {
        role: "slider",
        tabindex: "0",
        "aria-label": t().slideshow.compareHandle,
        "aria-valuemin": "0",
        "aria-valuemax": "100"
      }
    });
    drawGlyph(handle.createSpan(), "arrows-horizontal", "move-horizontal");

    let split = DEFAULT_COMPARE_SPLIT;
    const setSplit = (next: number): void => {
      split = clampCompareSplit(next);
      frame.style.setProperty("--schreibstube-compare-split", `${split}%`);
      handle.setAttribute("aria-valuenow", String(Math.round(split)));
    };
    setSplit(split);

    const splitAt = (clientX: number): void => {
      const box = frame.getBoundingClientRect();
      setSplit(compareSplitAt(clientX, box.left, box.width));
    };

    // A mouse drags from anywhere on the picture, which is what the frame's
    // cursor promises and what every other before-and-after slider does. A
    // touch drags from the divider only: started anywhere on the frame it
    // would have to swallow the swipe that scrolls the note past the picture,
    // which on a phone is most of what a reader does to it. Either way a
    // press sends the divider where it landed, which is the same gesture
    // without the drag.
    //
    // The press is not prevented: preventing it on a pointer event costs the
    // element its focus, and the arrow keys below would then do nothing for
    // the rest of the reader's visit.
    frame.addEventListener("pointerdown", (e) => {
      const onHandle = isNodeLike(e.target) && handle.contains(e.target);
      if (e.pointerType === "touch" && !onHandle) return;
      // The divider is moved before the pointer is captured: capturing one the
      // browser has already let go of throws, and the press itself should land
      // whether or not the drag that may follow it can be followed.
      splitAt(e.clientX);
      try {
        frame.setPointerCapture(e.pointerId);
      } catch {
        // Already let go of: the press has landed, and there is no drag.
      }
    });
    frame.addEventListener("pointermove", (e) => {
      if (frame.hasPointerCapture(e.pointerId)) splitAt(e.clientX);
    });
    frame.addEventListener("click", (e) => splitAt(e.clientX));

    // Focus sits on the handle, whose keys bubble to the block; Home and End
    // put the divider on an edge, to see one picture whole.
    wireArrowKeys(wrapper, (direction) => setSplit(stepCompareSplit(split, direction)));
    wrapper.addEventListener("keydown", (e) => {
      if (e.key !== "Home" && e.key !== "End") return;
      e.preventDefault();
      setSplit(e.key === "Home" ? 0 : 100);
    });

    // Both pictures fill the frame, so the frame needs a shape of its own or
    // it has no height at all. The first picture the vault actually has sets
    // it — the before one, unless that is the one that is missing, and the
    // stylesheet's ratio stands until one of them has loaded.
    const first = images.find((image) => image.url !== "");
    if (first) {
      const probe = new Image();
      probe.addEventListener("load", () => {
        if (probe.naturalWidth > 0) {
          frame.style.aspectRatio = `${probe.naturalWidth} / ${probe.naturalHeight}`;
          frame.style.width = `${heldWidth(probe.naturalWidth / probe.naturalHeight)}%`;
        }
      });
      probe.src = first.url;
    }
  }

  /**
   * A control in the header: a labelled, focusable span with the glyph in a
   * child, the way the file pane builds its own. A span rather than a button
   * because a button in the reading view wears Obsidian's fill and shadow,
   * and these are icons standing on the page, not chips.
   */
  private control(
    parent: HTMLElement,
    icon: string,
    fallbackIcon: string,
    label: string,
    run: () => void
  ): HTMLElement {
    const control = parent.createSpan({
      cls: "schreibstube-slideshow-control",
      attr: { role: "button", tabindex: "0", "aria-label": label, title: label }
    });
    drawGlyph(control.createSpan(), icon, fallbackIcon);
    pressable(control, run, { stop: true });
    return control;
  }

  /** A picture that can be pressed: no frame, no fill, the image is the control. */
  private tile(parent: HTMLElement, cls: string, run: () => void): HTMLElement {
    const tile = parent.createSpan({
      cls: `schreibstube-slideshow-tile ${cls}`,
      attr: { role: "button", tabindex: "0" }
    });
    pressable(tile, run, { stop: true });
    return tile;
  }

  /**
   * The description and star buttons for the image in view, at the front of
   * `parent`. Drawn again for every image the person turns to, from the
   * description as it is then, so a picture described or starred elsewhere is
   * shown as it now stands. A picture outside the vault, or no picture actions
   * at all, shows neither.
   */
  private pictureButtons(
    parent: HTMLElement,
    cls: string
  ): { show: PictureButtons; release: () => void } {
    const make = (): HTMLElement => {
      const el = parent.createSpan({ cls, attr: { role: "button", tabindex: "0" } });
      el.addClass("schreibstube-slideshow-picture-action");
      el.toggle(false);
      return el;
    };
    const describe = make();
    const favorite = make();
    parent.prepend(describe, favorite);
    let shown: ResolvedImage | undefined;

    const draw = (el: HTMLElement, icon: string, fallback: string, label: string): void => {
      el.toggle(true);
      el.setAttribute("aria-label", label);
      el.setAttribute("title", label);
      el.empty();
      drawGlyph(el.createSpan(), icon, fallback);
    };
    const showFavorite = (on: boolean): void => {
      favorite.toggleClass("is-favorite", on);
      favorite.setAttribute("aria-pressed", String(on));
      const label = on ? t().pictureActions.unfavorite : t().pictureActions.favorite;
      favorite.setAttribute("aria-label", label);
      favorite.setAttribute("title", label);
    };
    const show: PictureButtons = (image) => {
      shown = image;
      const actions = this.pictureActions();
      const state = actions && image?.file ? actions.stateFor(image.file) : null;
      describe.toggle(false);
      favorite.toggle(false);
      if (!state) return;
      if (state.describe === "open")
        draw(describe, "sparkles", "sparkles", t().pictureActions.open);
      else if (state.describe === "describe") {
        draw(describe, "wand", "wand-sparkles", t().pictureActions.describe);
      }
      if (state.favorite !== null) {
        draw(favorite, "star", "star", t().pictureActions.favorite);
        showFavorite(state.favorite);
      }
    };
    const set: ButtonSet = {
      redraw: () => show(shown),
      showFavorite: (file, now) => {
        if (shown?.file === file) showFavorite(now);
      }
    };
    this.buttonSets.add(set);

    pressable(
      describe,
      (event) => {
        const image = shown;
        const actions = this.pictureActions();
        if (!actions || !image?.file) return;
        void actions.describeOrOpenPicture(image.file, event).then((opened) => {
          // The new note reaches the metadata cache a moment after it is
          // written: drawn now, and once more when it has had time to.
          if (opened) return;
          this.redrawButtons();
          this.later(() => this.redrawButtons(), DESCRIPTION_SETTLE_MS);
        });
      },
      { stop: true }
    );
    pressable(
      favorite,
      () => {
        const image = shown;
        const actions = this.pictureActions();
        if (!actions || !image?.file) return;
        const file = image.file;
        void actions.toggleFavoriteOf(file).then((now) => {
          if (now === null) return;
          for (const each of this.buttonSets) each.showFavorite(file, now);
        });
      },
      { stop: true }
    );
    return { show, release: () => this.buttonSets.delete(set) };
  }

  private redrawButtons(): void {
    for (const set of this.buttonSets) set.redraw();
  }

  /**
   * A timer cleared with the block, and let go of once it has run: a block
   * whose pictures were described many times over kept every spent one.
   */
  private later(run: () => void, ms: number): void {
    const cancel = (): void => window.clearTimeout(timer);
    const timer = window.setTimeout(() => {
      const index = this.teardown.indexOf(cancel);
      if (index >= 0) this.teardown.splice(index, 1);
      run();
    }, ms);
    this.teardown.push(cancel);
  }

  private openFullscreen(images: ResolvedImage[], startAt: number): void {
    let fsCurrent = startAt;
    const doc = this.containerEl.ownerDocument;
    // Where the focus was, to be put back when the overlay goes: a reader who
    // opened it from the keyboard should land on the control they pressed.
    const opener = isElementLike(doc.activeElement) ? doc.activeElement : null;
    const overlay = doc.body.createEl("div", {
      cls: "schreibstube-slideshow-fs",
      attr: { role: "dialog", "aria-modal": "true", "aria-label": t().slideshow.fullscreen }
    });

    const fsImg = overlay.createEl("img", { cls: "schreibstube-slideshow-fs-img" });
    fsImg.draggable = false;
    // A picture the vault does not have shows its alt text on the dark ground,
    // as its tile does in the note, rather than a broken image.
    const fsMissing = overlay.createDiv({ cls: "schreibstube-slideshow-fs-missing" });
    const fsCaption = overlay.createEl("div", { cls: "schreibstube-slideshow-fs-caption" });
    const fsCounter = overlay.createEl("div", { cls: "schreibstube-slideshow-fs-counter" });

    const fsControl = (cls: string, icon: string, fallback: string, label: string): HTMLElement => {
      const control = overlay.createSpan({
        cls: `schreibstube-slideshow-fs-control ${cls}`,
        attr: { role: "button", tabindex: "0", "aria-label": label, title: label }
      });
      drawGlyph(control.createSpan(), icon, fallback);
      return control;
    };
    const fsPrev = fsControl(
      "schreibstube-slideshow-fs-nav schreibstube-slideshow-fs-nav--prev",
      "chevron-left",
      "chevron-left",
      t().slideshow.previous
    );
    const fsNext = fsControl(
      "schreibstube-slideshow-fs-nav schreibstube-slideshow-fs-nav--next",
      "chevron-right",
      "chevron-right",
      t().slideshow.next
    );
    const fsClose = fsControl("schreibstube-slideshow-fs-close", "x", "x", t().slideshow.exit);
    // Top left, across from the close control: one picture is in view here in
    // every layout, which is where the gallery and the comparison get theirs.
    const fsActions = overlay.createDiv({ cls: "schreibstube-slideshow-fs-actions" });
    const fsButtons = this.pictureButtons(fsActions, "schreibstube-slideshow-fs-control");

    const fsGoTo = (next: number): void => {
      fsCurrent = stepIndex(fsCurrent, next - fsCurrent, images.length);
      const url = images[fsCurrent]?.url ?? "";
      if (url === "") fsImg.removeAttribute("src");
      else fsImg.src = url;
      fsImg.alt = images[fsCurrent]?.alt ?? "";
      fsImg.toggle(url !== "");
      fsMissing.toggle(url === "");
      fsMissing.textContent = images[fsCurrent]?.alt ?? "";
      fsCaption.textContent = images[fsCurrent]?.alt ?? "";
      fsCounter.textContent = slideshowCounter(fsCurrent, images.length);
      fsButtons.show(images[fsCurrent]);
    };

    // Heard first and kept: Escape also reached Obsidian, which put away
    // whatever it answers Escape with, and the arrows, once Tab had carried
    // the focus out of the view, moved the cursor in the note behind it too.
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") dismiss();
      else if (e.key === "ArrowLeft") fsGoTo(fsCurrent - 1);
      else if (e.key === "ArrowRight") fsGoTo(fsCurrent + 1);
      else if (e.key === "Tab") keepFocusIn(overlay, e.shiftKey ? -1 : 1);
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    const dismiss = (): void => {
      overlay.remove();
      fsButtons.release();
      doc.removeEventListener("keydown", onKey, true);
      const idx = this.teardown.indexOf(dismiss);
      if (idx >= 0) this.teardown.splice(idx, 1);
      if (opener?.isConnected) opener.focus();
    };

    fsGoTo(fsCurrent);
    pressable(fsPrev, () => fsGoTo(fsCurrent - 1), { stop: true });
    pressable(fsNext, () => fsGoTo(fsCurrent + 1), { stop: true });
    pressable(fsClose, dismiss, { stop: true });
    // The focus goes with the dialog, or the keys still drive the note behind it.
    fsClose.focus();
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) dismiss();
    });
    doc.addEventListener("keydown", onKey, true);

    wireSwipe(overlay, (direction) => fsGoTo(fsCurrent + direction));

    // The block can be unloaded (note closed, view re-rendered) while the
    // overlay is open; onunload runs this to tear it down.
    this.teardown.push(dismiss);
  }
}

/**
 * Tab and Shift-Tab, held inside a dialog: from the last control round to the
 * first and back, so the focus never reaches the note behind it.
 */
function keepFocusIn(dialog: HTMLElement, direction: 1 | -1): void {
  const stops = Array.from(dialog.querySelectorAll<HTMLElement>('[tabindex="0"]')).filter(
    (el) => el.style.display !== "none"
  );
  if (stops.length === 0) return;
  const at = stops.findIndex((el) => el === dialog.ownerDocument.activeElement);
  const next = at < 0 ? 0 : (at + direction + stops.length) % stops.length;
  stops[next]?.focus();
}

/** The accessible name of the block, saying which shape it takes. */
function regionLabel(layout: SlideshowBlock["layout"], count: number): string {
  switch (layout) {
    case "feature":
      return t().slideshow.regionFeature(count);
    case "strip":
      return t().slideshow.regionStrip(count);
    case "filmstrip":
      return t().slideshow.regionFilmstrip(count);
    case "masonry":
      return t().slideshow.regionMasonry(count);
    case "compare":
      return t().slideshow.regionCompare;
    default:
      return t().slideshow.region(count);
  }
}

/**
 * The glyph goes in a child of the control, never on the control itself:
 * drawing an icon marks what it is drawn on `aria-hidden`, which is right for
 * the icon and wrong for the labelled, focusable thing carrying it.
 *
 * The bundled font first, as everywhere else in the plugin, and Obsidian's own
 * icon if that font has nothing under the name — a control drawn as an empty
 * box is indistinguishable from one that is broken.
 */
function drawGlyph(glyph: HTMLElement, icon: string, fallbackIcon: string): void {
  if (!applyIcon(glyph, icon)) {
    glyph.removeClass("schreibstube-icon");
    setIcon(glyph, fallbackIcon);
  }
}

/**
 * Puts an image into a tile, under the label the tile answers to as a control.
 */
function fillTile(tile: HTMLElement, image: ResolvedImage | undefined, label: string): void {
  tile.empty();
  tile.setAttribute("aria-label", image?.alt ? `${label}: ${image.alt}` : label);
  paintImage(tile, image);
}

/**
 * Draws an image into an element. One the vault does not have shows its alt
 * text on a plain ground instead, so the grid keeps its shape around the gap.
 */
function paintImage(el: HTMLElement, image: ResolvedImage | undefined): void {
  el.toggleClass("schreibstube-slideshow-tile-missing", !image || image.url === "");
  if (!image) return;
  if (image.url === "") {
    el.createSpan({ cls: "schreibstube-slideshow-tile-alt", text: image.alt });
    return;
  }
  const img = el.createEl("img");
  // Fetched and decoded as it nears the screen: a filmstrip's thumbnails and a
  // long masonry all decoded full-size at once, which a phone pays for in
  // memory until the system closes the app.
  img.loading = "lazy";
  img.decoding = "async";
  img.src = image.url;
  img.alt = image.alt;
  img.draggable = false;
}

/** A strip's rows, and for each picture the row it stands in. */
function stripRowEls(strip: HTMLElement, count: number): HTMLElement[] {
  strip.toggleClass("is-one-row", stripJoinsRows(count));
  return stripRows(count).flatMap((size) => {
    const row = strip.createEl("div", { cls: "schreibstube-slideshow-strip-row" });
    return Array.from({ length: size }, () => row);
  });
}

/**
 * Gives the tiles of a strip their pictures' shapes, a row at a time.
 *
 * Probed off-DOM at once, as the stage's pictures are, not as each nears the
 * screen: a row takes its height from its shapes, and one that grew while it
 * was being scrolled to pushed the text being read down the page. A row waits
 * for all its pictures, so it moves once; one that cannot be read counts as
 * the stylesheet's 4:3.
 */
function shapeRows(rows: HTMLElement[], images: ResolvedImage[]): void {
  for (const row of new Set(rows)) {
    const shown = images.filter((_, index) => rows[index] === row);
    const shapes = shown.map(() => DEFAULT_PICTURE_SHAPE);
    let settled = 0;
    const settle = (): void => {
      settled += 1;
      if (settled < shown.length) return;
      shapes.forEach((shape, index) => {
        (row.children[index] as HTMLElement).style.setProperty(
          "--schreibstube-shape",
          String(shape)
        );
      });
      const shape = shapes.reduce((sum, each) => sum + each, 0);
      row.style.setProperty("--schreibstube-row-shape", String(shape));
      row.style.setProperty("--schreibstube-row-width", `${heldWidth(shape)}%`);
    };
    shown.forEach((image, index) => {
      if (image.url === "") return settle();
      const probe = new Image();
      probe.addEventListener("load", () => {
        shapes[index] = pictureShape(probe.naturalWidth, probe.naturalHeight);
        settle();
      });
      probe.addEventListener("error", settle);
      probe.src = image.url;
    });
  }
}

/**
 * An alt text in the corner of its side of a comparison, hidden from screen
 * readers because the picture it names already carries it as its alt text. An
 * image with none is left unlabelled rather than given an empty chip.
 */
function sideLabel(
  parent: HTMLElement,
  side: "before" | "after",
  image: ResolvedImage | undefined
): void {
  if (!image?.alt) return;
  parent.createSpan({
    cls: `schreibstube-slideshow-compare-label schreibstube-slideshow-compare-label--${side}`,
    text: image.alt,
    attr: { "aria-hidden": "true" }
  });
}

/** The arrow keys move through the series while the block has focus. */
function wireArrowKeys(el: HTMLElement, onStep: (direction: 1 | -1) => void): void {
  el.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      onStep(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      onStep(1);
    }
  });
}

/**
 * A horizontal swipe, and only a horizontal one, kept from everyone else.
 *
 * Which travel is a swipe is decided in `slideshow-gesture`. What is wired
 * here is the claim: once a finger is clearly moving sideways, its moves are
 * prevented and stopped. Prevented, so the browser does not scroll the note
 * with them; stopped, so nothing above the block sees a sideways gesture —
 * on a phone Obsidian answers one of those by sliding a sidebar in over the
 * note, which is the last thing a reader turning a page wants. A drag that
 * started sideways stays claimed however it curves afterwards, or the note
 * would jerk mid-swipe. The listener that prevents cannot be passive, and is
 * the only one here that is not.
 *
 * The lift is never stopped. Obsidian has already heard the finger land, and
 * a gesture it saw begin but never end stays open: it went on holding the
 * next finger to the note, and the note would no longer scroll down after a
 * page had been turned. Without the moves, the lift alone slides nothing in.
 */
export function wireSwipe(el: HTMLElement, onSwipe: (direction: 1 | -1) => void): void {
  let startX = 0;
  let startY = 0;
  let claimed = false;
  // A second finger makes it a pinch, not a swipe. Measuring from where the
  // second one landed restarted a claimed swipe halfway, and the lift of
  // either finger could turn the page under the pinch.
  let crowded = false;
  el.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length > 1) {
        crowded = true;
        return;
      }
      startX = e.touches[0]?.clientX ?? 0;
      startY = e.touches[0]?.clientY ?? 0;
      claimed = false;
      crowded = false;
    },
    { passive: true }
  );
  el.addEventListener(
    "touchmove",
    (e) => {
      const touch = e.touches[0];
      if (!touch) return;
      if (!claimed) {
        if (crowded || !claimsHorizontal(touch.clientX - startX, touch.clientY - startY)) return;
        claimed = true;
      }
      e.preventDefault();
      e.stopPropagation();
    },
    { passive: false }
  );
  el.addEventListener(
    "touchend",
    (e) => {
      if (crowded || e.touches.length > 0) return;
      const dx = (e.changedTouches[0]?.clientX ?? 0) - startX;
      const dy = (e.changedTouches[0]?.clientY ?? 0) - startY;
      const gesture = classifyTouch(dx, dy);
      if (gesture === "next") onSwipe(1);
      else if (gesture === "previous") onSwipe(-1);
    },
    { passive: true }
  );
}

/**
 * On a touch screen, a tap shows the header's contents and the next one, or
 * a swipe, hides them again.
 *
 * The stylesheet shows them under the pointer, which a phone does not have,
 * and the class this toggles is the phone's way in. Only a tap on something
 * without a press of its own counts: a control, a tile and the comparison's
 * frame answer their tap themselves, and answering it twice would open a
 * picture and change the header in one touch. Listened to in the capture
 * phase so that it hears every touch first: nothing in the block stops a
 * landing or a lift today, and a control that came to would otherwise
 * silently take the header's tap away.
 */
function wireReveal(wrapper: HTMLElement): void {
  let startX = 0;
  let startY = 0;
  wrapper.addEventListener(
    "touchstart",
    (e) => {
      startX = e.touches[0]?.clientX ?? 0;
      startY = e.touches[0]?.clientY ?? 0;
    },
    { passive: true, capture: true }
  );
  wrapper.addEventListener(
    "touchend",
    (e) => {
      const touch = e.changedTouches[0];
      if (!touch) return;
      const gesture = classifyTouch(touch.clientX - startX, touch.clientY - startY);
      if (gesture === "next" || gesture === "previous") {
        wrapper.removeClass("is-revealed");
        return;
      }
      if (gesture !== "tap") return;
      if (isElementLike(e.target) && e.target.closest(OWN_PRESS_SELECTOR)) return;
      wrapper.toggleClass("is-revealed", !wrapper.hasClass("is-revealed"));
    },
    { passive: true, capture: true }
  );
}
