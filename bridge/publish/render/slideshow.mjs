/**
 * The plugin's ```schreibstube-slideshow``` block, on the published site,
 * read by the plugin's rules so the note and its page never disagree. The
 * block's text is note text, so it is bounded and every value is escaped.
 */
import { escapeAttribute, escapeHtml } from "./html.mjs";
import { DEFAULT_LANGUAGE, isGerman } from "./language.mjs";
// The script's own arithmetic, so a row the page sizes and one the script
// sizes come out the same.
import { heldWidth, pictureShape } from "../client/slideshow.mjs";

export const SLIDESHOW_LANGUAGE = "schreibstube-slideshow";

export const MIN_SLIDESHOW_IMAGES = 2;
export const MAX_SLIDESHOW_IMAGES = 100;

export const SLIDESHOW_LAYOUTS = [
  "slideshow",
  "filmstrip",
  "feature",
  "strip",
  "masonry",
  "compare"
];
export const DEFAULT_SLIDESHOW_LAYOUT = "slideshow";

const STRIP_WRAP_COLUMNS = 3;
/** The strip that is one row on a wide page and two pairs on a phone. */
const JOINED_STRIP = 4;

/**
 * The layouts that open on one picture larger than the rest. That picture is
 * fetched with the page rather than when it scrolls near: at the top of a
 * note it is the largest thing on screen, and waiting for layout to find it
 * is what makes a page feel slow. Every other picture waits.
 */
const EAGER_FIRST = new Set(["slideshow", "filmstrip", "feature"]);

/** A comparison is two sides; every other layout reaches all its images. */
const LAYOUT_IMAGE_LIMIT = { compare: 2 };

// As in the vault: the path runs to the last parenthesis (`Photo (1).jpg`),
// a Markdown title after it is not part of it, and Obsidian's `|300` size
// after the alt text is not part of the caption.
const IMAGE_PATTERN = /^!\[([^\]]*)\]\((.+)\)$/;
const TITLE_PATTERN = /\s+(?:"[^"]*"|'[^']*')$/;
const SIZE_PATTERN = /\s*\|\s*\d+(?:\s*x\s*\d+)?$/;
const LAYOUT_PATTERN = /^layout\s*:\s*(.*)$/i;

/**
 * Reads the block into images and a layout, by the plugin's rules: one
 * Markdown image per line, blank lines and `//` comments ignored, a `layout:`
 * line anywhere, two to a hundred images. Anything else fails, naming the
 * line, as it does in the vault.
 */
export function parseSlideshow(source) {
  const lines = String(source).split(/\r?\n/);
  const images = [];
  let layout = DEFAULT_SLIDESHOW_LAYOUT;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (line === "" || line.startsWith("//")) continue;

    const option = LAYOUT_PATTERN.exec(line);
    if (option) {
      const chosen = parseLayout(option[1]);
      if (chosen === null) return { ok: false, line: i + 1, reason: "layout" };
      layout = chosen;
      continue;
    }

    const match = IMAGE_PATTERN.exec(line);
    if (!match) return { ok: false, line: i + 1, reason: "not-image" };

    const src = match[2].trim().replace(TITLE_PATTERN, "").trim();
    if (src.includes("](")) return { ok: false, line: i + 1, reason: "not-image" };
    if (src === "") return { ok: false, line: i + 1, reason: "empty-path" };
    if (images.length >= MAX_SLIDESHOW_IMAGES) return { ok: false, reason: "too-many" };
    images.push({ src, alt: match[1].trim().replace(SIZE_PATTERN, "") });
  }

  if (images.length < MIN_SLIDESHOW_IMAGES) return { ok: false, reason: "too-few" };
  return { ok: true, images, layout };
}

export function parseLayout(value) {
  const wanted = String(value).trim().toLowerCase();
  return SLIDESHOW_LAYOUTS.includes(wanted) ? wanted : null;
}

/** The first few images for a layout bounded by its shape, all for the rest. */
export function imagesForLayout(layout, images) {
  const limit = LAYOUT_IMAGE_LIMIT[layout];
  return limit === undefined ? [...images] : images.slice(0, limit);
}

/**
 * How many pictures stand in each row of a strip: threes, and never one alone
 * in the last row, which would be as large as the row above it.
 */
export function stripRows(count) {
  if (count <= 0) return [];
  if (count <= STRIP_WRAP_COLUMNS) return [count];
  const left = count % STRIP_WRAP_COLUMNS;
  const pairs = left === 1 ? 2 : left === 2 ? 1 : 0;
  const threes = (count - pairs * 2) / STRIP_WRAP_COLUMNS;
  return [...Array(threes).fill(STRIP_WRAP_COLUMNS), ...Array(pairs).fill(2)];
}

/** A strip's items in its rows; every other layout's as they are. */
function arrange(layout, items, images) {
  if (layout !== "strip") return items.join("\n");
  let from = 0;
  return stripRows(items.length)
    .map((size) => {
      const style = rowStyle(images.slice(from, from + size));
      const row = items.slice(from, (from += size));
      return `<div class="slideshow-row"${style}>\n${row.join("\n")}\n</div>`;
    })
    .join("\n");
}

/**
 * A row's share and width, when the size of one of its pictures is known: the
 * row then has its height before a picture arrives, and the text below it
 * stays where the reader found it.
 */
function rowStyle(images) {
  if (!images.some((image) => image.width)) return "";
  const shape = images.reduce((sum, image) => sum + pictureShape(image.width, image.height), 0);
  return ` style="--slideshow-row-shape:${shape};--slideshow-row-width:${heldWidth(shape)}%"`;
}

/**
 * What a screen reader hears for the block: the plugin's labels, in German on
 * a German page and in English on any other.
 */
export function regionLabel(layout, count, lang = DEFAULT_LANGUAGE) {
  const german = isGerman(lang);
  switch (layout) {
    case "feature":
      return german ? `Szene mit Details, ${count} Bilder` : `Scene with details, ${count} images`;
    case "strip":
      return german ? `Bildreihe, ${count} Bilder` : `Image strip, ${count} images`;
    case "filmstrip":
      return german
        ? `Diaschau mit Vorschaubildern, ${count} Bilder`
        : `Slideshow with thumbnails, ${count} images`;
    case "masonry":
      return german ? `Bilderwand, ${count} Bilder` : `Image wall, ${count} images`;
    case "compare":
      return german ? "Vorher und nachher" : "Before and after";
    default:
      return german ? `Diaschau, ${count} Bilder` : `Slideshow, ${count} images`;
  }
}

/**
 * The block as HTML, given a way to find the published file for a path.
 *
 * Only pictures the site actually has are shown: an image that was not
 * published, a remote one — the plugin shows vault images only — or a video
 * is left out rather than drawn as an empty frame on a public page. What is
 * left decides the output: two or more are a slideshow, one is a plain
 * picture, none is nothing. A block the plugin would refuse is left off the
 * page; the vault already shows its author what is wrong with it.
 *
 * `slideshow` says whether the page needs the slideshow's stylesheet and
 * script.
 */
export function renderSlideshow(source, resolve, lang = DEFAULT_LANGUAGE) {
  const parsed = parseSlideshow(source);
  if (!parsed.ok) return { html: "", slideshow: false };

  const published = [];
  for (const image of parsed.images) {
    const asset = resolve(image.src);
    if (asset && asset.kind !== "video") {
      const { url, thumbnail, width, height } = asset;
      published.push({ url, alt: image.alt, thumbnail, width, height });
    }
  }

  const images = imagesForLayout(parsed.layout, published);
  if (images.length === 0) return { html: "", slideshow: false };
  if (images.length === 1) {
    return { html: `<p>${imageTag(images[0])}</p>\n`, slideshow: false };
  }

  const layout = parsed.layout;
  const joined = layout === "strip" && images.length === JOINED_STRIP ? " is-one-row" : "";
  const items = images.map((image, index) => {
    const label =
      layout === "compare" && image.alt
        ? // The picture carries the same words as its alt text; read twice
          // they are noise, so the visible label is for the eye only.
          `<span class="slideshow-label" aria-hidden="true">${escapeHtml(image.alt)}</span>`
        : "";
    const eager = index === 0 && EAGER_FIRST.has(layout);
    // The filmstrip's script draws its thumbnails from the small copy when
    // the site has one, and from the picture itself when it has not.
    const thumbnail =
      layout === "filmstrip" && image.thumbnail
        ? ` data-thumbnail="${escapeAttribute(image.thumbnail)}"`
        : "";
    const shape =
      layout === "strip" && image.width
        ? ` style="--slideshow-shape:${pictureShape(image.width, image.height)}"`
        : "";
    return `<div class="slideshow-item"${shape}>${imageTag(image, eager, thumbnail)}${label}</div>`;
  });

  return {
    html:
      `<figure class="slideshow slideshow-${layout}${joined}" data-layout="${layout}" role="group" ` +
      `aria-label="${escapeAttribute(regionLabel(layout, images.length, lang))}">\n` +
      `<div class="slideshow-items">\n${arrange(layout, items, images)}\n</div>\n` +
      `</figure>\n`,
    slideshow: true
  };
}

function imageTag({ url, alt }, eager = false, extra = "") {
  const loading = eager ? "" : ' loading="lazy"';
  return `<img src="${escapeAttribute(url)}" alt="${escapeAttribute(alt)}"${loading} decoding="async"${extra}>`;
}
