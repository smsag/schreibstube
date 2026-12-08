// The vault index other apps read, wired to a fake vault: who writes it,
// what, when it writes nothing, and when it is removed.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TFile, type Plugin } from "obsidian";
import { VaultIndexExportWriter, type VaultIndexExportHost } from "./vault-index-export";
import {
  decodeSafetensors,
  readManifest,
  MAX_MANIFEST_BYTES,
  type EmbeddingInfo
} from "../../services/semantic/vault-index-export";
import { serializeWriterClaim, RELATED_CLAIM_MS } from "../../services/semantic/related-export";
import { NULL_LOGGER } from "../../services/logger";

const DIR = ".vault-index";
const ME = "desktop-this-0001";
const OTHER = "desktop-other-0002";

const EMBEDDING: EmbeddingInfo = {
  model: { repository: "org/model", revision: "a".repeat(40), source: "https://huggingface.co" },
  dimensions: 2,
  pooling: "mean",
  passageChars: 400,
  relatedFloor: 0.65
};

function world(device: "desktop" | "mobile" = "desktop") {
  const notes = new Map<string, { frontmatter: Record<string, unknown>; links: string[] }>([
    ["People/Anna.md", { frontmatter: { email: "anna@example.com" }, links: [] }],
    ["Projects/Q1.md", { frontmatter: {}, links: ["People/Anna.md"] }],
    ["Private.md", { frontmatter: { schreibstubeIndex: false }, links: [] }]
  ]);
  const text = new Map<string, string>();
  const binary = new Map<string, Uint8Array>();
  const writes: string[] = [];
  const handlers: ((file: TFile) => void)[] = [];
  const layout: (() => void)[] = [];
  const file = (path: string): TFile => {
    const f = new (TFile as unknown as new (path: string) => TFile)(path);
    f.stat = { ctime: 0, mtime: Date.UTC(2026, 11, 1), size: 100 };
    return f;
  };
  const exists = (p: string): boolean => text.has(p) || binary.has(p);
  const app = {
    vault: {
      configDir: ".obsidian",
      getAbstractFileByPath: (p: string) => (notes.has(p) || p === "plan.pdf" ? file(p) : null),
      adapter: {
        exists: async (p: string) => exists(p),
        stat: async (p: string) =>
          exists(p) ? { size: text.get(p)?.length ?? binary.get(p)?.length ?? 0 } : null,
        read: async (p: string) => text.get(p) ?? "",
        write: async (p: string, t: string) => {
          writes.push(p);
          text.set(p, t);
        },
        writeBinary: async (p: string, data: ArrayBuffer) => {
          writes.push(p);
          binary.set(p, new Uint8Array(data));
        },
        remove: async (p: string) => {
          text.delete(p);
          binary.delete(p);
        },
        mkdir: async (p: string) => void text.set(p, "")
      }
    },
    metadataCache: {
      get resolvedLinks() {
        return Object.fromEntries(
          [...notes].map(([p, n]) => [p, Object.fromEntries(n.links.map((l) => [l, 1]))])
        );
      },
      getFileCache: (f: TFile) => ({
        frontmatter: notes.get(f.path)?.frontmatter,
        tags: ["#work"],
        headings: [{ level: 2, heading: "Kontakt" }]
      }),
      on: (_name: string, handler: (file: TFile) => void) => {
        handlers.push(handler);
        return {};
      }
    },
    workspace: { onLayoutReady: (cb: () => void) => void layout.push(cb) }
  };
  const plugin = {
    app,
    manifest: { id: "schreibstube", version: "1.94.0", dir: ".obsidian/plugins/schreibstube" },
    registerEvent: () => undefined
  } as unknown as Plugin;
  const state = {
    on: true,
    ready: true,
    revision: 0,
    device: ME,
    embedding: EMBEDDING as EmbeddingInfo | null,
    vector: [100, 20]
  };
  const content = new Set<() => void>();
  const host: VaultIndexExportHost = {
    device,
    switchedOn: () => state.on,
    snapshot: () =>
      state.ready
        ? {
            rows: [
              { id: "People/Anna.md", chunks: [Int8Array.from(state.vector)] },
              { id: "Projects/Q1.md", chunks: [Int8Array.from([0, 127])] },
              { id: "Private.md", chunks: [Int8Array.from([1, 1])] },
              { id: "Gone.md", chunks: [Int8Array.from([1, 1])] },
              { id: "plan.pdf", chunks: [Int8Array.from([1, 1])] }
            ],
            embedding: state.embedding
          }
        : null,
    onContentChange: (listener) => {
      content.add(listener);
      return () => content.delete(listener);
    },
    vaultRevision: () => state.revision,
    deviceId: () => state.device
  };
  let clock = Date.UTC(2026, 11, 8, 9);
  const writer = new VaultIndexExportWriter(plugin, host, NULL_LOGGER, {
    debounceMs: 1_000,
    intervalMs: 10_000,
    retryMs: 3_000,
    now: () => clock,
    pause: () => Promise.resolve()
  });
  return {
    writer,
    notes,
    text,
    binary,
    writes,
    state,
    layoutReady: () => layout.forEach((cb) => cb()),
    contentChanged: () => {
      state.revision++;
      content.forEach((cb) => cb());
    },
    noteChanged: (path: string) => handlers.forEach((h) => h(file(path))),
    advance: (ms: number) => {
      clock += ms;
    }
  };
}

// Only the writer's own timers are faked: the checksums are computed by the
// runtime's crypto, whose promises settle on a real turn of the event loop.
beforeEach(() => vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] }));

/** Lets a run started by a timer finish its checksums and writes. */
async function settle(): Promise<void> {
  for (let i = 0; i < 40; i++) await new Promise((resolve) => setImmediate(resolve));
}
afterEach(() => vi.useRealTimers());

describe("the vault index for other apps", () => {
  it("writes the files and the manifest last, leaving out what left the index", async () => {
    const w = world();
    await w.writer.run();
    expect(w.writes.at(-1)).toBe(`${DIR}/manifest.json`);
    const manifest = readManifest(w.text.get(`${DIR}/manifest.json`) ?? null);
    if (!manifest.ok) throw new Error(manifest.reason);
    expect(manifest.value.writer).toEqual({ app: "schreibstube", version: "1.94.0" });
    expect(manifest.value.notes).toBe(2);
    const lines = new TextDecoder()
      .decode(w.binary.get(`${DIR}/notes.jsonl`))
      .trim()
      .split("\n")
      .map((l) => JSON.parse(l) as { path: string; tags: string[]; frontmatter: unknown });
    expect(lines.map((l) => l.path)).toEqual(["People/Anna.md", "Projects/Q1.md"]);
    expect(lines[0]?.tags).toEqual(["work"]);
    const related = new TextDecoder().decode(w.binary.get(`${DIR}/related.jsonl`));
    expect(related).toContain('"kind":"backlink"');
    const vectors = decodeSafetensors(
      w.binary.get(`${DIR}/vectors.safetensors`) ?? new Uint8Array()
    );
    if (!vectors.ok) throw new Error(vectors.reason);
    expect(JSON.parse(vectors.value.metadata.paths ?? "")).toEqual([
      "People/Anna.md",
      "Projects/Q1.md"
    ]);
    expect(w.text.get(`${DIR}/writer.json`)).toContain(ME);
  });

  it("writes nothing again when nothing changed", async () => {
    const w = world();
    await w.writer.run();
    const count = w.writes.length;
    w.advance(2 * 60 * 60_000);
    await w.writer.run();
    expect(w.writes.length).toBe(count);
  });

  it("rewrites only the changed file, and the vectors only once they are due", async () => {
    const w = world();
    await w.writer.run();
    w.writes.length = 0;
    w.state.vector = [20, 100];
    w.notes.set("People/Anna.md", { frontmatter: { email: "new@example.com" }, links: [] });
    w.advance(60_000);
    await w.writer.run();
    expect(w.writes).toEqual([`${DIR}/notes.jsonl`, `${DIR}/manifest.json`]);
    w.writes.length = 0;
    w.advance(60 * 60_000);
    await w.writer.run();
    expect(w.writes).toEqual([`${DIR}/vectors.safetensors`, `${DIR}/manifest.json`]);
  });

  it("shares no vectors when the model cannot be named", async () => {
    const w = world();
    w.state.embedding = null;
    await w.writer.run();
    expect(w.binary.has(`${DIR}/vectors.safetensors`)).toBe(false);
    const manifest = readManifest(w.text.get(`${DIR}/manifest.json`) ?? null);
    expect(manifest.ok && manifest.value.files.vectors).toBeUndefined();
  });

  it("leaves the files to the desktop that claimed them", async () => {
    const w = world();
    w.text.set(
      `${DIR}/writer.json`,
      serializeWriterClaim({ device: OTHER, at: Date.UTC(2026, 11, 8, 8) })
    );
    await w.writer.run();
    expect(w.text.has(`${DIR}/manifest.json`)).toBe(false);
    w.advance(RELATED_CLAIM_MS);
    await w.writer.run();
    expect(w.text.has(`${DIR}/manifest.json`)).toBe(true);
  });

  it("reads a manifest too large for the format as none, and writes a new one", async () => {
    const w = world();
    w.text.set(`${DIR}/manifest.json`, " ".repeat(MAX_MANIFEST_BYTES + 1));
    await w.writer.run();
    expect(readManifest(w.text.get(`${DIR}/manifest.json`) ?? null).ok).toBe(true);
  });

  it("waits while the index is built", async () => {
    const w = world();
    w.state.ready = false;
    await w.writer.run();
    expect(w.writes).toEqual([]);
    w.state.ready = true;
    await vi.advanceTimersByTimeAsync(3_000);
    await settle();
    expect(w.text.has(`${DIR}/manifest.json`)).toBe(true);
  });

  it("removes its files, manifest first, when switched off — and leaves contrib", async () => {
    const w = world();
    await w.writer.run();
    w.text.set(`${DIR}/contrib/de.example.mail/manifest.json`, "{}");
    const removed: string[] = [];
    const adapter = (w.writer as unknown as { plugin: Plugin }).plugin.app.vault
      .adapter as unknown as {
      remove(p: string): Promise<void>;
    };
    const remove = adapter.remove.bind(adapter);
    adapter.remove = async (p: string) => {
      removed.push(p);
      await remove(p);
    };
    w.state.on = false;
    w.writer.settingsChanged();
    await vi.runAllTimersAsync();
    await settle();
    expect(removed[0]).toBe(`${DIR}/manifest.json`);
    expect(w.binary.size).toBe(0);
    expect(w.text.has(`${DIR}/contrib/de.example.mail/manifest.json`)).toBe(true);
  });

  it("does not remove the files another desktop writes", async () => {
    const w = world();
    w.text.set(`${DIR}/manifest.json`, "x");
    w.text.set(
      `${DIR}/writer.json`,
      serializeWriterClaim({ device: OTHER, at: Date.UTC(2026, 11, 8, 8) })
    );
    w.state.on = false;
    w.writer.settingsChanged();
    await vi.runAllTimersAsync();
    expect(w.text.get(`${DIR}/manifest.json`)).toBe("x");
  });

  it("runs after the index changed or an exported note did, once things are quiet", async () => {
    const w = world();
    w.writer.start();
    w.layoutReady();
    await vi.advanceTimersByTimeAsync(1_000);
    await settle();
    expect(w.text.has(`${DIR}/manifest.json`)).toBe(true);
    w.writes.length = 0;
    w.notes.set("Projects/Q1.md", { frontmatter: { status: "done" }, links: ["People/Anna.md"] });
    w.noteChanged("Projects/Q1.md");
    w.noteChanged("Elsewhere.md");
    w.advance(10_000);
    await vi.advanceTimersByTimeAsync(10_000);
    await settle();
    expect(w.writes).toContain(`${DIR}/notes.jsonl`);
    w.writes.length = 0;
    w.contentChanged();
    w.contentChanged();
    w.advance(10_000);
    await vi.advanceTimersByTimeAsync(10_000);
    await settle();
    expect(w.writes).toEqual([]);
    w.writer.dispose();
  });

  it("does nothing on a phone", async () => {
    const w = world("mobile");
    w.writer.start();
    w.writer.settingsChanged();
    await w.writer.run();
    await vi.runAllTimersAsync();
    expect(w.writes).toEqual([]);
  });
});
