// The vault index other apps read (contracts/VAULT-INDEX.md): what the
// desktop that keeps the index knows about every indexed note, written into
// `.vault-index/` in the vault in formats any language reads — JSON, JSON
// Lines, safetensors — so a native app on the same vault finds people,
// related notes and passages by meaning without reading the whole vault or
// running a model of its own over it. Everything that decides what goes into
// those files lives here, pure; the writer only reads the cache and the disk.

import { comparePaths } from "../file-search";
import { populationOf, rankRelated, relatedTags, type LinkDegrees } from "../related-notes";
import type { RelatedReasonKind, RelatedSubject } from "../related-notes";
import { byCodeUnit } from "../../utils/text";
import { embedChunkChars, embeddingModelConfig, vectorFamily } from "./embedding-models";
import type { EmbeddingModelId } from "./embedding-models";
import { modelPinFor, readModelPin, MODEL_HOST } from "./model-pins";

/** The folder at the vault's root that holds the files. */
export const VAULT_INDEX_DIR = ".vault-index";
export const MANIFEST_FILE = "manifest.json";
export const NOTES_FILE = "notes.jsonl";
export const RELATED_FILE = "related.jsonl";
export const VECTORS_FILE = "vectors.safetensors";
/** The desktop that writes the files names itself here; readers ignore it. */
export const WRITER_FILE = "writer.json";
/** Each other app's own folder: `contrib/<its reverse-DNS id>/`. */
export const CONTRIB_DIR = "contrib";

export const VAULT_INDEX_FORMAT = "vault-index";
export const VECTORS_FORMAT = "vault-index-vectors";
/** Semantic Versioning: a reader refuses another major and reads any minor. */
export const VAULT_INDEX_VERSION = "1.0.0";
export const VAULT_INDEX_MAJOR = 1;

export const JSONL_MEDIA_TYPE = "application/jsonl";
export const SAFETENSORS_MEDIA_TYPE = "application/octet-stream";

/** What each file may weigh, in bytes; a reader refuses more. */
export const MAX_MANIFEST_BYTES = 64 * 1024;
export const MAX_NOTES_BYTES = 32 * 1024 * 1024;
export const MAX_RELATED_BYTES = 16 * 1024 * 1024;
export const MAX_VECTORS_BYTES = 256 * 1024 * 1024;
/** One line of a JSON Lines file, in UTF-8 bytes. */
export const MAX_LINE_BYTES = 64 * 1024;

/** Bounds on one note's record. */
export const MAX_ALIASES = 20;
export const MAX_TAGS = 100;
export const MAX_LINKS = 500;
export const MAX_HEADINGS = 100;
export const MAX_TEXT_UNITS = 200;
export const MAX_PATH_UNITS = 1024;
export const MAX_FRONTMATTER_KEYS = 64;
export const MAX_FRONTMATTER_STRING_UNITS = 500;
export const MAX_FRONTMATTER_ARRAY = 50;
export const MAX_FRONTMATTER_BYTES = 8 * 1024;
/** Related notes per note, best first. */
export const MAX_RELATED = 20;
/**
 * Candidates ranked per note. A note linked from a hub of thousands shares a
 * link with all of them; past this many, the first by path are ranked and the
 * rest left out, rather than one note costing the run a second.
 */
export const MAX_CANDIDATES = 3000;
/** Notes ranked between two pauses, so the run never holds the window long. */
export const PAUSE_EVERY = 200;
/** The safetensors header, in bytes; the format allows 100 MB, a reader here less. */
export const MAX_HEADER_BYTES = 8 * 1024 * 1024;

/** How long the triggers wait for more of the same before a run. */
export const EXPORT_DEBOUNCE_MS = 30_000;
/** At most one run in this long. */
export const EXPORT_INTERVAL_MS = 5 * 60_000;
/** The vectors are the heavy file: rewritten at most this often. */
export const VECTORS_INTERVAL_MS = 60 * 60_000;
/** How long a run waits when the index is busy or not read yet. */
export const EXPORT_RETRY_MS = 60_000;

// ── Paths ────────────────────────────────────────────────────────────────────

/**
 * Whether `path` is one a reader may join to its vault root: relative,
 * forward slashes, no empty, `.` or `..` segment, no control character. A path
 * from the files is untrusted to a reader; the writer holds itself to the
 * same rule, so a note no reader would accept is not written.
 */
export function isSafeVaultPath(path: unknown): path is string {
  if (typeof path !== "string" || path.length === 0 || path.length > MAX_PATH_UNITS) return false;
  // eslint-disable-next-line no-control-regex -- control characters are what this refuses
  if (/[\u0000-\u001f\u007f\\]/.test(path)) return false;
  if (path.startsWith("/")) return false;
  return path.split("/").every((segment) => segment !== "" && segment !== "." && segment !== "..");
}

// ── One note ─────────────────────────────────────────────────────────────────

export type FrontmatterScalar = string | number | boolean | null;
export type FrontmatterValue = FrontmatterScalar | FrontmatterScalar[];

/** One line of `notes.jsonl`. */
export interface NoteRecord {
  path: string;
  title: string;
  modified: string;
  bytes: number;
  aliases: string[];
  tags: string[];
  links: string[];
  headings: { level: number; text: string }[];
  frontmatter: Record<string, FrontmatterValue>;
}

/** A note as the writer reads it from Obsidian's metadata cache. */
export interface IndexNoteInput {
  path: string;
  /** Last modification, epoch milliseconds. */
  mtime: number;
  /** Size on disk, in bytes. */
  size: number;
  frontmatter: unknown;
  /** The tags Obsidian found, with or without `#`; null when it has none. */
  tags: readonly string[] | null;
  /** Resolved vault paths this note links to. */
  links: readonly string[];
  headings: readonly { level: number; heading: string }[];
}

/** Text cut to `units` UTF-16 code units, never between a surrogate pair. */
export function clip(text: string, units: number): string {
  if (text.length <= units) return text;
  let end = units;
  const last = text.charCodeAt(end - 1);
  if (last >= 0xd800 && last <= 0xdbff) end--;
  return text.slice(0, end);
}

/** A note's title: its file name without the folder and `.md`. */
export function titleOf(path: string): string {
  const name = path.slice(path.lastIndexOf("/") + 1);
  return name.toLowerCase().endsWith(".md") ? name.slice(0, -3) : name;
}

/** Epoch milliseconds as RFC 3339 in UTC; the epoch for what is no time. */
export function isoTime(ms: number): string {
  return new Date(Number.isFinite(ms) && Math.abs(ms) <= 8.64e15 ? ms : 0).toISOString();
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function scalar(value: unknown): FrontmatterScalar | undefined {
  if (value === null) return null;
  if (typeof value === "string") return clip(value, MAX_FRONTMATTER_STRING_UNITS);
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  return undefined;
}

function utf8Length(text: string): number {
  return new TextEncoder().encode(text).length;
}

/**
 * The frontmatter as the file carries it: keys in code-unit order, values that
 * are a string, a number, a boolean, null or a list of those. A nested map is
 * left out (no two tools write one alike), as is a key past the bound; and
 * past the byte budget the last keys go, so one note's pasted blob cannot
 * swell the file.
 */
export function sanitizeFrontmatter(raw: unknown): Record<string, FrontmatterValue> {
  if (!isPlainObject(raw)) return {};
  const out: Record<string, FrontmatterValue> = {};
  const keys = Object.keys(raw)
    .filter((key) => key.length > 0 && key.length <= MAX_TEXT_UNITS)
    .sort(byCodeUnit)
    .slice(0, MAX_FRONTMATTER_KEYS);
  for (const key of keys) {
    const value = raw[key];
    if (Array.isArray(value)) {
      const list: FrontmatterScalar[] = [];
      for (const item of value) {
        const s = scalar(item);
        if (s !== undefined) list.push(s);
        if (list.length >= MAX_FRONTMATTER_ARRAY) break;
      }
      out[key] = list;
      continue;
    }
    const s = scalar(value);
    if (s !== undefined) out[key] = s;
  }
  const kept = Object.keys(out);
  while (kept.length > 0 && utf8Length(JSON.stringify(out)) > MAX_FRONTMATTER_BYTES) {
    const last = kept.pop();
    if (last !== undefined) delete out[last];
  }
  return out;
}

/** The `aliases` (or `alias`) a note gives, trimmed, once each, in order. */
export function aliasesOf(frontmatter: unknown): string[] {
  if (!isPlainObject(frontmatter)) return [];
  const raw = frontmatter.aliases ?? frontmatter.alias;
  const list = typeof raw === "string" ? [raw] : Array.isArray(raw) ? raw : [];
  const seen = new Set<string>();
  for (const item of list) {
    if (typeof item !== "string") continue;
    const alias = clip(item.trim(), MAX_TEXT_UNITS);
    if (alias.length > 0) seen.add(alias);
    if (seen.size >= MAX_ALIASES) break;
  }
  return [...seen];
}

/** One note's line, bounded and in a stable order. */
export function noteRecord(note: IndexNoteInput): NoteRecord {
  const links = [...new Set(note.links.filter(isSafeVaultPath))].sort(byCodeUnit);
  const headings = note.headings
    .filter((h) => Number.isInteger(h.level) && h.level >= 1 && h.level <= 6)
    .slice(0, MAX_HEADINGS)
    .map((h) => ({ level: h.level, text: clip(h.heading.trim(), MAX_TEXT_UNITS) }));
  return {
    path: note.path,
    title: titleOf(note.path),
    modified: isoTime(note.mtime),
    bytes: Number.isInteger(note.size) && note.size >= 0 ? note.size : 0,
    aliases: aliasesOf(note.frontmatter),
    tags: relatedTags(note.tags).sort(byCodeUnit).slice(0, MAX_TAGS),
    links: links.slice(0, MAX_LINKS),
    headings,
    frontmatter: sanitizeFrontmatter(note.frontmatter)
  };
}

/**
 * Lines of JSON, one per item, each ending in a newline (RFC 8259 text per
 * line, as jsonlines.org describes). An item whose line would pass the
 * bound is left out: a reader refuses the line, and so the whole file.
 */
export function toJsonLines(items: readonly unknown[]): string {
  let out = "";
  for (const item of items) {
    const line = JSON.stringify(item);
    if (utf8Length(line) > MAX_LINE_BYTES) continue;
    out += line + "\n";
  }
  return out;
}

/** Every note's line, sorted by path; notes whose path a reader would refuse are left out. */
export function notesFile(notes: readonly IndexNoteInput[]): { text: string; count: number } {
  const records = notes
    .filter((note) => isSafeVaultPath(note.path))
    .map(noteRecord)
    .sort((a, b) => byCodeUnit(a.path, b.path));
  const text = toJsonLines(records);
  return { text, count: text.length === 0 ? 0 : text.split("\n").length - 1 };
}

// ── Related notes ────────────────────────────────────────────────────────────

/** One line of `related.jsonl`. */
export interface RelatedRecord {
  path: string;
  related: { path: string; score: number; reasons: { kind: RelatedReasonKind; count: number }[] }[];
}

/**
 * The notes `source` may relate to at all: the only ones `rankRelated` can
 * give a score. A link either way, a link both send, a citer both share, or a
 * rare tag both carry — a common tag counts only beside one of the others,
 * and the folder only breaks ties. So ranking these alone, against the whole
 * vault's counts, is ranking every note, without the cost of every note.
 */
export function candidatesOf(
  source: RelatedSubject,
  byPath: ReadonlyMap<string, RelatedSubject>,
  tagged: ReadonlyMap<string, readonly string[]>,
  rareTags: ReadonlySet<string>
): string[] {
  const found = new Set<string>();
  const add = (path: string): void => {
    if (path !== source.path && byPath.has(path)) found.add(path);
  };
  for (const link of source.links) {
    add(link);
    for (const sharer of byPath.get(link)?.backlinks ?? []) add(sharer);
  }
  for (const backlink of source.backlinks) {
    add(backlink);
    for (const cited of byPath.get(backlink)?.links ?? []) add(cited);
  }
  for (const tag of source.tags) {
    if (!rareTags.has(tag)) continue;
    for (const path of tagged.get(tag) ?? []) add(path);
  }
  return [...found].sort(comparePaths).slice(0, MAX_CANDIDATES);
}

/** A score in the file: three decimals. */
export function roundScore(score: number): number {
  return Math.round(score * 1000) / 1000;
}

/**
 * Every note's related notes from the link graph (contracts/RELATED.md's
 * signals, the Related panel's ranking), best first, sorted by path. Only
 * notes in `subjects` appear on either side, so a note outside the index is
 * never named. `pause` is awaited every few notes, so a large vault does not
 * hold the window.
 */
export async function relatedRecords(
  subjects: readonly RelatedSubject[],
  degrees: LinkDegrees,
  isRare: (count: number, total: number) => boolean,
  pause: () => Promise<void> = () => Promise.resolve()
): Promise<RelatedRecord[]> {
  const inScope = new Set(subjects.map((s) => s.path));
  const scoped = subjects.map((s) => ({
    ...s,
    links: s.links.filter((p) => inScope.has(p)),
    backlinks: s.backlinks.filter((p) => inScope.has(p))
  }));
  const byPath = new Map(scoped.map((s) => [s.path, s]));
  const population = populationOf(scoped);
  const tagged = new Map<string, string[]>();
  for (const subject of scoped) {
    for (const tag of subject.tags) {
      const list = tagged.get(tag);
      if (list) list.push(subject.path);
      else tagged.set(tag, [subject.path]);
    }
  }
  const rareTags = new Set(
    [...population.tags].filter(([, n]) => isRare(n, population.total)).map(([tag]) => tag)
  );

  const out: RelatedRecord[] = [];
  const ordered = [...scoped].sort((a, b) => byCodeUnit(a.path, b.path));
  for (const [i, source] of ordered.entries()) {
    if (i > 0 && i % PAUSE_EVERY === 0) await pause();
    const candidates = candidatesOf(source, byPath, tagged, rareTags);
    if (candidates.length === 0) continue;
    const pool = [source, ...candidates.map((p) => byPath.get(p)).filter((s) => s !== undefined)];
    const ranked = rankRelated(source.path, pool, { degrees, population, limit: MAX_RELATED });
    if (ranked.length === 0) continue;
    out.push({
      path: source.path,
      related: ranked.map((r) => ({
        path: r.path,
        score: roundScore(r.score),
        reasons: r.reasons.map((reason) => ({ kind: reason.kind, count: reason.count }))
      }))
    });
  }
  return out;
}

// ── Vectors: safetensors ─────────────────────────────────────────────────────

export type TensorDtype = "I8" | "I32";

export interface Tensor {
  dtype: TensorDtype;
  shape: number[];
  /** The tensor's bytes, little-endian. */
  data: Uint8Array;
}

const DTYPE_BYTES: Record<TensorDtype, number> = { I8: 1, I32: 4 };

/**
 * A safetensors file (huggingface.co/docs/safetensors): an 8-byte
 * little-endian header length, a JSON header naming each tensor's dtype,
 * shape and byte range, padded with spaces to a multiple of eight, then the
 * tensors' bytes back to back. `metadata` is the header's string map.
 */
export function encodeSafetensors(
  tensors: readonly (readonly [string, Tensor])[],
  metadata: Record<string, string>
): Uint8Array {
  const header: Record<string, unknown> = { __metadata__: metadata };
  let offset = 0;
  for (const [name, tensor] of tensors) {
    header[name] = {
      dtype: tensor.dtype,
      shape: tensor.shape,
      data_offsets: [offset, offset + tensor.data.length]
    };
    offset += tensor.data.length;
  }
  let json = JSON.stringify(header);
  const encoder = new TextEncoder();
  const pad = (8 - (encoder.encode(json).length % 8)) % 8;
  json += " ".repeat(pad);
  const headerBytes = encoder.encode(json);
  const out = new Uint8Array(8 + headerBytes.length + offset);
  new DataView(out.buffer).setBigUint64(0, BigInt(headerBytes.length), true);
  out.set(headerBytes, 8);
  let at = 8 + headerBytes.length;
  for (const [, tensor] of tensors) {
    out.set(tensor.data, at);
    at += tensor.data.length;
  }
  return out;
}

export type Decoded<T> = { ok: true; value: T } | { ok: false; reason: string };

/**
 * A safetensors file read back, checked as a reader must: the header within
 * bounds and JSON, every tensor a known dtype whose shape fits its byte
 * range, the ranges covering the data exactly, with no gap and no overlap.
 */
export function decodeSafetensors(
  bytes: Uint8Array
): Decoded<{ metadata: Record<string, string>; tensors: Map<string, Tensor> }> {
  if (bytes.length < 8) return { ok: false, reason: "too short" };
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const length = view.getBigUint64(0, true);
  if (length > BigInt(Math.min(MAX_HEADER_BYTES, bytes.length - 8))) {
    return { ok: false, reason: "header length" };
  }
  const headerEnd = 8 + Number(length);
  let header: unknown;
  try {
    header = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(8, headerEnd))
    );
  } catch {
    return { ok: false, reason: "header not JSON" };
  }
  if (!isPlainObject(header)) return { ok: false, reason: "header not an object" };
  const data = bytes.subarray(headerEnd);
  const metadata: Record<string, string> = {};
  const rawMeta = header.__metadata__;
  if (rawMeta !== undefined) {
    if (!isPlainObject(rawMeta)) return { ok: false, reason: "metadata" };
    for (const [key, value] of Object.entries(rawMeta)) {
      if (typeof value !== "string") return { ok: false, reason: "metadata" };
      metadata[key] = value;
    }
  }
  const tensors = new Map<string, Tensor>();
  const ranges: [number, number][] = [];
  for (const [name, raw] of Object.entries(header)) {
    if (name === "__metadata__") continue;
    if (!isPlainObject(raw)) return { ok: false, reason: `tensor ${name}` };
    const dtype = raw.dtype;
    const shape = raw.shape;
    const offsets = raw.data_offsets;
    if (dtype !== "I8" && dtype !== "I32") return { ok: false, reason: `dtype of ${name}` };
    if (
      !Array.isArray(shape) ||
      !shape.every((n): n is number => Number.isSafeInteger(n) && (n as number) >= 0) ||
      !Array.isArray(offsets) ||
      offsets.length !== 2 ||
      !offsets.every((n): n is number => Number.isSafeInteger(n) && (n as number) >= 0)
    ) {
      return { ok: false, reason: `shape of ${name}` };
    }
    const [begin, end] = offsets as [number, number];
    const elements = (shape as number[]).reduce((a, b) => a * b, 1);
    if (end < begin || end > data.length || end - begin !== elements * DTYPE_BYTES[dtype]) {
      return { ok: false, reason: `range of ${name}` };
    }
    ranges.push([begin, end]);
    tensors.set(name, { dtype, shape: shape as number[], data: data.subarray(begin, end) });
  }
  ranges.sort((a, b) => a[0] - b[0]);
  let covered = 0;
  for (const [begin, end] of ranges) {
    if (begin !== covered) return { ok: false, reason: "gap or overlap" };
    covered = end;
  }
  if (covered !== data.length) return { ok: false, reason: "trailing bytes" };
  return { ok: true, value: { metadata, tensors } };
}

/** The embedding the vectors come from, as the manifest names it. */
export interface EmbeddingInfo {
  /** Where the model is published: a Hugging Face repository and the commit pinned. */
  model: { repository: string; revision: string; source: string };
  dimensions: number;
  pooling: "mean" | "cls";
  /** Each passage at most this many characters before it is embedded. */
  passageChars: number;
  /** The cosine from which a passage counts as related (the "balanced" floor). */
  relatedFloor: number;
}

/**
 * The embedding as the manifest names it, for the model this desktop embeds
 * with: its family's published repository at the commit this version pins,
 * so a reader loads exactly the model the vectors came from. Null when this
 * version pins none — the vectors are then not shared, since a reader could
 * not make a query vector that compares with them.
 */
export function embeddingInfo(model: EmbeddingModelId, relatedFloor: number): EmbeddingInfo | null {
  const config = embeddingModelConfig(vectorFamily(model));
  const pin = readModelPin(modelPinFor(config.repoId), config.repoId);
  if (typeof pin === "string") return null;
  return {
    model: { repository: pin.repoId, revision: pin.revision, source: MODEL_HOST },
    dimensions: config.dim,
    pooling: config.pooling,
    passageChars: embedChunkChars(model),
    relatedFloor
  };
}

/** One indexed note's vectors, one per passage, as stored: L2-normalized, ×127, Int8. */
export interface VectorRow {
  path: string;
  chunks: readonly Int8Array[];
}

/**
 * The vectors file: `vectors` (I8, [passages, dimensions]) and `note` (I32,
 * [passages]: the index of the passage's note in the `paths` metadata, a JSON
 * array sorted by path). Rows with a refused path or vectors of another
 * length are left out.
 */
export function vectorsFile(
  rows: readonly VectorRow[],
  embedding: EmbeddingInfo,
  writtenAt: string
): { bytes: Uint8Array; passages: number; notes: number } {
  const dim = embedding.dimensions;
  const kept = rows
    .filter(
      (row) =>
        isSafeVaultPath(row.path) &&
        row.chunks.length > 0 &&
        row.chunks.every((c) => c.length === dim)
    )
    .sort((a, b) => byCodeUnit(a.path, b.path));
  const passages = kept.reduce((n, row) => n + row.chunks.length, 0);
  const vectors = new Uint8Array(passages * dim);
  const notes = new Uint8Array(passages * 4);
  const noteView = new DataView(notes.buffer);
  let at = 0;
  for (const [index, row] of kept.entries()) {
    for (const chunk of row.chunks) {
      vectors.set(new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.byteLength), at * dim);
      noteView.setInt32(at * 4, index, true);
      at++;
    }
  }
  const bytes = encodeSafetensors(
    [
      ["vectors", { dtype: "I8", shape: [passages, dim], data: vectors }],
      ["note", { dtype: "I32", shape: [passages], data: notes }]
    ],
    {
      format: VECTORS_FORMAT,
      version: VAULT_INDEX_VERSION,
      model: `${embedding.model.repository}@${embedding.model.revision}`,
      dimensions: String(dim),
      quantization: "int8-l2-127",
      writtenAt,
      paths: JSON.stringify(kept.map((row) => row.path))
    }
  );
  return { bytes, passages, notes: kept.length };
}

// ── Manifest ─────────────────────────────────────────────────────────────────

export interface FileEntry {
  path: string;
  mediaType: string;
  bytes: number;
  sha256: string;
  /** Lines (notes, related) or passages (vectors). */
  records: number;
}

export interface Manifest {
  format: typeof VAULT_INDEX_FORMAT;
  version: string;
  writtenAt: string;
  writer: { app: string; version: string };
  notes: number;
  files: { notes: FileEntry; related: FileEntry; vectors?: FileEntry };
  embedding?: EmbeddingInfo & {
    normalization: "l2";
    quantization: { type: "int8"; scale: 127 };
    similarity: "cosine";
  };
}

/** SHA-256 of `bytes`, as 64 lowercase hex digits. */
export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  // Copied into a plain ArrayBuffer: a view over a shared one is no BufferSource.
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new Uint8Array(bytes));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function fileEntry(
  path: string,
  mediaType: string,
  bytes: Uint8Array,
  records: number
): Promise<FileEntry> {
  return { path, mediaType, bytes: bytes.length, sha256: await sha256Hex(bytes), records };
}

export function serializeManifest(manifest: Manifest): string {
  return JSON.stringify(manifest, null, 2) + "\n";
}

/** Whether `onDisk` says what `next` says, `writtenAt` aside: nothing to write. */
export function sameManifest(onDisk: Manifest | null, next: Manifest): boolean {
  if (!onDisk) return false;
  return (
    JSON.stringify({ ...onDisk, writtenAt: "" }) === JSON.stringify({ ...next, writtenAt: "" })
  );
}

const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const SHA256 = /^[0-9a-f]{64}$/;

function readEntry(raw: unknown, name: string): FileEntry | null {
  if (!isPlainObject(raw)) return null;
  const { path, mediaType, bytes, sha256, records } = raw;
  if (path !== name || typeof mediaType !== "string") return null;
  if (typeof bytes !== "number" || !Number.isSafeInteger(bytes) || bytes < 0) return null;
  if (typeof records !== "number" || !Number.isSafeInteger(records) || records < 0) return null;
  if (typeof sha256 !== "string" || !SHA256.test(sha256)) return null;
  return { path, mediaType, bytes, sha256, records };
}

/**
 * The manifest as a reader takes it (VAULT-INDEX.md §5): this format, the
 * same major version — a newer minor only adds what this reader may ignore —
 * and every file it names well formed. Anything else is refused with a
 * reason, never guessed at.
 */
export function readManifest(text: string | null): Decoded<Manifest> {
  if (text === null) return { ok: false, reason: "missing" };
  if (utf8Length(text) > MAX_MANIFEST_BYTES) return { ok: false, reason: "too large" };
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, reason: "not JSON" };
  }
  if (!isPlainObject(raw) || raw.format !== VAULT_INDEX_FORMAT) {
    return { ok: false, reason: "format" };
  }
  const version = typeof raw.version === "string" ? SEMVER.exec(raw.version) : null;
  if (!version || Number(version[1]) !== VAULT_INDEX_MAJOR) return { ok: false, reason: "version" };
  if (typeof raw.writtenAt !== "string" || Number.isNaN(Date.parse(raw.writtenAt))) {
    return { ok: false, reason: "writtenAt" };
  }
  const writer = raw.writer;
  if (
    !isPlainObject(writer) ||
    typeof writer.app !== "string" ||
    typeof writer.version !== "string"
  ) {
    return { ok: false, reason: "writer" };
  }
  if (typeof raw.notes !== "number" || !Number.isSafeInteger(raw.notes) || raw.notes < 0) {
    return { ok: false, reason: "notes" };
  }
  const files = raw.files;
  if (!isPlainObject(files)) return { ok: false, reason: "files" };
  const notes = readEntry(files.notes, NOTES_FILE);
  const related = readEntry(files.related, RELATED_FILE);
  const vectors = files.vectors === undefined ? undefined : readEntry(files.vectors, VECTORS_FILE);
  if (!notes || !related || vectors === null) return { ok: false, reason: "files" };
  const manifest: Manifest = {
    format: VAULT_INDEX_FORMAT,
    version: raw.version as string,
    writtenAt: raw.writtenAt,
    writer: { app: writer.app, version: writer.version },
    notes: raw.notes,
    files: vectors ? { notes, related, vectors } : { notes, related }
  };
  if (vectors) {
    const embedding = readEmbedding(raw.embedding);
    if (!embedding) return { ok: false, reason: "embedding" };
    manifest.embedding = embedding;
  }
  return { ok: true, value: manifest };
}

function readEmbedding(raw: unknown): Manifest["embedding"] | null {
  if (!isPlainObject(raw) || !isPlainObject(raw.model)) return null;
  const { repository, revision, source } = raw.model;
  const { dimensions, pooling, passageChars, relatedFloor } = raw;
  if (
    typeof repository !== "string" ||
    typeof revision !== "string" ||
    typeof source !== "string"
  ) {
    return null;
  }
  if (typeof dimensions !== "number" || !Number.isSafeInteger(dimensions) || dimensions <= 0)
    return null;
  if (pooling !== "mean" && pooling !== "cls") return null;
  if (typeof passageChars !== "number" || typeof relatedFloor !== "number") return null;
  const quantization = raw.quantization;
  if (
    raw.normalization !== "l2" ||
    raw.similarity !== "cosine" ||
    !isPlainObject(quantization) ||
    quantization.type !== "int8" ||
    quantization.scale !== 127
  ) {
    return null;
  }
  return {
    model: { repository, revision, source },
    dimensions,
    pooling,
    passageChars,
    relatedFloor,
    normalization: "l2",
    quantization: { type: "int8", scale: 127 },
    similarity: "cosine"
  };
}

/** Whether a file read from disk is the one the manifest names. */
export async function matchesEntry(bytes: Uint8Array, entry: FileEntry): Promise<boolean> {
  return bytes.length === entry.bytes && (await sha256Hex(bytes)) === entry.sha256;
}

// ── One run ──────────────────────────────────────────────────────────────────

export interface ExportInput {
  notes: readonly IndexNoteInput[];
  subjects: readonly RelatedSubject[];
  degrees: LinkDegrees;
  isRare: (count: number, total: number) => boolean;
  /** The index's rows; null leaves the vectors as the previous manifest names them. */
  vectors: readonly VectorRow[] | null;
  embedding: EmbeddingInfo | null;
  previous: Manifest | null;
  writer: { app: string; version: string };
  now: number;
  pause?: () => Promise<void>;
}

export interface ExportPlan {
  manifest: Manifest;
  /** The files whose bytes changed, to write before the manifest. */
  writes: { name: string; bytes: Uint8Array }[];
}

/**
 * Everything one run writes. Files go first and the manifest last, so a
 * reader that finds a file not matching its manifest entry knows a sync is
 * still under way. A file whose bytes are what the previous manifest names
 * is not written again: an unchanged vault is not a sync event.
 */
export async function planExport(input: ExportInput): Promise<ExportPlan> {
  const writtenAt = isoTime(input.now);
  const encoder = new TextEncoder();
  const writes: ExportPlan["writes"] = [];

  const notes = notesFile(input.notes);
  const notesBytes = encoder.encode(notes.text);
  const notesEntry = await fileEntry(NOTES_FILE, JSONL_MEDIA_TYPE, notesBytes, notes.count);
  if (notesEntry.sha256 !== input.previous?.files.notes.sha256) {
    writes.push({ name: NOTES_FILE, bytes: notesBytes });
  }

  const related = await relatedRecords(input.subjects, input.degrees, input.isRare, input.pause);
  const relatedBytes = encoder.encode(toJsonLines(related));
  const relatedEntry = await fileEntry(
    RELATED_FILE,
    JSONL_MEDIA_TYPE,
    relatedBytes,
    related.length
  );
  if (relatedEntry.sha256 !== input.previous?.files.related.sha256) {
    writes.push({ name: RELATED_FILE, bytes: relatedBytes });
  }

  const manifest: Manifest = {
    format: VAULT_INDEX_FORMAT,
    version: VAULT_INDEX_VERSION,
    writtenAt,
    writer: input.writer,
    notes: notes.count,
    files: { notes: notesEntry, related: relatedEntry }
  };

  const embedding = input.embedding;
  if (embedding) {
    const sameModel =
      input.previous?.embedding?.model.repository === embedding.model.repository &&
      input.previous.embedding.model.revision === embedding.model.revision;
    let vectorsEntry: FileEntry | undefined;
    if (input.vectors) {
      const file = vectorsFile(input.vectors, embedding, writtenAt);
      // The file carries its own time in its header: compared without it, a
      // run that changed nothing does not rewrite the heaviest file.
      const unchanged =
        sameModel &&
        input.previous?.files.vectors !== undefined &&
        input.previous.files.vectors.records === file.passages &&
        (await sameVectors(file.bytes, input.previous.files.vectors, input.previous.writtenAt));
      if (unchanged && input.previous?.files.vectors) vectorsEntry = input.previous.files.vectors;
      else {
        vectorsEntry = await fileEntry(
          VECTORS_FILE,
          SAFETENSORS_MEDIA_TYPE,
          file.bytes,
          file.passages
        );
        writes.push({ name: VECTORS_FILE, bytes: file.bytes });
      }
    } else if (sameModel && input.previous?.files.vectors) {
      vectorsEntry = input.previous.files.vectors;
    }
    if (vectorsEntry) {
      manifest.files.vectors = vectorsEntry;
      manifest.embedding = {
        ...embedding,
        normalization: "l2",
        quantization: { type: "int8", scale: 127 },
        similarity: "cosine"
      };
    }
  }
  return { manifest, writes };
}

/**
 * Whether freshly encoded vectors are the file the previous run wrote: the
 * same bytes once the header carries the previous run's time. The time is
 * the one thing that differs between two runs over the same index.
 */
async function sameVectors(
  fresh: Uint8Array,
  previous: FileEntry,
  previousWrittenAt: string
): Promise<boolean> {
  const decoded = decodeSafetensors(fresh);
  if (!decoded.ok) return false;
  const { metadata, tensors } = decoded.value;
  const ordered = ["vectors", "note"]
    .map((name) => [name, tensors.get(name)] as const)
    .filter((entry): entry is readonly [string, Tensor] => entry[1] !== undefined);
  const again = encodeSafetensors(ordered, { ...metadata, writtenAt: previousWrittenAt });
  return matchesEntry(again, previous);
}

/** What this device does with the files: only the desktop that keeps the index writes them. */
export function exportAction(state: {
  device: "desktop" | "mobile";
  switchedOn: boolean;
}): "write" | "delete" | "none" {
  if (state.device !== "desktop") return "none";
  return state.switchedOn ? "write" : "delete";
}

/** Whether this run rewrites the vectors: they are due, or there are none on disk yet. */
export function vectorsDue(now: number, lastVectorsAt: number, previous: Manifest | null): boolean {
  return !previous?.files.vectors || now - lastVectorsAt >= VECTORS_INTERVAL_MS;
}
