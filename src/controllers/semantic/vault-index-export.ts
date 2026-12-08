import { getAllTags, normalizePath, TFile, type Plugin } from "obsidian";
import type { Logger } from "../../services/logger";
import type { IndexKeeper } from "../../services/semantic/embedding-index";
import { folderOf } from "../../services/path-follow";
import { backlinkIndex, isRareTag, linkDegrees, relatedTags } from "../../services/related-notes";
import type { RelatedSubject, ResolvedLinks } from "../../services/related-notes";
import {
  readWriterClaim,
  serializeWriterClaim,
  writerDecision
} from "../../services/semantic/related-export";
import { optedOut } from "../../services/semantic/vault-retrieval";
import {
  exportAction,
  planExport,
  readManifest,
  sameManifest,
  serializeManifest,
  vectorsDue,
  EXPORT_DEBOUNCE_MS,
  EXPORT_INTERVAL_MS,
  EXPORT_RETRY_MS,
  MANIFEST_FILE,
  MAX_MANIFEST_BYTES,
  NOTES_FILE,
  RELATED_FILE,
  VAULT_INDEX_DIR,
  VECTORS_FILE,
  WRITER_FILE,
  type EmbeddingInfo,
  type IndexNoteInput,
  type VectorRow
} from "../../services/semantic/vault-index-export";
import { nextRelatedRun } from "../../services/semantic/related-export";

/** What the index offers the export, or null while it cannot answer. */
export interface VaultIndexSnapshot {
  rows: readonly { id: string; chunks: readonly Int8Array[] }[];
  /** The model the vectors come from; null when it cannot be named, and then no vectors are written. */
  embedding: EmbeddingInfo | null;
}

/** The engine, as the export sees it. */
export interface VaultIndexExportHost {
  /** The kind of device this is; only the desktop keeps the index. */
  device: IndexKeeper;
  /** Search by meaning on, and the index shared with other apps. */
  switchedOn(): boolean;
  /** The index's rows, ready and not being built; null otherwise. */
  snapshot(): VaultIndexSnapshot | null;
  /** What a search can find changed. Returns the unsubscribe. */
  onContentChange(listener: () => void): () => void;
  /** Moves when a row of the vault index is added, changed or dropped. */
  vaultRevision(): number;
  /** This device's own id, kept on this device and never synced. */
  deviceId(): string;
}

export interface VaultIndexTiming {
  debounceMs: number;
  intervalMs: number;
  retryMs: number;
  now(): number;
  /** Awaited between batches of notes, so the window keeps answering. */
  pause(): Promise<void>;
}

const TIMING: VaultIndexTiming = {
  debounceMs: EXPORT_DEBOUNCE_MS,
  intervalMs: EXPORT_INTERVAL_MS,
  retryMs: EXPORT_RETRY_MS,
  now: () => Date.now(),
  pause: () => new Promise((resolve) => setTimeout(resolve, 0))
};

/**
 * Writes the vault index other apps read (contracts/VAULT-INDEX.md) into
 * `.vault-index/` at the vault's root: the indexed notes, their related notes
 * from the link graph, and their vectors.
 *
 * Only on the device that keeps the index, and of two desktops only the one
 * holding the claim; after the index or a note's links changed, once things
 * are quiet and at most every five minutes, the vectors at most hourly; and
 * only the files whose bytes changed, the manifest last. The decisions are in
 * `services/semantic/vault-index-export.ts`.
 */
export class VaultIndexExportWriter {
  private timer: ReturnType<typeof setTimeout> | null = null;
  private lastRunAt = Number.NEGATIVE_INFINITY;
  private lastVectorsAt = Number.NEGATIVE_INFINITY;
  private running = false;
  private again = false;
  private disposed = false;
  private unsubscribe: (() => void) | null = null;
  private seenRevision: number | null = null;
  /** The notes in the last run, so a change to one of their links or tags is a change to the files. */
  private exported = new Set<string>();

  constructor(
    private readonly plugin: Plugin,
    private readonly host: VaultIndexExportHost,
    private readonly logger: Pick<Logger, "debug" | "warn">,
    private readonly timing: VaultIndexTiming = TIMING
  ) {}

  /** A file's path in the vault. */
  path(name: string): string {
    return normalizePath(`${VAULT_INDEX_DIR}/${name}`);
  }

  start(): void {
    if (this.host.device !== "desktop") return;
    this.unsubscribe = this.host.onContentChange(() => {
      const revision = this.host.vaultRevision();
      if (revision === this.seenRevision) return;
      this.seenRevision = revision;
      this.schedule();
    });
    this.plugin.registerEvent(
      this.plugin.app.metadataCache.on("changed", (file) => {
        if (this.exported.has(file.path)) this.schedule();
      })
    );
    this.plugin.app.workspace.onLayoutReady(() => this.settingsChanged());
  }

  /** Switched on: a run is owed. Switched off: the files go. */
  settingsChanged(): void {
    if (this.disposed) return;
    const action = this.action();
    if (action === "write") this.schedule();
    else if (action === "delete") {
      this.cancel();
      void this.removeIfHeld();
    }
  }

  dispose(): void {
    this.disposed = true;
    this.cancel();
    this.unsubscribe?.();
    this.unsubscribe = null;
  }

  private action(): "write" | "delete" | "none" {
    return exportAction({ device: this.host.device, switchedOn: this.host.switchedOn() });
  }

  private schedule(delayMs?: number): void {
    if (this.disposed || this.host.device !== "desktop") return;
    this.cancel();
    const now = this.timing.now();
    const at =
      delayMs === undefined
        ? nextRelatedRun(now, this.lastRunAt, this.timing.debounceMs, this.timing.intervalMs)
        : now + delayMs;
    this.timer = setTimeout(() => void this.run(), Math.max(0, at - now));
  }

  private cancel(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }

  /** One run: plan the files, and write those that say something new. */
  async run(): Promise<void> {
    this.timer = null;
    if (this.disposed) return;
    if (this.running) {
      this.again = true;
      return;
    }
    const action = this.action();
    if (action === "delete") return this.removeIfHeld();
    if (action !== "write") return;
    const snapshot = this.host.snapshot();
    if (!snapshot) {
      this.schedule(this.timing.retryMs);
      return;
    }
    this.running = true;
    const now = this.timing.now();
    this.lastRunAt = now;
    try {
      if (!(await this.claim())) return;
      const previousRead = readManifest(await this.readSmall(this.path(MANIFEST_FILE)));
      const previous = previousRead.ok ? previousRead.value : null;
      const { notes, subjects, resolved } = this.collect(snapshot.rows.map((row) => row.id));
      const inScope = new Set(notes.map((n) => n.path));
      const due = vectorsDue(now, this.lastVectorsAt, previous);
      const vectors: VectorRow[] | null = due
        ? snapshot.rows
            .filter((row) => inScope.has(row.id))
            .map((row) => ({ path: row.id, chunks: row.chunks }))
        : null;
      const plan = await planExport({
        notes,
        subjects,
        degrees: linkDegrees(resolved),
        isRare: isRareTag,
        vectors,
        embedding: snapshot.embedding,
        previous,
        writer: { app: this.plugin.manifest.id, version: this.plugin.manifest.version },
        now,
        pause: this.timing.pause
      });
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- dispose() may set it while this one awaited
      if (this.disposed || this.action() !== "write") return;
      if (due) this.lastVectorsAt = now;
      if (plan.writes.length === 0 && sameManifest(previous, plan.manifest)) return;
      await this.ensureDir();
      const adapter = this.plugin.app.vault.adapter;
      for (const write of plan.writes) {
        await adapter.writeBinary(this.path(write.name), toArrayBuffer(write.bytes));
      }
      await adapter.write(this.path(MANIFEST_FILE), serializeManifest(plan.manifest));
      this.logger.debug("vault index: written", {
        notes: plan.manifest.notes,
        files: plan.writes.map((w) => w.name)
      });
    } catch (e) {
      this.logger.warn("vault index: the files for other apps could not be written", e);
    } finally {
      this.running = false;
      if (this.again) {
        this.again = false;
        this.schedule();
      }
    }
  }

  /**
   * The indexed notes as the metadata cache knows them: a note gone since the
   * index read it, or one that opted out since, is left out.
   */
  private collect(paths: readonly string[]): {
    notes: IndexNoteInput[];
    subjects: RelatedSubject[];
    resolved: ResolvedLinks;
  } {
    const app = this.plugin.app;
    const resolved = app.metadataCache.resolvedLinks as ResolvedLinks;
    const backlinks = backlinkIndex(resolved);
    const notes: IndexNoteInput[] = [];
    const subjects: RelatedSubject[] = [];
    for (const path of paths) {
      const file = app.vault.getAbstractFileByPath(path);
      if (!(file instanceof TFile) || file.extension !== "md") continue;
      const cache = app.metadataCache.getFileCache(file);
      if (optedOut(cache?.frontmatter)) continue;
      const tags = cache ? (getAllTags(cache) ?? []) : null;
      const links = Object.keys(resolved[path] ?? {});
      notes.push({
        path,
        mtime: file.stat.mtime,
        size: file.stat.size,
        frontmatter: cache?.frontmatter,
        tags,
        links,
        headings: (cache?.headings ?? []).map((h) => ({ level: h.level, heading: h.heading }))
      });
      subjects.push({
        path,
        links,
        backlinks: backlinks.get(path) ?? [],
        tags: relatedTags(tags),
        folder: folderOf(file),
        modifiedAt: file.stat.mtime
      });
    }
    this.exported = new Set(notes.map((n) => n.path));
    return { notes, subjects, resolved };
  }

  private async ensureDir(): Promise<void> {
    const adapter = this.plugin.app.vault.adapter;
    if (!(await adapter.exists(VAULT_INDEX_DIR))) await adapter.mkdir(VAULT_INDEX_DIR);
  }

  /** Whether this desktop writes the files, its claim written first when due. */
  private async claim(): Promise<boolean> {
    const me = this.host.deviceId();
    const now = this.timing.now();
    const decision = writerDecision(
      readWriterClaim(await this.readSmall(this.path(WRITER_FILE))),
      me,
      now
    );
    if (decision.claims) {
      await this.ensureDir();
      await this.plugin.app.vault.adapter.write(
        this.path(WRITER_FILE),
        serializeWriterClaim({ device: me, at: now })
      );
    }
    return decision.handles;
  }

  /** A small file's text; null when there is none or it is larger than any the format allows. */
  private async readSmall(path: string): Promise<string | null> {
    const adapter = this.plugin.app.vault.adapter;
    const stat = await adapter.stat(path);
    if (!stat || stat.size > MAX_MANIFEST_BYTES) return null;
    return adapter.read(path);
  }

  /**
   * Switched off: the manifest goes first, so a reader stops at once, then
   * the files and the claim — only where this desktop held them. Other apps'
   * `contrib/` folders stay: they are theirs.
   */
  private async removeIfHeld(): Promise<void> {
    try {
      const claim = readWriterClaim(await this.readSmall(this.path(WRITER_FILE)));
      const decision = writerDecision(claim, this.host.deviceId(), this.timing.now());
      if (!decision.handles) return;
      const adapter = this.plugin.app.vault.adapter;
      for (const name of [MANIFEST_FILE, NOTES_FILE, RELATED_FILE, VECTORS_FILE, WRITER_FILE]) {
        const path = this.path(name);
        if (await adapter.exists(path)) await adapter.remove(path);
      }
    } catch (e) {
      this.logger.warn("vault index: the files for other apps could not be removed", e);
    }
  }
}

/** The bytes as an ArrayBuffer of their own, as `writeBinary` takes them. */
function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.length);
  copy.set(bytes);
  return copy.buffer;
}
