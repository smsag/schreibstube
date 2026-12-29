import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { de } from "../i18n/de";
import { en } from "../i18n/en";
import { referencedAttachments } from "./publish-index";
import { MAX_THUMBNAIL_BYTES, thumbnailType } from "./publish-thumbnail";
import {
  featureRemainder,
  heldWidth,
  imagesForLayout,
  parseSlideshow,
  pictureShape,
  stripRows
} from "./slideshow";

/**
 * The slideshow block is read here, in the vault, and again by the bridge for
 * the published site. The examples are shared, so a line the note shows and
 * the page drops — or the reverse — fails on whichever side moved.
 */
interface Case {
  name: string;
  source: string;
  expect:
    | {
        ok: true;
        layout: string;
        images: { src: string; alt: string }[];
        shown: number;
        files: string[];
      }
    | { ok: false };
}

interface Labels {
  region: Record<string, string>;
  previous: string;
  next: string;
  fullscreen: string;
  exit: string;
  compareHandle: string;
  showImage: string;
}

const table = JSON.parse(readFileSync("contracts/slideshow-cases.json", "utf8")) as {
  cases: Case[];
  stripRows: [number, number[]][];
  pictureShapes: [number, number, number][];
  heldWidths: [number, number][];
  featureRemainder: [number, number][];
  labels: Labels;
  englishLabels: Labels;
  thumbnails: { maxBytes: number; types: [string, string | null][] };
};

const count = (template: string, n: number) => template.replace("{n}", String(n));

describe("the shared slideshow contract, in the plugin", () => {
  for (const { name, source, expect: wanted } of table.cases) {
    it(name, () => {
      const result = parseSlideshow(source);
      expect(result.ok).toBe(wanted.ok);
      if (!result.ok || !wanted.ok) return;
      expect(result.layout).toBe(wanted.layout);
      expect(result.images).toEqual(wanted.images);
      expect(imagesForLayout(result.layout, result.images)).toHaveLength(wanted.shown);
    });
  }

  // The block is read a third time, to collect what the publish uploads. A
  // picture the vault shows and the upload misses is missing on the site.
  for (const { name, source, expect: wanted } of table.cases) {
    if (!wanted.ok) continue;
    it(`uploads what it shows: ${name}`, () => {
      const note = "Text\n\n```schreibstube-slideshow\n" + source + "\n```\n";
      const uploads = referencedAttachments(note);
      for (const file of wanted.files) expect(uploads).toContain(file);
    });
  }

  for (const [language, words, labels] of [
    ["German", de.slideshow, table.labels],
    ["English", en.slideshow, table.englishLabels]
  ] as const) {
    it(`speaks the site's ${language}: the plugin's strings are the shared ones`, () => {
      expect(words.region(3)).toBe(count(labels.region.slideshow!, 3));
      expect(words.regionFilmstrip(3)).toBe(count(labels.region.filmstrip!, 3));
      expect(words.regionFeature(3)).toBe(count(labels.region.feature!, 3));
      expect(words.regionStrip(3)).toBe(count(labels.region.strip!, 3));
      expect(words.regionMasonry(3)).toBe(count(labels.region.masonry!, 3));
      expect(words.regionCompare).toBe(labels.region.compare);
      expect(words.previous).toBe(labels.previous);
      expect(words.next).toBe(labels.next);
      expect(words.fullscreen).toBe(labels.fullscreen);
      expect(words.exit).toBe(labels.exit);
      expect(words.compareHandle).toBe(labels.compareHandle);
      expect(words.showImage(2)).toBe(count(labels.showImage, 2));
    });
  }

  it("makes thumbnails of the same pictures, in the same types, within the same limit", () => {
    const extension: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg" };
    for (const [name, type] of table.thumbnails.types) {
      const made = thumbnailType(name);
      expect(made === null ? null : extension[made]).toBe(type);
    }
    expect(MAX_THUMBNAIL_BYTES).toBe(table.thumbnails.maxBytes);
  });

  it("counts the same pictures waiting behind a feature", () => {
    for (const [count, waiting] of table.featureRemainder) {
      expect(featureRemainder(count)).toBe(waiting);
    }
  });

  it("splits strips into the same rows", () => {
    for (const [count, rows] of table.stripRows) {
      expect(stripRows(count)).toEqual(rows);
    }
  });

  it("reads pictures' shapes, and holds tall frames back, alike", () => {
    for (const [width, height, shape] of table.pictureShapes) {
      expect(pictureShape(width, height)).toBeCloseTo(shape, 4);
    }
    for (const [shape, width] of table.heldWidths) {
      expect(heldWidth(shape)).toBeCloseTo(width, 4);
    }
  });
});
