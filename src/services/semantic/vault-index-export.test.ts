import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  aliasesOf,
  candidatesOf,
  clip,
  decodeSafetensors,
  embeddingInfo,
  encodeSafetensors,
  exportAction,
  isoTime,
  isSafeVaultPath,
  matchesEntry,
  noteRecord,
  notesFile,
  planExport,
  readManifest,
  relatedRecords,
  sameManifest,
  sanitizeFrontmatter,
  serializeManifest,
  sha256Hex,
  titleOf,
  toJsonLines,
  vectorsDue,
  vectorsFile,
  MAX_ALIASES,
  MAX_FRONTMATTER_BYTES,
  MAX_LINE_BYTES,
  MAX_MANIFEST_BYTES,
  NOTES_FILE,
  RELATED_FILE,
  VECTORS_FILE,
  VECTORS_INTERVAL_MS,
  type EmbeddingInfo,
  type ExportInput,
  type IndexNoteInput,
  type Manifest
} from "./vault-index-export";
import {
  backlinkIndex,
  isRareTag,
  linkDegrees,
  rankRelated,
  relatedTags,
  type RelatedSubject
} from "../related-notes";
import { cosine, quantize } from "./vector-math";

/**
 * The examples every implementation of the vault index runs
 * (contracts/VAULT-INDEX.md, contracts/vault-index-cases.json).
 */
const cases = JSON.parse(readFileSync("contracts/vault-index-cases.json", "utf8")) as {
  paths: { path: string; safe: boolean }[];
  notes: { name: string; input: IndexNoteInput; expect: unknown }[];
  manifests: { name: string; text: string; accepted: boolean; reason: string | null }[];
  rareTags: { count: number; total: number; rare: boolean }[];
  related: {
    notes: { path: string; links: string[]; tags: string[]; folder: string }[];
    expect: unknown;
  };
  safetensors: {
    name: string;
    hex: string;
    accepted: boolean;
    tensors?: Record<string, { dtype: string; shape: number[]; values: number[] }>;
    metadata?: Record<string, string>;
  }[];
  quantization: { input: number[][]; stored: number[][]; cosine: number };
};

function graphOf(
  notes: readonly { path: string; links: string[]; tags: string[]; folder: string }[]
): { subjects: RelatedSubject[]; resolved: Record<string, Record<string, number>> } {
  const resolved: Record<string, Record<string, number>> = {};
  for (const note of notes) resolved[note.path] = Object.fromEntries(note.links.map((l) => [l, 1]));
  const back = backlinkIndex(resolved);
  const subjects = notes.map((note) => ({
    path: note.path,
    links: note.links,
    backlinks: back.get(note.path) ?? [],
    tags: relatedTags(note.tags),
    folder: note.folder,
    modifiedAt: 0
  }));
  return { subjects, resolved };
}

const hexBytes = (hex: string): Uint8Array => Uint8Array.from(Buffer.from(hex, "hex"));

describe("the contract's cases", () => {
  it.each(cases.paths)("path $path is safe: $safe", ({ path, safe }) => {
    expect(isSafeVaultPath(path)).toBe(safe);
  });

  it.each(cases.notes)("note: $name", ({ input, expect: record }) => {
    expect(noteRecord(input)).toEqual(record);
  });

  it.each(cases.manifests)("manifest: $name", ({ text, accepted, reason }) => {
    const read = readManifest(text);
    expect(read.ok).toBe(accepted);
    if (!read.ok) expect(read.reason).toBe(reason);
  });

  it.each(cases.rareTags)("$count of $total is rare: $rare", ({ count, total, rare }) => {
    expect(isRareTag(count, total)).toBe(rare);
  });

  it("related notes of a small vault", async () => {
    const { subjects, resolved } = graphOf(cases.related.notes);
    expect(await relatedRecords(subjects, linkDegrees(resolved), isRareTag)).toEqual(
      cases.related.expect
    );
  });

  it.each(cases.safetensors)("safetensors: $name", ({ hex, accepted, tensors, metadata }) => {
    const read = decodeSafetensors(hexBytes(hex));
    expect(read.ok).toBe(accepted);
    if (!read.ok || !tensors) return;
    expect(read.value.metadata).toEqual(metadata);
    for (const [name, want] of Object.entries(tensors)) {
      const got = read.value.tensors.get(name);
      expect(got?.dtype).toBe(want.dtype);
      expect(got?.shape).toEqual(want.shape);
      const data = got?.data ?? new Uint8Array();
      const values =
        want.dtype === "I8"
          ? [...new Int8Array(data.buffer, data.byteOffset, data.length)]
          : [...new Int32Array(data.slice().buffer)];
      expect(values).toEqual(want.values);
    }
  });

  it("quantization and cosine", () => {
    const stored = cases.quantization.input.map((v) => quantize(Float32Array.from(v)));
    expect(stored.map((v) => [...v])).toEqual(cases.quantization.stored);
    const [a, b] = stored;
    expect(Math.round(cosine(a ?? new Int8Array(), b ?? new Int8Array()) * 1e6) / 1e6).toBe(
      cases.quantization.cosine
    );
  });
});

describe("one note's record", () => {
  it("clips text without splitting a surrogate pair", () => {
    expect(clip("abc", 5)).toBe("abc");
    expect(clip("abcdef", 3)).toBe("abc");
    expect(clip("ab😀", 3)).toBe("ab");
  });

  it("titles a note by its file name", () => {
    expect(titleOf("A/B/Note.md")).toBe("Note");
    expect(titleOf("Note.MD")).toBe("Note");
    expect(titleOf("plan.pdf")).toBe("plan.pdf");
  });

  it("writes a time that is none as the epoch", () => {
    expect(isoTime(Number.NaN)).toBe("1970-01-01T00:00:00.000Z");
    expect(isoTime(9e15)).toBe("1970-01-01T00:00:00.000Z");
    expect(isoTime(Date.parse("2026-12-08T09:30:00Z"))).toBe("2026-12-08T09:30:00.000Z");
  });

  it("keeps only what every reader can read of the frontmatter", () => {
    expect(sanitizeFrontmatter(null)).toEqual({});
    expect(sanitizeFrontmatter(["a"])).toEqual({});
    expect(
      sanitizeFrontmatter({ b: Number.POSITIVE_INFINITY, a: () => 1, c: "x".repeat(600), "": 1 })
    ).toEqual({ c: "x".repeat(500) });
  });

  it("drops keys from the end past the byte budget", () => {
    const raw: Record<string, string> = {};
    for (let i = 0; i < 40; i++) raw[`k${String(i).padStart(2, "0")}`] = "y".repeat(400);
    const kept = sanitizeFrontmatter(raw);
    expect(new TextEncoder().encode(JSON.stringify(kept)).length).toBeLessThanOrEqual(
      MAX_FRONTMATTER_BYTES
    );
    expect(Object.keys(kept)[0]).toBe("k00");
    expect(Object.keys(kept).length).toBeLessThan(40);
  });

  it("reads aliases from a list or a string, bounded", () => {
    expect(aliasesOf({ aliases: "Anna" })).toEqual(["Anna"]);
    expect(aliasesOf({ aliases: 5 })).toEqual([]);
    expect(aliasesOf(undefined)).toEqual([]);
    const many = Array.from({ length: 30 }, (_, i) => `a${i}`);
    expect(aliasesOf({ aliases: many })).toHaveLength(MAX_ALIASES);
  });

  it("gives a negative or broken size as zero", () => {
    const note: IndexNoteInput = {
      path: "a.md",
      mtime: 0,
      size: -1,
      frontmatter: {},
      tags: [],
      links: [],
      headings: []
    };
    expect(noteRecord(note).bytes).toBe(0);
  });

  it("leaves out a line past the bound, and notes a reader would refuse", () => {
    expect(toJsonLines([{ a: 1 }, { b: "z".repeat(MAX_LINE_BYTES) }])).toBe('{"a":1}\n');
    const base = { mtime: 0, size: 1, frontmatter: {}, tags: [], links: [], headings: [] };
    const file = notesFile([
      { ...base, path: "b.md" },
      { ...base, path: "../x.md" },
      { ...base, path: "a.md" }
    ]);
    expect(file.count).toBe(2);
    expect(file.text.split("\n")[0]).toContain('"path":"a.md"');
    expect(notesFile([]).count).toBe(0);
  });
});

describe("related notes over the whole vault", () => {
  /** A vault large enough to have hubs and common tags. */
  function vault(): ReturnType<typeof graphOf> {
    const notes = [];
    for (let i = 0; i < 60; i++) {
      const links = [`n${(i * 7) % 60}.md`, `n${(i * 13 + 1) % 60}.md`];
      if (i % 3 === 0) links.push("hub.md");
      notes.push({
        path: `n${i}.md`,
        links,
        tags: [i % 2 === 0 ? "common" : "other", ...(i % 17 === 0 ? ["rare"] : [])],
        folder: `f${i % 4}`
      });
    }
    notes.push({ path: "hub.md", links: [], tags: [], folder: "" });
    notes.push({ path: "alone.md", links: [], tags: ["common"], folder: "f0" });
    return graphOf(notes);
  }

  it("ranks every note as the panel does against the whole vault", async () => {
    const { subjects, resolved } = vault();
    const degrees = linkDegrees(resolved);
    const records = await relatedRecords(subjects, degrees, isRareTag);
    for (const subject of subjects) {
      const full = rankRelated(subject.path, subjects, { degrees, limit: 20 });
      const record = records.find((r) => r.path === subject.path);
      expect(record?.related.map((r) => r.path) ?? []).toEqual(full.map((r) => r.path));
    }
  });

  it("names no note outside the index", async () => {
    const { subjects, resolved } = vault();
    const inside = subjects.filter((s) => s.path !== "hub.md");
    const records = await relatedRecords(inside, linkDegrees(resolved), isRareTag);
    const named = records.flatMap((r) => [r.path, ...r.related.map((x) => x.path)]);
    expect(named).not.toContain("hub.md");
  });

  it("pauses while it runs", async () => {
    const notes = Array.from({ length: 450 }, (_, i) => ({
      path: `p${i}.md`,
      links: [`p${(i + 1) % 450}.md`],
      tags: [],
      folder: ""
    }));
    const { subjects, resolved } = graphOf(notes);
    let pauses = 0;
    await relatedRecords(subjects, linkDegrees(resolved), isRareTag, () => {
      pauses++;
      return Promise.resolve();
    });
    expect(pauses).toBe(2);
  });

  it("finds a note's candidates only where a signal can reach", () => {
    const { subjects } = vault();
    const byPath = new Map(subjects.map((s) => [s.path, s]));
    const alone = byPath.get("alone.md");
    expect(alone && candidatesOf(alone, byPath, new Map(), new Set())).toEqual([]);
  });
});

describe("safetensors", () => {
  const vectors = new Uint8Array(new Int8Array([1, 2, 3, 4, 5, 6]).buffer);
  const note = new Uint8Array(new Int32Array([0, 1]).buffer);

  it("round-trips its tensors and pads the header to eight bytes", () => {
    const bytes = encodeSafetensors(
      [
        ["vectors", { dtype: "I8", shape: [2, 3], data: vectors }],
        ["note", { dtype: "I32", shape: [2], data: note }]
      ],
      { a: "b" }
    );
    const length = Number(new DataView(bytes.buffer).getBigUint64(0, true));
    expect(length % 8).toBe(0);
    const read = decodeSafetensors(bytes);
    expect(read.ok && [...(read.value.tensors.get("vectors")?.data ?? [])]).toEqual([
      1, 2, 3, 4, 5, 6
    ]);
  });

  function withHeader(header: unknown, data = new Uint8Array()): Uint8Array {
    const json = new TextEncoder().encode(JSON.stringify(header));
    const out = new Uint8Array(8 + json.length + data.length);
    new DataView(out.buffer).setBigUint64(0, BigInt(json.length), true);
    out.set(json, 8);
    out.set(data, 8 + json.length);
    return out;
  }

  it.each([
    ["no JSON", new Uint8Array([2, 0, 0, 0, 0, 0, 0, 0, 0x7b, 0x7b])],
    ["a header that is a list", withHeader([])],
    ["metadata that is not text", withHeader({ __metadata__: { a: 1 } })],
    ["metadata that is a list", withHeader({ __metadata__: [] })],
    ["a tensor that is no object", withHeader({ t: 1 })],
    ["a shape that is no list", withHeader({ t: { dtype: "I8", shape: 2, data_offsets: [0, 2] } })],
    [
      "offsets the wrong length",
      withHeader({ t: { dtype: "I8", shape: [2], data_offsets: [0, 3] } }, new Uint8Array(3))
    ],
    [
      "two tensors over the same bytes",
      withHeader(
        {
          a: { dtype: "I8", shape: [2], data_offsets: [0, 2] },
          b: { dtype: "I8", shape: [2], data_offsets: [0, 2] }
        },
        new Uint8Array(2)
      )
    ]
  ])("refuses %s", (_name, bytes) => {
    expect(decodeSafetensors(bytes).ok).toBe(false);
  });
});

const EMBEDDING: EmbeddingInfo = {
  model: {
    repository: "Xenova/paraphrase-multilingual-MiniLM-L12-v2",
    revision: "2c4055b12046f11709e9df2c122e59ffbdc2f900",
    source: "https://huggingface.co"
  },
  dimensions: 3,
  pooling: "mean",
  passageChars: 422,
  relatedFloor: 0.65
};

describe("the vectors file", () => {
  it("names each passage's note and leaves out rows a reader could not use", () => {
    const file = vectorsFile(
      [
        { path: "b.md", chunks: [Int8Array.from([1, 2, 3]), Int8Array.from([4, 5, 6])] },
        { path: "a.md", chunks: [Int8Array.from([7, 8, 9])] },
        { path: "wrong.md", chunks: [Int8Array.from([1, 2])] },
        { path: "empty.md", chunks: [] },
        { path: "../x.md", chunks: [Int8Array.from([1, 2, 3])] }
      ],
      EMBEDDING,
      "2026-12-08T09:30:00.000Z"
    );
    expect(file.passages).toBe(3);
    expect(file.notes).toBe(2);
    const read = decodeSafetensors(file.bytes);
    if (!read.ok) throw new Error(read.reason);
    expect(JSON.parse(read.value.metadata.paths ?? "[]")).toEqual(["a.md", "b.md"]);
    expect(read.value.metadata.model).toBe(
      "Xenova/paraphrase-multilingual-MiniLM-L12-v2@2c4055b12046f11709e9df2c122e59ffbdc2f900"
    );
    const notes = read.value.tensors.get("note")?.data ?? new Uint8Array();
    expect([...new Int32Array(notes.slice().buffer)]).toEqual([0, 1, 1]);
  });
});

describe("the manifest", () => {
  const valid = cases.manifests.find((m) => m.name === "with vectors")?.text ?? "";

  it("is refused when missing or too large", () => {
    expect(readManifest(null)).toEqual({ ok: false, reason: "missing" });
    expect(readManifest(" ".repeat(MAX_MANIFEST_BYTES + 1))).toEqual({
      ok: false,
      reason: "too large"
    });
  });

  it.each([
    ["writtenAt", { writtenAt: "never" }],
    ["writer", { writer: { app: 1 } }],
    ["notes", { notes: -1 }],
    ["files", { files: null }],
    ["embedding", { embedding: { model: {} } }],
    ["embedding", { embedding: { ...JSON.parse(valid).embedding, pooling: "max" } }],
    ["embedding", { embedding: { ...JSON.parse(valid).embedding, dimensions: 0 } }],
    ["embedding", { embedding: { ...JSON.parse(valid).embedding, quantization: { type: "f16" } } }],
    ["embedding", { embedding: { ...JSON.parse(valid).embedding, passageChars: "x" } }]
  ])("is refused for %s", (reason, patch) => {
    expect(readManifest(JSON.stringify({ ...JSON.parse(valid), ...patch }))).toEqual({
      ok: false,
      reason
    });
  });

  it("refuses a file entry with a broken count", () => {
    const raw = JSON.parse(valid);
    raw.files.related.records = -1;
    expect(readManifest(JSON.stringify(raw))).toEqual({ ok: false, reason: "files" });
  });

  it("is the same when only the time differs", () => {
    const read = readManifest(valid);
    if (!read.ok) throw new Error(read.reason);
    expect(sameManifest(read.value, { ...read.value, writtenAt: "2030-01-01T00:00:00.000Z" })).toBe(
      true
    );
    expect(sameManifest(read.value, { ...read.value, notes: 2 })).toBe(false);
    expect(sameManifest(null, read.value)).toBe(false);
    expect(readManifest(serializeManifest(read.value))).toEqual(read);
  });

  it("checks a file against its entry", async () => {
    const bytes = new TextEncoder().encode("abc");
    const sha256 = await sha256Hex(bytes);
    expect(sha256).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    const entry = { path: NOTES_FILE, mediaType: "x", bytes: 3, sha256, records: 1 };
    expect(await matchesEntry(bytes, entry)).toBe(true);
    expect(await matchesEntry(new TextEncoder().encode("abd"), entry)).toBe(false);
  });
});

describe("one run", () => {
  const note = (path: string, links: string[] = []): IndexNoteInput => ({
    path,
    mtime: 0,
    size: 1,
    frontmatter: {},
    tags: [],
    links,
    headings: []
  });

  function input(overrides: Partial<ExportInput> = {}): ExportInput {
    const notes = [note("a.md", ["b.md"]), note("b.md")];
    const { subjects, resolved } = graphOf([
      { path: "a.md", links: ["b.md"], tags: [], folder: "" },
      { path: "b.md", links: [], tags: [], folder: "" }
    ]);
    return {
      notes,
      subjects,
      degrees: linkDegrees(resolved),
      isRare: isRareTag,
      vectors: [{ path: "a.md", chunks: [Int8Array.from([1, 2, 3])] }],
      embedding: EMBEDDING,
      previous: null,
      writer: { app: "schreibstube", version: "1.94.0" },
      now: Date.parse("2026-12-08T09:30:00Z"),
      ...overrides
    };
  }

  it("writes every file the first time, the manifest naming each", async () => {
    const plan = await planExport(input());
    expect(plan.writes.map((w) => w.name)).toEqual([NOTES_FILE, RELATED_FILE, VECTORS_FILE]);
    expect(plan.manifest.notes).toBe(2);
    expect(plan.manifest.files.vectors?.records).toBe(1);
    expect(plan.manifest.embedding?.similarity).toBe("cosine");
    for (const write of plan.writes) {
      const entry = Object.values(plan.manifest.files).find((f) => f.path === write.name);
      if (!entry) throw new Error(write.name);
      expect(await matchesEntry(write.bytes, entry)).toBe(true);
    }
  });

  it("writes nothing again when nothing changed, an hour later", async () => {
    const first = await planExport(input());
    const again = await planExport(
      input({ previous: first.manifest, now: Date.parse("2026-12-08T10:30:00Z") })
    );
    expect(again.writes).toEqual([]);
    expect(sameManifest(first.manifest, again.manifest)).toBe(true);
  });

  it("keeps naming the last vectors while they are not due", async () => {
    const first = await planExport(input());
    const later = await planExport(
      input({ previous: first.manifest, vectors: null, notes: [note("a.md"), note("c.md")] })
    );
    expect(later.writes.map((w) => w.name)).toEqual([NOTES_FILE]);
    expect(later.manifest.files.vectors).toEqual(first.manifest.files.vectors);
  });

  it("drops the vectors when the model changed and none are due", async () => {
    const first = await planExport(input());
    const other = { ...EMBEDDING, model: { ...EMBEDDING.model, revision: "f".repeat(40) } };
    const later = await planExport(
      input({ previous: first.manifest, vectors: null, embedding: other })
    );
    expect(later.manifest.files.vectors).toBeUndefined();
    expect(later.manifest.embedding).toBeUndefined();
  });

  it("writes the vectors again when they changed", async () => {
    const first = await planExport(input());
    const later = await planExport(
      input({
        previous: first.manifest,
        vectors: [{ path: "a.md", chunks: [Int8Array.from([3, 2, 1])] }]
      })
    );
    expect(later.writes.map((w) => w.name)).toEqual([VECTORS_FILE]);
  });

  it("names no vectors without search by meaning", async () => {
    const plan = await planExport(input({ embedding: null }));
    expect(plan.manifest.files.vectors).toBeUndefined();
    expect(plan.writes.map((w) => w.name)).not.toContain(VECTORS_FILE);
  });
});

describe("when and where", () => {
  it("writes only on the desktop, and deletes there when switched off", () => {
    expect(exportAction({ device: "desktop", switchedOn: true })).toBe("write");
    expect(exportAction({ device: "desktop", switchedOn: false })).toBe("delete");
    expect(exportAction({ device: "mobile", switchedOn: true })).toBe("none");
  });

  it("rewrites the vectors at most hourly, at once when there are none", () => {
    const previous = { files: { vectors: {} } } as unknown as Manifest;
    expect(vectorsDue(0, 0, null)).toBe(true);
    expect(vectorsDue(VECTORS_INTERVAL_MS - 1, 0, previous)).toBe(false);
    expect(vectorsDue(VECTORS_INTERVAL_MS, 0, previous)).toBe(true);
  });
});

describe("the embedding a reader must match", () => {
  it("names the pinned repository and commit of the model's family", () => {
    const info = embeddingInfo("xenova-paraphrase-multilingual-MiniLM-L12-v2-latin", 0.65);
    expect(info?.model.repository).toBe("Xenova/paraphrase-multilingual-MiniLM-L12-v2");
    expect(info?.model.revision).toMatch(/^[0-9a-f]{40}$/);
    expect(info?.model.source).toBe("https://huggingface.co");
    expect(info?.dimensions).toBe(384);
    expect(info?.pooling).toBe("mean");
    expect(info?.relatedFloor).toBe(0.65);
  });
});
