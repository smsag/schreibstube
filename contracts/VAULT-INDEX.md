# Vault index

An Obsidian vault is a folder of Markdown files that more than one program works on: Obsidian with its plugins on a
desktop and a phone, and native apps that open the same folder (Nimbus, a mail client, a scanner). Each of them wants
to know the same things about the notes — what links where, which tags, which person note belongs to an address,
which notes read alike — and each would otherwise read the whole vault, and run a model over it, on its own.

This contract lets one program (the **writer**) do that work once and leave the result in the vault, in formats every
language already reads, for any number of others (the **readers**). Schreibstube is the writer; anything else may be
a reader. Nothing in it is specific to either side: a reader needs no Schreibstube code, no Obsidian and no network.

`vault-index-cases.json` holds the examples every implementation tests against, and `vault-index/*.schema.json` the
JSON Schemas (draft 2020-12) for the JSON files. A change here is a change in every app that implements it.

The key words MUST, MUST NOT, SHOULD and MAY are used as in RFC 2119.

## 1. Standards used

| What           | Standard                                                                                                       |
| -------------- | -------------------------------------------------------------------------------------------------------------- |
| Text encoding  | UTF-8, no byte order mark                                                                                      |
| JSON files     | RFC 8259, described by JSON Schema draft 2020-12                                                               |
| Per-note files | JSON Lines (jsonlines.org): one JSON object per line, each line ending in `\n`; media type `application/jsonl` |
| Vectors        | safetensors (huggingface.co/docs/safetensors), little-endian                                                   |
| Times          | RFC 3339 in UTC with milliseconds (`2026-12-08T09:30:00.000Z`)                                                 |
| Versions       | Semantic Versioning 2.0.0 (`MAJOR.MINOR.PATCH`, no pre-release)                                                |
| Checksums      | SHA-256 (FIPS 180-4) of a file's bytes, 64 lowercase hex digits                                                |
| Model identity | A Hugging Face repository and the full commit id pinned                                                        |
| Reader ids     | Reverse-DNS names (`de.grembl.nimbus`)                                                                         |

## 2. Where

Everything lives in one folder at the vault's root: `.vault-index/`. The leading dot keeps it out of Obsidian's file
list and out of its own index; it syncs with the vault where the vault syncs as a plain folder (iCloud Drive, Dropbox,
Syncthing, git). Obsidian Sync does not sync folders whose name starts with a dot: a vault synced only that way has
the index on the writer's device alone.

```
.vault-index/
  manifest.json          the entry point: what is there, and its checksums
  notes.jsonl            L0  one line per indexed note
  related.jsonl          L1  one line per note with related notes
  vectors.safetensors    L2  one vector per passage (optional)
  writer.json            which device writes; readers ignore it
  contrib/<reader-id>/   each reader's own files (§8)
```

A file's path inside the files (`path` in a record) is **vault-relative**: forward slashes, no leading `/`, no empty,
`.` or `..` segment, no backslash, no control character, at most 1024 UTF-16 code units, with its extension
(`Projects/Umzug.md`). A reader MUST refuse any other path before joining it to the vault root (cases: `paths`).

## 3. Which notes

The index holds the notes the writer indexes: Markdown files inside the folders the person chose for it, without the
ones they excluded, up to the number they set (the newest first). A note opts out with `schreibstubeIndex: false` (or `pythia: false`;
the string `"false"` counts too) in its frontmatter, and is then in none of the files. A reader that wants a narrower scope — a mail client that may use
only `People/` and `Projects/` — filters by path on its side; it MUST NOT assume a note absent from the index does not
exist.

## 4. The files

### 4.1 `manifest.json`

At most 64 KiB. Schema: `vault-index/manifest.schema.json`.

```json
{
  "format": "vault-index",
  "version": "1.0.0",
  "writtenAt": "2026-12-08T09:30:00.000Z",
  "writer": { "app": "schreibstube", "version": "1.94.0" },
  "notes": 4812,
  "files": {
    "notes": {
      "path": "notes.jsonl",
      "mediaType": "application/jsonl",
      "bytes": 2210431,
      "sha256": "…",
      "records": 4812
    },
    "related": {
      "path": "related.jsonl",
      "mediaType": "application/jsonl",
      "bytes": 1840022,
      "sha256": "…",
      "records": 3920
    },
    "vectors": {
      "path": "vectors.safetensors",
      "mediaType": "application/octet-stream",
      "bytes": 9932112,
      "sha256": "…",
      "records": 25811
    }
  },
  "embedding": {
    "model": {
      "repository": "Xenova/paraphrase-multilingual-MiniLM-L12-v2",
      "revision": "2c4055b12046f11709e9df2c122e59ffbdc2f900",
      "source": "https://huggingface.co"
    },
    "dimensions": 384,
    "pooling": "mean",
    "passageChars": 422,
    "relatedFloor": 0.65,
    "normalization": "l2",
    "quantization": { "type": "int8", "scale": 127 },
    "similarity": "cosine"
  }
}
```

- `format` is exactly `vault-index`.
- `version` is the contract's version. A reader MUST refuse another major version and say so; it MUST read any minor
  or patch of its major, ignoring fields it does not know (a minor version only adds).
- `notes` is the number of lines in `notes.jsonl`. `records` is a file's line count, or for `vectors` its passages.
- `files.vectors` and `embedding` are both present or both absent.
- `embedding.relatedFloor` is the cosine from which the writer itself calls two passages related with this model.
  Cosines are not comparable across models, which is why the manifest carries it.

### 4.2 `notes.jsonl` — L0

One line per note, sorted by `path` (UTF-16 code-unit order), each line at most 64 KiB. Schema:
`vault-index/note.schema.json`.

```json
{
  "path": "People/Anna Berger.md",
  "title": "Anna Berger",
  "modified": "2026-12-01T08:12:00.000Z",
  "bytes": 812,
  "aliases": ["Anna"],
  "tags": ["people", "work"],
  "links": ["Projects/Q1 Planning.md"],
  "headings": [{ "level": 2, "text": "Kontakt" }],
  "frontmatter": { "email": "anna@example.com", "type": "person" }
}
```

- `title`: the file name without folder and `.md`.
- `modified`, `bytes`: the file's modification time and size as the writer saw them. A reader compares them with the
  file to tell whether the line is current.
- `aliases`: `aliases` (or `alias`) from the frontmatter, as a list, trimmed, once each, at most 20 of 200 code units.
- `tags`: every tag in the note and its frontmatter, without `#`, lowercased, Unicode NFC, once each, sorted, at most 100.
- `links`: vault paths the note's links resolve to (any file type), once each, sorted, at most 500. An unresolved link
  is not listed.
- `headings`: in note order, at most 100, `level` 1–6, `text` at most 200 code units.
- `frontmatter`: keys in code-unit order, at most 64; each value a string (at most 500 code units), a number, a
  boolean, `null`, or a list of those (at most 50). A nested map is left out. Past 8 KiB of JSON, keys are dropped from
  the end. Values are as the person wrote them: `email` may be a list.

### 4.3 `related.jsonl` — L1

One line per note that has related notes, sorted by `path`. Schema: `vault-index/related.schema.json`.

```json
{
  "path": "Projects/Q1 Planning.md",
  "related": [
    {
      "path": "People/Anna Berger.md",
      "score": 3.412,
      "reasons": [
        { "kind": "backlink", "count": 1 },
        { "kind": "tag", "count": 1 }
      ]
    }
  ]
}
```

The related notes come from the link graph alone, never from reading the notes — the five signals of the Related
panel, strongest first:

| `kind`              | Meaning                                                                | Weight                               |
| ------------------- | ---------------------------------------------------------------------- | ------------------------------------ |
| `link` / `backlink` | One links to the other (named by direction; both ways counts once)     | 3                                    |
| `shared-link`       | Both link to the same third file                                       | 1 × its rarity                       |
| `co-citation`       | The same third file links to both                                      | 1 × its rarity                       |
| `tag`               | Both carry the same tag; on its own only when the tag is rare (§4.3.1) | 0.6 × its rarity, at most 2.7 in all |
| `folder`            | Same folder; never a score of its own, only breaks ties                | —                                    |

Rarity is the inverse document frequency: a link to a note four hundred others link to, or a tag on half the vault,
is worth almost nothing; one shared by two notes is worth much. `score` is the sum, rounded to three decimals;
scores are comparable within one line only. At most 20 per note, best first; entries scoring under a fifth of the
first are left out. Only notes in `notes.jsonl` appear, on either side.

#### 4.3.1 Rare tag

A tag is rare when at most `max(3, ⌊notes × 0.05⌋)` notes carry it.

### 4.4 `vectors.safetensors` — L2

A safetensors file: an unsigned 64-bit little-endian header length `N`, `N` bytes of JSON header (padded with spaces
to a multiple of 8), then the tensors' bytes back to back with no gap. Two tensors:

| Name      | dtype | Shape                    | Content                                                     |
| --------- | ----- | ------------------------ | ----------------------------------------------------------- |
| `vectors` | `I8`  | `[passages, dimensions]` | one vector per passage                                      |
| `note`    | `I32` | `[passages]`             | the index, into `paths`, of the note the passage belongs to |

The header's `__metadata__` (all values strings): `format` = `vault-index-vectors`, `version` (as the manifest),
`model` = `<repository>@<revision>`, `dimensions`, `quantization` = `int8-l2-127`, `writtenAt`, and `paths`: a JSON
array of vault paths, sorted. A note's passages are consecutive and in note order.

**Vectors.** The model's output for a passage, L2-normalized, multiplied by 127, rounded, clamped to ±127. The cosine
of two stored vectors is their dot product divided by 127². To compare a text of its own, a reader embeds it with the
same model (repository and revision from the manifest, mean pooling, at most `passageChars` characters) and quantizes
it the same way; a reader that does not run the model uses L0 and L1 only.

**Passages.** A note is split at headings, and a long section into pieces of at most `passageChars` characters; the
text is the note's without frontmatter, code blocks and URLs, links as their words. A reader that needs a passage's
text reads the note; the index does not repeat it.

## 5. Reading

A reader MUST:

1. Read `manifest.json`; refuse it (and say so to the person where it shows the index's state) when it is larger than
   64 KiB, not JSON, another `format`, another major `version`, or a file entry is malformed (cases: `manifests`).
2. For each file it uses: check `bytes` and `sha256` against the file. A mismatch means a sync is still under way or a
   write was cut short; the reader waits for the next change and MUST NOT use the file meanwhile. It MAY keep using
   the last copy that matched.
3. Bound what it reads: `notes.jsonl` at most 32 MiB, `related.jsonl` 16 MiB, `vectors.safetensors` 256 MiB and its
   header 8 MiB; each line 64 KiB.
4. Treat every value as untrusted: paths by §2, strings by their bounds, the safetensors header by its own rules (each
   tensor a known dtype, its byte range equal to its shape, the ranges covering the data exactly — cases:
   `safetensors`).
5. Never write into `.vault-index/` outside its own `contrib/<reader-id>/`.

A manifest older than 14 days SHOULD be shown as stale. A missing folder means there is no writer: the reader works
without the index.

## 6. Writing

- One writer: only the device that keeps the index writes. Of two desktops, the first to write names itself in
  `writer.json` (`{"device":"…","at":"<RFC 3339>"}`); another takes over only once that claim is three days old.
- Order: the changed data files first, `manifest.json` last. A file whose bytes are what the manifest already names is
  not written again, and the manifest only when something in it but `writtenAt` changed: an unchanged vault is not a
  sync event.
- Pace: after a change, once the vault has been quiet for 30 seconds, at most every five minutes; the vectors at most
  once an hour, and in between the manifest keeps naming the vectors file last written.
- Switched off: the writer deletes the manifest first, then the files it wrote — the folder's `contrib/` stays.

## 7. Versions

`1.0.0` is this document. A field added that a reader may ignore is a minor version; a field removed or changed in
meaning, a file renamed, or another vector format is a major version and a new reader.

## 8. What readers add

A reader that has something the others could use writes it under `contrib/<its reverse-DNS id>/` — and only there.
Its files follow the same rules: JSON or JSON Lines with a `format` and `version` in a `manifest.json` of their own,
vault-relative paths, the bounds above. The writer does not read `contrib/` in 1.0.0; other readers MAY.

## 9. Privacy

The files hold what the notes already hold, derived — names, addresses in frontmatter, links — and sit in the vault
with the same protection as the notes. Nothing is sent anywhere by the writer. A reader that sends anything from the
index off the device (to a language model, say) MUST apply the person's choices for that reader first, and
SHOULD send the least that answers the question: a path and a heading, rather than a note.
