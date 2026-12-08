# Architecture

Two pieces: a plugin that runs inside Obsidian, and a bridge that runs on a
server you own. Everything follows from one constraint.

## The constraint

Obsidian on mobile runs plugins in a WebView. There is no Node runtime and no
raw TCP socket, so the plugin cannot speak IMAP, SMTP or SFTP — not today, and
not later. The choice is between a desktop-only plugin and a small service that
speaks those protocols on the plugin's behalf.

The bridge is that service. Everything else is a consequence.

## What runs where

| Concern                      | Plugin | Bridge |
| ---------------------------- | ------ | ------ |
| Reading the vault            | yes    | never  |
| Deciding what is published   | yes    | no     |
| Rendering Markdown to HTML   | no     | yes    |
| Mailbox password, SSH key    | never  | yes    |
| Speaking IMAP, SMTP, SFTP    | no     | yes    |
| Deciding what may be deleted | no     | yes    |

The plugin holds vault knowledge and a token. The bridge holds credentials and
the protocols. Neither holds both.

## The plugin

```
main.ts              lifecycle, commands, events
controllers/         one per feature; they own flow and talk to Obsidian
  publish-commands   collects the folder, drives plan → upload → commit
  mail-commands      send, search, merge replies
  proofread-controller  the review sidebar
  sync-poller        checks bound notes against their sources
  reading-history-controller  lists what an Instapaper list gains in its reading notes
  explorer-controller  the file pane: icons, pins, its menu, its sync actions
  pane-sections        the two read-only lists above the tree: bookmarks, latest
  property-controller  property icons and today's date in the Properties view
  property-set-controller  property sets: the folder, Templater, and the four ways a set is offered
  semantic/            search by meaning: the model, the vault index, conversations, the API
services/            pure decisions, no Obsidian imports, heavily tested
platform/            the network clients and the bootstrap: what talks to Obsidian or the wire, and no decisions
processors/          editor extensions and reading-view post-processors
print/               the Typst compiler and the worker it runs in
pdf/                 the PDF reader borrowed from Obsidian, and the preview it draws
ui/                  panels and modals
settings/            one module per settings area
i18n/                German and English catalogues
```

The rule that keeps the suite fast: `services/` never imports `obsidian`.
Anything that needs the app is a controller, and controllers are tested against
a stub of Obsidian and a fake vault (`testing/`).

## The bridge

```
server.mjs           configuration, route table, request handling
config.mjs           one block per capability; absent means not offered
router.mjs           which token opens which route
mail-routes.mjs      send, search, diagnostics
publish/             plan, upload, commit, render, SFTP, shared links
```

Capabilities are independent. A deployment can offer mail, publishing, or both,
and one capability's token never opens another's routes.

## Publishing, end to end

```
plugin                                   bridge                      web host
──────                                   ──────                      ────────
collect the folder
hash every note and attachment
        │
        ├── POST /publish/plan ────────▶ read manifest ────────────▶ SFTP
        ◀── what is missing ───────────
        │
        ├── PUT  /publish/source ──────▶ store by content hash ────▶ SFTP
        ├── PUT  /publish/asset ───────▶ write asset ─────────────▶ SFTP
        │
        └── POST /publish/commit ──────▶ render every note
                                         claim the new paths
                                         write what changed ──────▶ SFTP
                                         delete what went
                                         write the manifest last
```

Uploads are incremental; rendering is total. A title that changed in one note
changes the index page and every link pointing at it, and only a full render
gets that right. Output is hashed before writing, so an unchanged page is left
alone.

## Why bookmarks are a Markdown file

Because nothing writes them. A bookmark list that only ever gets read has no
merge problem, no schema migration and no way to corrupt itself: when something
is wrong with it, a person opens the file and fixes it. That is worth more than
an add-bookmark dialog, and it is the one design choice the pane's bookmark
section is built around.

The file also has to survive being edited by hand, so the parser drops what it
cannot use rather than reporting it — a line of prose in the middle of the file
is ignored, and a scheme that must never be opened is dropped while reading,
before it can become a row on a screen.

## Search by meaning, and the API

One language model runs on the device, and only Schreibstube loads it. It keeps
an index in the plugin folder for the vault's notes (a description note stands
for its picture), and one for each source another plugin registers — Pythia's
conversations, say, which live in its own data file, outside the vault, and so
are listed through the API rather than found by the index. The decisions came from Pythia after it
was hardened for the phone, and live in `services/semantic/`; the wiring is in
`controllers/semantic/`.

The desktop keeps the vault index; a phone holds it. A phone never builds on
its own — a first build there ran for over an hour and iOS may end it whenever
Obsidian goes to the background — so it reads the synced file, answers from it
finished or not, and reads it again when the desktop has written a newer one —
or the first one, when there was none yet when it looked.
**Build now** on a phone embeds a budget of notes and merges what the desktop
wrote meanwhile before it writes, whether it stopped at its budget or finished
inside it, so the two devices do not undo each other through the one file.
A phone writes its edits to the shared files only for an index it signed
itself, or one it read whole that nobody signed — from before indexes were
signed, a phone-only vault's — which its write then signs; a phone never needs
a build to keep its edits. With no index yet, or one it could not read, it
writes nothing there: its edit would become a base of a row or two under the
shared name, and a desktop could adopt it. The phone's own edits are embedded on the phone — only
notes typed into there (Obsidian's `editor-change`), each when its writer moves
on to another and never on a quiet clock, since an embed there is a model load.
A note that changed any other way, a sync above all, is the desktop's to embed:
at every launch a phone used to embed what had arrived while it was closed, and
loaded the model two seconds into its start. The edits go to a journal of its own
(`…phone-journal.bin`), tied to the desktop's base like the shared journal and
ignored once the desktop writes a new one; with no desktop base to tie them
to, they stay in memory for the session. Each journal is written over itself
rather than replaced, since iCloud keeps a replaced file it
was still syncing as a numbered copy; copies already there are merged into the
journal when it is read and removed by its writer's next write. A build
answers queries while it runs, and a note whose
embed fails on the desktop — not by a deadline — is kept as a row without
vectors, so it is not retried until its text changes.

The note limit keeps the newest notes. An edit or a new note outside them is
dropped from the index, as the build would drop it; one inside them is
embedded even when the index is already at the limit, since a note created now
is the newest of all. Edits may grow the index a tenth past the limit, and the
next full pass trims it back.

iOS ends Obsidian's web process at about 2 GB, without a catch or a log, so
everything on a phone is sized against that line. The runtime runs its plain
WebAssembly build (`frame/runtime-build.ts`): transformers.js 4 picks the
WebGPU-ready "asyncify" build on Safari 26, which takes twice the memory for the
same vectors.

None of the runtime is fetched as code. The bundle is built with
onnxruntime-web's WebAssembly-only build in place of the WebGPU one, which
carries the plain build's JavaScript inside it, and with transformers.js's
jsDelivr default cut out (`scripts/embedding-bundle.mjs`); the build refuses a
`main.js` that names a CDN. The 14 MB WebAssembly module is attached to each
release, pinned in `services/semantic/search-runtime.json`, fetched once per
device by `host/search-runtime-loader.ts`, hashed after the download and on
every load, and handed to the Worker or the frame with the model's settings.
The frame refuses to start without it. A runtime that cannot be had ends the
chain of backends the way running out of memory does, since every backend
would fetch the same file. `scripts/embedding-smoke.mjs` starts the production
bundle as a Worker in Node, against a model written in the script, to show the
pieces fit with nothing fetched but the model's files.

The model's files are pinned the same way, in `services/semantic/model-pins.json`:
a commit and each file's length and SHA-256, sent to the Worker or the frame
with the runtime. There `pinnedFetch` sits in front of transformers.js's fetch.
It lets through only the pinned files at the pinned commit. It hands a file on
only after checking it, and answers the library's size probes from the pin.
The frame builds the tokenizer and the model itself instead of calling
`pipeline()`. In transformers.js 4.3, `pipeline()` reads `config.json` and
probes the tokenizer at `main` before it uses the revision it was given. A pin
failure ends the chain of backends, like a runtime that cannot be had.
`scripts/check-model-pins.mjs`, run in CI, is where the values come from. Schreibstube's model does not join another plugin's on a phone
(`services/semantic/model-plugins.ts`): Similarity's model alone left Obsidian at
1.4 GB after its start. And every piece of model work a phone starts on its own
is inside a crash breaker (`phoneModelGuard`), whose marker is written before
the model loads: two foreground deaths in a row and the phone stops using the
model until **Build now**. How to measure it without a phone — a `WKWebView`
host and `footprint` — is in `CONTRIBUTING.md`.

A vector depends on the code that runs the model as well as on the model: a
new transformers or onnxruntime-web can move every one of them. Each row's hash
therefore ends in the runtime generation that embedded it
(`EMBEDDING_RUNTIME` in `services/semantic/embedding-models.ts`), a device reuses
only rows of its own generation, and an index finished under an older one reads
as unfinished, so the desktop rebuilds it. Until that rebuild reaches a note,
its old row keeps answering — a slightly different ranking for a while is
better than an empty Recommended, above all on a phone that waits for the
desktop. A test holds the generation to the versions in the lockfile, so a
dependency bump cannot land until someone has measured whether the vectors
moved.

Recommended ranks a note against the index by at most eight of its own
passages, because each is compared with every row on the UI thread, a
phone's too; ninety-six of them took seconds there. The eight were always the
first, so under a long note the list was about its opening. They are now the
passages around the place the person is: the section the cursor is in, in
the sidebar, and the end of the note, under it, where the footer is read.
Eight passages from one place cost what eight from the opening did, the
model is never loaded for it, and nothing about the index has to change for
a phone. The stored vectors belong to the version of the note the index last
read, and the note being written has moved on since, so the passages are
found by their text: each row keeps a hash of every passage (`p`, optional,
no version), the note as it is on screen is cut the way the index cuts it,
and the stored passages whose hashes lie nearest the place are taken
(`services/semantic/passage-focus.ts`). A passage written since has no stored
vector and is passed over for its nearest neighbour; a row without hashes
ranks from its passages by position. Rows written before the hashes existed
get them at the desktop's next sync, from the text it reads anyway, in one
write and without an embed; a phone reads them from the file. The sidebar
asks again only when the cursor has rested in another section, and keeps
each section's answer while the note is open.

Any app on the same vault can read what the index knows from
`.vault-index/` (`contracts/VAULT-INDEX.md`): the indexed notes' metadata,
their related notes from the link graph, and the vectors, in JSON Lines and
safetensors with a manifest of checksums written last. The desktop that keeps
the index writes it (`controllers/semantic/vault-index-export.ts`) under the
same claim rule as the Nimbus list, only the files whose bytes changed;
`services/semantic/vault-index-export.ts` decides what goes in, ranking every
note against only the notes a signal can reach, which gives the Related
panel's order without ranking the vault once per note.

Nimbus, a native app on the same vault, reads the index's answer for its
project notes from a file rather than from the index: `nimbus-related.json` in
the plugin folder, whose shape and rules are `contracts/RELATED.md`. The
desktop alone writes it (`controllers/semantic/related-export.ts`), as it alone
keeps the index; of two desktops on one vault, the one named in
`nimbus-related.writer.json`, so no two devices write it at once. A run waits
for the vault to be quiet after the vault index or a project note changed — a
source's sync is not a reason — runs at most every five minutes, and ranks
from stored vectors only, never the model. A
passage's text comes from cutting the note again the way the index cut it,
and is trusted only where the stored passage hashes match, so a note edited
since its embed is passed over until it is embedded again. The decisions —
which notes are projects, which passages anchor one, what counts as carrying
its tag, scoring, the budget, the reader's checks — are in
`services/semantic/related-export.ts`, and the contract's examples run against
them.

The Explorer filter reads note text too, separately from the model: a
vocabulary of every note's words (`services/body-index.ts`), read once when the
filter is first used. Both it and the model read a note through
`services/note-text.ts`, which drops frontmatter, code, URLs and encoded data.

Other plugins reach it as `app.plugins.getPlugin("schreibstube").api`, version 2:

```ts
api.status(); // "off" | "loading" | "unavailable" | "partial" | "ready"
api.kinds(); // [{ kind, label, plural, source }]: the vault's two and every allowed source's
api.search(text, { kinds?, sources?, limit?, exclude? });
api.related({ path } | { source, id }, { kinds?, sources?, limit? }); // stored vectors, no model
api.registerSource(pluginId, { kind, label, plural, icon?, list, onChanged,
  open?, link?, changes? }); // → { release(), consent() }
api.onIndexChanged(cb); // what a search can find changed; at most once a second
```

Any plugin may register a source; each is one index file of its own
(`semantic-source-<id>-<model family>.bin`), so sources never share rows or
ids; removing one source's files matches the family too, since an id may hold
hyphens and another source's may begin with this one's. Plugins are
not isolated from each other and a name cannot be proved, so the gate is the
person. A source is read only once allowed. While search by meaning is on, a
source nobody has answered for is asked about in a notice that stays until it
is answered; **Not now** leaves it waiting, to be asked at the next launch or
when search by meaning is switched on. The settings list every source, take the
answer back, and **Forget** one no longer registered. A refusal stops a listing
or embed in flight before it writes — checked after the source answers and
before each item and the write — and removes the source's items from memory
and its file from disk. The name must be an installed plugin's where the registry
can say so. Everything a source hands over is untrusted: checked, bounded to
1 000 items of 40 000 characters and eight sources, and given five seconds to
answer.

A source with `changes(cursor)` is asked for what changed rather than for the
whole list: first with `null`, then with the cursor it last gave, answering
`{ changed, removed, cursor }` — the items that changed, the ids that went, and
an opaque string of at most 256 KB to pass next time. The cursor is the
source's, not a clock, so an item synced in from another device or dated in the
future is still reported. An answer that does not fit is logged, the cursor
forgotten, and the whole list read once instead. Only an item's title, updated
time and attached notes stay in memory; its text is held until it is embedded,
and a phone, which reads the desktop's file and embeds no source, never holds it.
An item whose embed fails stays pending and is tried at the next sync, since a
source with a cursor will not hand it over again.

Each item is `{ id, title, updatedAt, summary?, messages? | text?, notes? }`.
`notes`, optional, are vault paths attached to the item as context: Recommended
counts them as a link between the item and each note, and they are not
embedded. A hit names an item `<source>:<id>` and carries both halves.

`"unavailable"` means nothing changes until the person acts: the build failed,
automatic builds are paused, a phone waits for the desktop's index, or a
phone's model is paused after it ended Obsidian twice. A caller stops waiting
then, where `"loading"` says an answer is on its way.

`kinds` chooses which sources are asked, so a question for one kind is not
filled with another's and cut to nothing; asked for pictures alone or notes
alone, the vault is ranked deep enough for that kind to fill the limit.
`related({ path })` takes a picture's path, as a hit names it, and answers
from the description note it is indexed by.

A hit's `score` is its relevance, 0 to 1, read against the floor measured for
what was compared — note to note, note to item, a query to either — so kinds
rank alike in one list; its raw cosine is `similarity`. `limit` is clamped to
50, and a failure inside a question is answered with nothing rather than
thrown into the caller; a registration that cannot be taken throws.

The other direction is printing. Pythia publishes an API of its own
(`app.plugins.getPlugin("pythia").api`, version 1) that hands a print a copy of
a note with each linked conversation's summary as a footnote, and refreshes
those summaries when asked. `readPythiaPrintApi` in
`services/workspace-internals.ts` finds it; `services/pythia-print.ts` checks
every answer before the print uses it. See PRINTING.md, "Pythia's footnotes".

## Why the file pane has its own state file

Icons and the two marks are keyed by vault path, and they live in `explorer.json` beside
`data.json` rather than inside it. `data.json` is saved by writing the whole
settings object. A device takes over what another one saved when the file
arrives — all of it but when it last polled and which sources it allowed, with
the sync records merged note by note — so a change made on one is no longer
undone by the other's next automatic save; what is read once at load applies at
the next start. What is left is the time between one device's save and its
arrival at the other, in which a save there still writes the older copy,
mailbox and publishing state included. A separate file keeps icons and pins out
of that, and small independent entries make the cheap
fix possible: every entry carries a timestamp, every write re-reads the file and
merges per entry, and the pane polls the file's modification time so a write
delivered by iCloud or Obsidian Sync is picked up rather than clobbered.

Paths move, so the map follows renames (a renamed folder moves everything under
it) and keeps a tombstone for thirty days when a file disappears, because a move
made outside Obsidian arrives as a delete and a create. A rename leaves a
cleared stamp at the old path rather than a gap: the merge starts from the
file, which still holds that path, and without the stamp the old entry came
back with its icon at every save. The stamp wins the merge and is pruned after
the same thirty days.

A state file that does not parse — half-written by a sync client, or broken by
a hand edit — is kept as `explorer.json.broken` before the first write replaces
it. At launch there is nothing in memory to be the better copy, so replacing it
unseen was every icon and pin gone.

## The three rules worth knowing

**The manifest decides what may be deleted.** It records every file the bridge
wrote. A file it has never heard of is never touched, which is what makes
mirroring deletions safe on a host that has other things on it.

**The manifest is written last.** A crash before that leaves it describing the
previous state, so the next publish repeats work rather than losing a file.
Before the first write the previous manifest is saved once more with every new
path marked as in flight, without a hash: a commit that stops halfway has then
left only files the bridge is known to own, and the next publish rewrites them
instead of refusing them as someone else's.

**The host key is pinned.** A stateless container cannot trust on first use; it
would re-trust a new key after every restart.

## Reading the code

Start at `PUBLISHING.md` for why publishing is shaped this way, `bridge/README.md`
for the API and deployment, and `CONTRIBUTING.md` for how to run it.
