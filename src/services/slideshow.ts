/**
 * The ```schreibstube-slideshow``` block: two or more images, shown one at a
 * time, as one scene with its details, or all at once.
 *
 * This module is the decision half — it turns the block's text into a list of
 * images and a layout, or an error, and knows nothing about Obsidian or the
 * DOM. The block's body is note text a person edits by hand, so it is
 * untrusted: every line is validated, and the image count is bounded so a
 * pathological block cannot ask the renderer to build ten thousand slides.
 *
 * Which images a layout shows where is decided here as well, so the renderer
 * only has to draw what it is handed.
 */
import { t } from "../i18n";

export const SLIDESHOW_LANGUAGE = "schreibstube-slideshow";

/** A slideshow is at least two images; one image is a picture, not a show. */
export const MIN_SLIDESHOW_IMAGES = 2;

/** The upper bound on a single block. A note is written by hand, so this is a
 *  guard against a runaway paste, not a limit anyone reaches on purpose. */
export const MAX_SLIDESHOW_IMAGES = 100;

/**
 * How the images are arranged.
 *
 * `slideshow` is one stage with one image on it, the way the block has always
 * rendered, and `filmstrip` is that stage with every image as a thumbnail
 * beneath it, for a series long enough that stepping through it blind is a
 * chore. `feature` puts one image large with the next two beside it as
 * details, for a scene the reader should take in at once; a longer series is
 * turned through in the same frame. `strip` sets every image in a row
 * of equal tiles, for a series that makes one statement together; `masonry`
 * shows them all at their own proportions, packed into columns, for pictures
 * that lose too much when cropped to a square. `compare` lays two pictures of
 * one thing in the same frame under a divider the reader drags across them,
 * for a before and an after.
 *
 * Whatever the layout, the only text is an image's alt text — in the header,
 * or, in `compare`, on the side it belongs to: two pictures are on screen at
 * once there and neither is the one the header would be naming.
 */
export type SlideshowLayout =
  "slideshow" | "filmstrip" | "feature" | "strip" | "masonry" | "compare";

export const SLIDESHOW_LAYOUTS: readonly SlideshowLayout[] = [
  "slideshow",
  "filmstrip",
  "feature",
  "strip",
  "masonry",
  "compare"
];

export const DEFAULT_SLIDESHOW_LAYOUT: SlideshowLayout = "slideshow";

/** A strip wider than this wraps: five equal tiles across a note column are
 *  thumbnails, not pictures. */
export const MAX_STRIP_COLUMNS = 4;

/** What a wrapped strip settles on, so two rows read as one series rather
 *  than a full row over a short one. */
export const STRIP_WRAP_COLUMNS = 3;

/** How many details stand beside the featured image. Two stack into a column
 *  as tall as the large picture; a third would shrink them to stamps. */
export const FEATURE_DETAIL_COUNT = 2;

/** How many pictures a feature has on view at once: one scene and its details.
 *  A longer series is stepped through, so the block stays as tall as it was. */
export const FEATURE_IMAGE_COUNT = 1 + FEATURE_DETAIL_COUNT;

/** A comparison is two states of one thing — the before and the after. A third
 *  picture has no side of the frame to be laid on. */
export const COMPARE_IMAGE_COUNT = 2;

/** Where the divider stands before anyone moves it, as a percentage of the
 *  frame's width. Halfway, so neither picture is the one on show. */
export const DEFAULT_COMPARE_SPLIT = 50;

/** How far one arrow-key press moves the divider, in percent of the frame.
 *  Fine enough to put it on an edge, coarse enough to cross the picture in
 *  twenty presses rather than a hundred. */
export const COMPARE_SPLIT_STEP = 5;

/** How many images a layout has room for. A comparison has two sides and no
 *  third; a layout not named here reaches them all. */
const LAYOUT_IMAGE_LIMIT: Partial<Record<SlideshowLayout, number>> = {
  compare: COMPARE_IMAGE_COUNT
};

/** The images a layout reaches: the first few for a layout bounded by its
 *  shape, all of them for the rest. */
export function imagesForLayout<T>(layout: SlideshowLayout, images: readonly T[]): T[] {
  const limit = LAYOUT_IMAGE_LIMIT[layout];
  return limit === undefined ? [...images] : images.slice(0, limit);
}

/** The empty block inserted at the cursor, with two placeholder lines so the
 *  shape is obvious and the block renders instead of erroring on insert. */
export const SLIDESHOW_SNIPPET =
  "```" + SLIDESHOW_LANGUAGE + "\n![](image-one.png)\n![](image-two.png)\n```";

export interface SlideshowImage {
  src: string;
  alt: string;
}

export interface SlideshowBlock {
  images: SlideshowImage[];
  layout: SlideshowLayout;
}

export type SlideshowResult = ({ ok: true } & SlideshowBlock) | { ok: false; message: string };

// The path runs to the line's last parenthesis, not its first: a copy made on
// a phone or a Mac is called `Photo (1).jpg`, and stopping at the first `)`
// refused the whole block over it.
const IMAGE_PATTERN = /^!\[([^\]]*)\]\((.+)\)$/;

// A Markdown title after the path, `![a](p.png "Title")`, is no part of the
// file's name; read as one, it named no file and the slide stayed empty.
const TITLE_PATTERN = /\s+(?:"[^"]*"|'[^']*')$/;

// Obsidian's way of sizing a picture, `![Alt|300](p.png)`. The block draws its
// pictures at its own size, and the number was shown as part of the caption.
const SIZE_PATTERN = /\s*\|\s*\d+(?:\s*x\s*\d+)?$/;

// Case does not count, so `Layout:` is not a mistyped image.
const LAYOUT_PATTERN = /^layout\s*:\s*(.*)$/i;

/**
 * Reads the block into images and a layout.
 *
 * One Markdown image per line. Blank lines and `//` comments are ignored so a
 * block can be annotated, and a `layout:` line may sit anywhere among them.
 * Any other line is an error naming its number, rather than being dropped
 * silently, because a mistyped image is a mistake the writer wants pointed
 * out.
 */
export function parseSlideshow(source: string): SlideshowResult {
  const lines = source.split(/\r?\n/);
  const images: SlideshowImage[] = [];
  let layout: SlideshowLayout = DEFAULT_SLIDESHOW_LAYOUT;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]?.trim() ?? "";
    if (line === "" || line.startsWith("//")) continue;

    const option = LAYOUT_PATTERN.exec(line);
    if (option) {
      const value = (option[1] ?? "").trim();
      const chosen = parseLayout(value);
      if (chosen === null) {
        return {
          ok: false,
          message: t().slideshow.unknownLayout(i + 1, value, SLIDESHOW_LAYOUTS.join(", "))
        };
      }
      layout = chosen;
      continue;
    }

    const match = IMAGE_PATTERN.exec(line);
    if (!match) {
      return { ok: false, message: t().slideshow.notImage(i + 1, line) };
    }

    const alt = (match[1] ?? "").trim().replace(SIZE_PATTERN, "");
    const src = (match[2] ?? "").trim().replace(TITLE_PATTERN, "").trim();
    // Running to the last parenthesis, two pictures on one line read as one
    // path; that is still the mistake it always was.
    if (src.includes("](")) {
      return { ok: false, message: t().slideshow.notImage(i + 1, line) };
    }
    if (src === "") {
      return { ok: false, message: t().slideshow.emptyPath(i + 1) };
    }

    if (images.length >= MAX_SLIDESHOW_IMAGES) {
      return { ok: false, message: t().slideshow.tooMany(MAX_SLIDESHOW_IMAGES) };
    }
    images.push({ src, alt });
  }

  if (images.length < MIN_SLIDESHOW_IMAGES) {
    return { ok: false, message: t().slideshow.tooFew(MIN_SLIDESHOW_IMAGES) };
  }

  return { ok: true, images, layout };
}

/** The layout a `layout:` value names, or null when it names none. */
export function parseLayout(value: string): SlideshowLayout | null {
  const wanted = value.trim().toLowerCase();
  return SLIDESHOW_LAYOUTS.find((layout) => layout === wanted) ?? null;
}

/**
 * How many tiles a strip sets side by side.
 *
 * Up to four images stand in one row. More than that wraps, and wraps to
 * three rather than four so the rows are alike: six images as two rows of
 * three read as one series, where four over two read as a row and a remainder.
 */
export function stripColumns(count: number): number {
  if (count <= 0) return 1;
  return count <= MAX_STRIP_COLUMNS ? count : STRIP_WRAP_COLUMNS;
}

/**
 * The indices of the details beside the featured image: the ones after it,
 * in order, wrapping round to the start. With two images there is one detail;
 * the layout gives it the whole column.
 */
export function featureDetails(count: number, active: number): number[] {
  if (count <= 1) return [];
  const details: number[] = [];
  const wanted = Math.min(FEATURE_DETAIL_COUNT, count - 1);
  for (let step = 1; step <= wanted; step++) {
    details.push((((active + step) % count) + count) % count);
  }
  return details;
}

/** How many pictures a feature has waiting beyond the ones on view, which its
 *  last detail says as `+4`. The same wherever the series has been turned to. */
export function featureRemainder(count: number): number {
  return Math.max(0, count - FEATURE_IMAGE_COUNT);
}

/** The index reached from `active` by `step`, wrapping in either direction. */
export function stepIndex(active: number, step: number, count: number): number {
  if (count <= 0) return 0;
  return (((active + step) % count) + count) % count;
}

/**
 * The divider's place, held inside the frame.
 *
 * A place that is not a number at all — a pointer read against a frame the
 * layout has not sized yet — falls back to the middle rather than propagating
 * a NaN into a CSS length, which would leave the divider nowhere.
 */
export function clampCompareSplit(percent: number): number {
  if (!Number.isFinite(percent)) return DEFAULT_COMPARE_SPLIT;
  return Math.min(100, Math.max(0, percent));
}

/**
 * Where a pointer at `clientX` puts the divider over a frame that starts at
 * `left` and is `width` across. A frame with no width — measured before the
 * picture has laid out, which is also a frame with no pixel to press — has
 * no place to read, and answers the middle rather than dividing by zero.
 */
export function compareSplitAt(clientX: number, left: number, width: number): number {
  if (width <= 0) return DEFAULT_COMPARE_SPLIT;
  return clampCompareSplit(((clientX - left) / width) * 100);
}

/** The divider one arrow-key press away, held inside the frame. */
export function stepCompareSplit(percent: number, direction: 1 | -1): number {
  return clampCompareSplit(clampCompareSplit(percent) + direction * COMPARE_SPLIT_STEP);
}

/** The `2 / 6` a viewer reads to know where in the series they are. */
export function slideshowCounter(active: number, count: number): string {
  return `${active + 1} / ${count}`;
}

/**
 * The vault paths an image's written path may stand for, most literal first.
 *
 * A Markdown link cannot hold a bare space, so Obsidian and every other
 * editor write `my%20photo.png`, and CommonMark also allows `<my photo.png>`.
 * Looked up as written, both named no file and the slide stayed empty. The
 * path as written comes first, so a file whose name really contains `%20` is
 * still found; a decoding that fails (`100%.png`) is simply not offered.
 */
export function linkpathCandidates(src: string): string[] {
  const candidates = [src];
  const unwrapped = /^<(.+)>$/.exec(src)?.[1] ?? src;
  candidates.push(unwrapped);
  try {
    candidates.push(decodeURIComponent(unwrapped));
  } catch {
    // Not percent-encoding after all; the literal forms above stand.
  }
  return [...new Set(candidates.filter((candidate) => candidate !== ""))];
}

/**
 * The text to insert at the cursor so the block lands on lines of its own,
 * whatever is on either side of the cursor. Mirrors the task ribbon's insert.
 */
export function buildSlideshowInsertion(textBeforeCursor: string, textAfterCursor: string): string {
  const prefix = textBeforeCursor.trim().length > 0 ? "\n" : "";
  const suffix = textAfterCursor.trim().length > 0 ? "\n" : "";
  return `${prefix}${SLIDESHOW_SNIPPET}\n${suffix}`;
}
