import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { assetCandidates, key } from "./render/obsidian.mjs";
import {
  ENGLISH_LABELS,
  featureRemainder,
  heldWidth,
  LABELS,
  labelsFor,
  pictureShape
} from "./client/slideshow.mjs";
import { MAX_THUMBNAIL_BYTES, thumbnailExtension } from "./path.mjs";
import { imagesForLayout, parseSlideshow, regionLabel, stripRows } from "./render/slideshow.mjs";

/**
 * The slideshow block is read by the plugin in the vault and here for the
 * site. The examples are shared, so the two readings cannot drift apart.
 */
const table = JSON.parse(
  readFileSync(
    fileURLToPath(new URL("../../contracts/slideshow-cases.json", import.meta.url)),
    "utf8"
  )
);

describe("the shared slideshow contract, on the bridge", () => {
  for (const { name, source, expect: wanted } of table.cases) {
    it(name, () => {
      const result = parseSlideshow(source);
      expect(result.ok).toBe(wanted.ok);
      if (!result.ok || !wanted.ok) return;
      expect(result.layout).toBe(wanted.layout);
      expect(result.images).toEqual(wanted.images);
      expect(imagesForLayout(result.layout, result.images)).toHaveLength(wanted.shown);
      // Each path finds the file the plugin uploaded for it, the way the
      // renderer looks it up: angle brackets off, then the usual candidates.
      result.images.forEach((image, index) => {
        const src = /^<(.+)>$/.exec(image.src)?.[1] ?? image.src;
        const keys = assetCandidates(src).map(key);
        expect(keys).toContain(key(wanted.files[index]));
      });
    });
  }

  it("names each layout in the shared words", () => {
    for (const [layout, template] of Object.entries(table.labels.region)) {
      expect(regionLabel(layout, 3)).toBe(template.replace("{n}", "3"));
      expect(regionLabel(layout, 3, "de-CH")).toBe(template.replace("{n}", "3"));
    }
    for (const [layout, template] of Object.entries(table.englishLabels.region)) {
      expect(regionLabel(layout, 3, "en")).toBe(template.replace("{n}", "3"));
    }
  });

  it("labels the site's controls in the shared words", () => {
    for (const [words, labels] of [
      [LABELS, table.labels],
      [ENGLISH_LABELS, table.englishLabels]
    ]) {
      for (const name of ["previous", "next", "fullscreen", "exit", "compareHandle"]) {
        expect(words[name]).toBe(labels[name]);
      }
      expect(words.showImage(2)).toBe(labels.showImage.replace("{n}", "2"));
    }
    expect(labelsFor("de")).toBe(LABELS);
    expect(labelsFor(undefined)).toBe(LABELS);
    expect(labelsFor("en-GB")).toBe(ENGLISH_LABELS);
  });

  it("serves thumbnails of the same pictures, in the same types, within the same limit", () => {
    for (const [name, type] of table.thumbnails.types) {
      expect(thumbnailExtension(name) || null).toBe(type);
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
