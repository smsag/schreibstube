# Changelog

All notable changes to this project will be documented in this file.

## Unreleased

## 1.95.0 - 2026-12-29

Slideshows waste less space and crop less. A stage is no longer as tall as its
tallest picture, a `feature` takes any number of pictures and shows the large
one whole, and a `strip` sets whole pictures in filled rows. Notes with a
slideshow change without an edit, on screen, on paper and on the published
site.

Mobile checklist: not run. Nothing in this release has been tried in Obsidian
or on a phone, only in a desktop browser at phone width. What to try first: a
`strip` and a long `filmstrip` in a note, stepping back from the first picture,
which should bring the last thumbnail into view; a `feature` of five or more,
swiped through; and a `compare` of two portraits.

The bridge moves from 3.6.0 to 3.7.0, which is the version to deploy with this
release; until then the plugin says the bridge is outdated. The protocol moves from 10 to 11: the plugin now tells the bridge how
large a `strip`'s pictures are, so the text below one does not jump while a
page loads. An older bridge ignores the sizes and publishes as before.

### Changed

- **A `feature` slideshow takes as many pictures as you give it.** It used the block's first three and silently left out the rest. Previous and next, the arrow keys, a swipe or a press on a detail now turn through the whole series in the same frame, so the block is no taller for ten pictures than for three, and the last detail says how many are waiting (`+7`). A note that already lists more than three shows them all now. On paper it is still the first three; "Alle Bilder untereinander" prints every one. The published site does the same with bridge 3.7.0, which renders every page afresh on the next publish.
- **The large picture of a `feature` slideshow is shown whole.** It was cropped to 3:2, which cut the edges and labels off diagrams. A picture of another shape now stands in the frame with space beside or above it, in the note, on paper and on the published site; the two details are still cropped to fill their tiles.
- **Slideshows waste less height.** The stage of a `slideshow` or `filmstrip` was as tall as its tallest picture, so one portrait left every wide picture in a half-empty frame. It is now no taller than 3:2, as on the published site, unless every picture is taller than that. A `compare` of two tall pictures gets a narrower frame instead of one that fills the screen, and a `masonry` keeps two columns on a phone, where it stacked every picture at full width.
- **A `strip` shows its pictures whole.** The tiles were cropped to 4:3, and five pictures left a hole in the second row. Pictures in a row now share a height and take the width their shape needs, every row is filled, and none holds a single picture. Only extreme shapes are still cropped a little. A `filmstrip`'s thumbnails keep their shape too. Both also apply on paper and, with bridge 3.7.0, on the published site.

### Security

- **A forged mail address no longer reaches another mailbox.** The bridge reads each recipient with nodemailer's address parser, which took `user@evil.com @company.com` for a mailbox at evil.com and joined `victim . attacker@corp.example` into the attacker's address, where other mail software reads both differently. Such an address now names no mailbox: a mail with only that recipient is refused, and one beside valid recipients is left out of the delivery. Attachments of one mail can also no longer carry into the next. Comes with bridge 3.6.1.
- **A hostile mail server or note can no longer stall the bridge.** The libraries that read the mail server's answers and turn notes into pages had patterns whose time grew steeply with crafted input, and a note could blow up into far more HTML than it held; both are now bounded. Comes with bridge 3.6.1.

### Fixed

- **A footnote with another footnote defined inside it keeps its own text.** On a published page the footnote's first paragraph was lost and the text after the inner definition ended up in the page body. Every page is rendered afresh on the next publish, so pages published before are corrected too. Comes with bridge 3.6.1.

## 1.94.0 - 2026-12-26

Three things are new to write and find. Words after `aufgaben:` in the
Explorer's search look in the open tasks alone and list the matching tasks
under each note. A calculation can build on the lines above it with `Summe =`
and `davor`. And two features that cost more than they gave are gone: the
start page for empty tabs and the heading stack. Most of the release is
fixes from two audits of the whole repository, among them tidying done tasks,
the file pane's icons and pins, review cards that stay on their word, settings
that stick across devices, and search by meaning on a phone.

Mobile checklist: not run. Nothing in this release has been tried on a phone.
What to try first: Search by meaning on a phone whose index arrives from the
desktop after the plugin started (step 9, and Recommended under a note should
fill without a restart); a shared link without a password, which should get a
three-word address and open; and sharing a note with a picture over 10 MB,
which should go out without that picture and name it.

The bridge moves from 3.5.3 to 3.6.0: a publish that was cut off halfway no
longer blocks the next one, a shared link without a password gets a longer
address, link codes stay out of the log, and a protected link's title and note
path are sealed on the web host. The protocol is unchanged, but update the
plugin before the bridge: 1.93.0 and older do not read the longer address.

### Security

- **The bridge no longer ships the libraries with known high-severity flaws.** DOMPurify, which cleans the diagrams the bridge draws, could let a template expression through; the HTML parser that turned a mail's HTML into text could be stalled or crashed by a deeply nested message; and a helper library had a code-injection flaw. The bridge now installs the fixed releases, and the mail parser no longer needs the vulnerable HTML parser at all. Comes with bridge 3.6.0.

### Added

- **`aufgaben:` searches the tasks themselves.** Words after `aufgaben:` in the Explorer's search are now looked for in the open tasks alone, not in the note's name or text, so `aufgaben: angebot` finds the notes where sending the offer is still to do. Up to three matching tasks stand under each note, or its first open ones when nothing follows the prefix, and pressing one opens the note at that task and marks it for a moment. The list keeps its order, the notes with the most open tasks first.
- **A calculation can use the lines above it.** `Summe =` adds up the results of the calculation lines above it in the same paragraph, and `davor` in a calculation stands for the result just above: `3000€ + 4500 =`, then `davor + 4.500 =` shows `12.000,00 €`. A blank line, a heading or a code block starts afresh, an earlier `Summe` ends the next one so subtotals are not counted twice, and a line whose result you already wrote in (`2 * 3 = 6`) counts with that number. `Gesamt`, `Total`, `Sum` and `prev` work too. Amounts in two currencies show no sum unless **Convert currencies** is on. A line starting with `+ ` stays a list item, as in Obsidian. The rule is shared with the quick-note app.

### Removed

- **The heading stack is gone.** The line of headings above a note in Live Preview, its setting and the three commands that moved by section (next, previous, parent) are removed. The outline and the note index show where you are in a long note; a `data.json` that still holds the switch has it taken out on the next start.

### Changed

- **The cheatsheet lists the search prefixes.** `docs/CHEATSHEET.md` now says what the Explorer's search box understands — `tag:`, `pfad:`, `name:`, `text:`, `sync:`, `aufgaben:`, `fällig:`, `markiert:` and their other names — so a language model asked how to find something in the vault answers with what works.
- **A review card stays on its word while you write.** After typing in front of a card, a word that occurs twice close by could be replaced at the wrong occurrence. Every edit you make in the note now moves the open cards with it — typing, pasting, undoing and the changes you accept — so a card keeps naming the exact words it was found on and is applied there. Only when the note changed where the editor did not see it, on another device or with the note closed, and a nearby copy of the word makes the place uncertain, does a card go stale instead of being applied on a guess.
- **Settings changed on one device stick on the others.** When another device saves its settings, this one takes them over instead of writing its own older values back at its next automatic save: changing the bridge address on the laptop while the phone was running was undone the next time the phone checked its sources. The time of the last check and the sources you allowed stay per device, a change you are making at that moment wins, and the language and whatever is set up at start apply the next time Obsidian starts.
- **Printing, property sets and glossary definitions agree where a note's properties end.** A properties block closed with `...` instead of `---`, or with spaces after a fence, was already read as properties by the outline and picture descriptions; printing, property sets and glossary definitions still took it for text. Every reader now shares the one rule.
- **A very large attachment stops a publish with a message.** A file over 100 MB was read whole into memory just to be fingerprinted, which on an iPhone ended with Obsidian being closed. The publish now stops before reading it and names the file. The bound protects the device; it is not the bridge's own limit.
- **A shared link without a password gets a longer address.** Its address is its only key, and two words with a number were about 113 million possibilities on a page nothing stops anyone from guessing at. New open links get three words and a number, `apple-cloud-tiger-42`, about 126 billion. Links you already sent keep working, and a link with a password keeps its two words. Comes with bridge 3.6.0; update the plugin first, since 1.93.0 and older do not read the longer address.
- **The web host no longer reads which note a protected link was made of.** The bridge kept the title and vault path of every shared note in a plain file on the host, although the page itself was encrypted. For a link with a password both are now sealed under a key only the bridge holds, and the bridge's log names a link by a fingerprint instead of its code — which, for a link without a password, was the key. After `PUBLISH_TOKEN` is replaced, older protected links are listed by their address alone. Comes with bridge 3.6.0.

### Fixed

- **Tidy done tasks no longer takes the rest of the note.** A code block left open inside a finished task counted as running to the end of the note, so deleting or archiving that task took the tasks, headings and paragraphs after it along. A block inside a task now ends where the task ends, and a fence line outside the task can no longer close it. Sending done tasks back moves such a task behind the open ones, as it does any other.
- **Tidy done tasks leaves every Archive section alone.** Only the first "Archive" heading was protected; a second one further down was read as ordinary text, so its tasks were moved into the first or deleted. Finished tasks are still filed into the first, and the others are never touched.
- **A damaged file-pane state is kept, not discarded.** When `explorer.json` cannot be read — after a half-finished sync, say — a copy is saved as `explorer.json.broken` before a new one is written, and renaming a file without an icon or pin no longer rewrites the file at all. One unreadable file and one rename could erase every icon and pin.
- **Renamed files no longer leave their icon behind.** After a rename or a move the old path stops carrying the icon and the pin, so a new note created under the old name starts clean. The old entry came back from the state file at every save.
- **A publish that stopped halfway no longer blocks the next one.** When a publish was cut off after writing some pages — a dropped connection, the time limit, a bridge restart — the next one refused those pages as "not written by the bridge" and ended in a path conflict. The bridge now notes the files it is about to create before writing them, so the next publish rewrites them, or removes the ones no note needs any more.
- **Publishing no longer fails when two attachments are the same picture.** Two images with identical content under different names, such as `Pasted image 1.png` and `Pasted image 2.png`, were both uploaded under one name, so the site never got the other and every publish ended in `assets_missing`. Both now go up under their own names, and so do two diagrams that draw the same picture.
- **Bullet lists of amounts add up.** A hyphen that starts a list item was read as a minus sign, so "- 300 €" and "- 20 €" came to −320 € in the status bar and in "Sum selection". A list marker is now ignored; "-20 €" with no space stays negative.
- **A phone finds notes by meaning once the desktop's first index arrives.** A phone opened before the desktop's index had synced remembered "no file" as "cannot tell", never read the index when it came, and answered nothing by meaning until Obsidian restarted.
- **A phone no longer writes the shared index on its own.** With no index from the desktop yet, an edit on the phone wrote an index of a note or two under the shared name, which a desktop could adopt in place of its own. A phone now writes its edits to the shared files only when it has read an index there — one it built itself, or one from before indexes were signed — and keeps them in memory while there is none it can read; it never needs Build now to keep its edits. A Build now that finishes inside its budget also keeps what the desktop wrote while it ran.
- **A new note is found by meaning even when the index is at its note limit.** The limit keeps the newest notes, but a note created once the index was full was refused until the next launch, although it was the newest of all. It is now embedded at once; the index may grow a tenth past the limit, and the next full pass trims it back.
- **Saying no to a source stops its embedding too.** A source refused while its first sync was embedding went on through every remaining item and wrote its file before it was removed. It now stops at the refusal, before the next item and before the write.
- **A damaged Worker script is replaced.** A script on disk that had been cut short was kept under its name, and every model load fell back to the slower path on the main thread.
- **A vault check no longer relists a note you just accepted.** Accepting a note's changes while a check of the whole vault was still running could be overwritten by that check's older result, and the note was listed as changed again.
- **Importing a mail no longer overwrites text selected while it downloaded.** The mail is inserted after the selection, so a paragraph marked while the attachments came in stays where it is.
- **The settings page stays where you are.** Changing a setting that redraws the page — a switch that shows or hides the options under it, say — scrolled Schreibstube's settings back to the top, and the setting just changed was out of sight.
- **A note that starts with a horizontal rule is proofread.** A first line of `---` with no closing `---` was taken for frontmatter and the whole note was skipped.
- **A settings file that cannot be read is left as it is.** When `data.json` did not parse at start — half-synced, most likely — Schreibstube started on the defaults and its next save wrote them over every setting, and the other device then took them over too. It now says so, saves nothing, and takes the file over as soon as it arrives whole. If it never does, repair or delete the file.
- **Deleting a selection under a filter takes only what is shown.** A filter lists the best 200 matches, but a file selected earlier stayed selected when it matched further down, and "delete" took it along unseen. Under a filter only the rows that are drawn stay selected.
- **Links open beside the note again.** With the link mode set to open to the left or right, a click on a link opened nothing at all.
- **A source you removed stays removed.** A note deleted, renamed or unbound at the moment the settings were being written kept its sync record, which the next save read back from the file.
- **A reading note that fell far behind catches up.** After more than 2,000 changes in Instapaper a check read the same 2,000 again every time and never reached the rest. Each check now reads on from where the last one stopped.
- **Clearing the note limit keeps the limit.** An emptied "max notes" field was saved as the minimum of 100, and the next full pass cut the index for finding by meaning down to 100 notes.
- **`constructor` is an ordinary word.** `:constructor:` in a note drew program text as an icon, `constructor: x` in the file filter was read as a search scope that found nothing, and a `> [!constructor]` callout stopped the print.
- **A line break at the end of a task no longer stops the print.** `- [ ] call him<br>` ended the whole document with "unclosed delimiter"; so did a `<br>` closing bold text, a table cell or a footnote.
- **Three slashes in a row are printed.** In `file:///…` the rest of the line vanished from the printout, and inside a task or bold text the print failed.
- **A comment marker inside inline code no longer cuts the printout short.** A sentence that showed `%%` or `<!--` as code was printed up to that point, and the rest of the note was taken for a comment.
- **A `[TODO …]` list item no longer turns the paragraph above into a heading.** With the marker removed for print a lone `-` was left, which Markdown reads as the underline of a heading.
- **A second paragraph in a list item is printed as one.** It ran on into the first.
- **Stray asterisks no longer freeze the print dialog.** Every `*` or `_` without a partner made the converter read to the end of the paragraph again — seconds for a long one — and footnotes that cite each other could double the document until memory ran out.
- **Printing gives its memory back.** Every compile, one for each change in the print dialog, left its compiler and fonts behind in the background worker; a long session could end with Obsidian being closed on a phone.
- **One large picture no longer stops a share.** A note with a picture over 10 MB could not be shared at all. The picture is now left out and named, like one past the 20 MB a share carries in total.
- **"Create link" after "Update" keeps the note protected.** Pressing Update on a protected link emptied the password field to ask for the old password; "Create link" pressed next then made a link without one. The field now holds a newly drawn password.

### Removed

- **The start page for empty tabs.** The **Start page** setting, the **Open start page** command and the `schreibstube-home` block are gone. An empty tab shows Obsidian's own four buttons again, and the note you had named stays in the vault as an ordinary note, to open or bookmark like any other. A `schreibstube-home` block left in it now shows as plain code; delete it, and keep the bases embedded around it. The website start page of a published site (`schreibstubeHome`) is something else and is unchanged.

## 1.93.0 - 2026-11-13

Two things are easier to find again. `markiert:` in the Explorer's search
box lists the notes that hold highlights and looks for words in the
highlighted text alone, so what was marked as worth keeping can be found
without every note that merely mentions it. And a picture among the
suggestions after `[[` or `![[` shows itself as a thumbnail beside its
name, so `IMG_2041.jpeg` is picked by looking and not by guessing.

Mobile checklist: not run. The thumbnails were tried in Obsidian 1.15.1 on
the desktop, in a scratch vault: picture rows show theirs after `[[` and
`![[`, the rows keep their height, a file that is no picture despite its
name leaves no broken frame, the arrow keys and Enter still choose a row,
and switching the plugin off leaves Obsidian's list as it was. They have
not been seen on a phone, where the square is larger and the 16 MB bound
is what protects memory. `markiert:` is covered by the suite and has not
been tried in a running Obsidian, on the desktop or on a phone. What to
try first: on a phone, type `![[` in a vault with photos and scroll the
list; then `markiert:` alone in a vault with highlights, a press on a
highlight in Live Preview (it should mark the passage for a moment) and in
Reading view (the note should open at its line).

The bridge is unchanged, and so is the protocol.

### Added

- **`markiert:` searches your highlights.** Type `markiert:` (or `highlight:`) into the Explorer's search box and it lists every note with `==highlights==`; words after it are looked for in the highlighted text alone, so `markiert: Kaution` finds the notes where a mention of the deposit was marked, not every note that mentions one. Each note in the list shows up to three of its highlights — the ones that answered, or its first ones — and says how many more it has. A press on a highlight opens the note there and marks it for a moment, as **Show passage** does, without moving the cursor; in Reading view the note opens at its line. A second prefix narrows the list, as after `sync:`: `markiert: pfad:Kunden`. Highlights in code, comments and properties do not count, the same rule as the **Callouts & Markierungen** layout. The highlights are read in the same pass as the notes' text, so this costs no second read of the vault; a note keeps at most 200 highlights, each searched up to 500 characters.

- **Pictures show themselves in the link suggestions.** Type `[[` or `![[` and the list Obsidian offers names files; the name of a picture says almost nothing, `IMG_2041.jpeg` beside `IMG_2042.jpeg`. A row that stands for a picture now carries a small thumbnail at its right edge, so the right one is picked by looking. A photo fills the square, a drawing (SVG) is shown whole, and the rows are a little larger on a phone. Notes and other files look as before. A picture over 16 MB gets no thumbnail, so a list of posters does not cost a phone its memory. The list is Obsidian's own and is reached by a route it does not document: after an Obsidian update that changes it, the thumbnails are gone and the list works as it always did.

## 1.92.0 - 2026-11-10

Setting up a site to publish to now says what each site is and whether it
will work. Every site is a card of its own that opens on what to check: a
missing folder or target, a folder not in the vault, a target the bridge
would refuse, or two sites publishing over each other. **Copy starter set**
copies everything a new bridge needs, the token included. The copied
configuration finally works for more than one site, and a bridge that cannot
start says why in one line.

Mobile checklist: not run. The cards, both copies and the bridge's startup
line are covered by the suite, and the bridge's whole publish path (SFTP
upload, index, revoke) passes against its test server. Neither the cards
nor the starter set has been tried in a running Obsidian, on the desktop or
on a phone. What to try first: with two sites, one half-filled, check that
the cards fold and that the warning colour reads in both themes. Then press
**Copy starter set** on a phone and paste it somewhere. On a second device
whose synced settings name a token it does not hold, the starter set makes
a new token, which will not match a bridge already running; the notice says
"new publish token".

The bridge moves from 3.5.2 to 3.5.3 for its one-line startup error. The
protocol is unchanged.

### Changed

- **Setting up a site to publish to says what it is and whether it will work.** Under Settings → Publishing each site is now a card of its own, folded under its name, its folder → target and a word on whether it is ready, so two sites no longer run together into one list of equal rows. Name, folder and target are labelled fields, each saying what it is for. The card opens by itself and says what to check when the site has no folder or target yet — such a site used to vanish without a word the next time Obsidian started, and now the card says so while there is still time — when its folder is not in the vault, when the target is a name the bridge would refuse, when another site publishes to the same target (each publication would take the other's pages down) or when one site's folder lies inside another's, whose site then publishes those notes too. **Load targets**, beside the publish token, asks the bridge which targets it has and turns every target field into a list, before the first site rather than after its connection test. "Accounts" are called sites throughout, in the settings and in the notices.

- **A starter set for a new bridge, one press away.** **Copy starter set**, under the sites in Settings → Publishing, copies everything a new bridge needs to publish: port 8080, trust in a hosting platform's proxy such as Sliplane's, the publish token and a block for every site. The token is the one this device already holds, or a new one, saved to Obsidian's secret storage as it is copied, so plugin and bridge hold the same token without a second step; a stored token is never replaced. What is left to fill in is the hosting: host, user, password or key, fingerprint, web root, state directory and address. **Copy sites only** keeps the site blocks alone, for a bridge already running.

### Fixed

- **The bridge configuration works for more than one site.** **Copy configuration** wrote a block per account, each with its own `PUBLISH_TARGETS` line, so pasting two left the bridge with only the second site. It now sits once under the sites and writes one block for all of them, with every target in a single `PUBLISH_TARGETS` list.
- **A bridge that cannot start says why in one line.** A configuration error — a variable missing, a fingerprint pasted whole, a state directory inside the web root — used to end the bridge with a stack trace before it opened its port, so a hosting platform reported only a failing health check and the sentence naming the variable was buried in file paths. The bridge now prints one line, `error configuration: …`, naming the variable and what to set it to, and exits. The copied bridge configuration says which of its empty values must be filled in: leaving `STATE_ROOT` empty puts the state inside the web root, which the bridge refuses.

## 1.91.0 - 2026-11-09

An empty tab opens a start page of your own: a note, base or canvas named in
the settings, with a `schreibstube-home` block for the actions, bookmarks,
updated notes and due notes a base cannot list. Under each note, the files
opened last now sit above Recommended, three of them until more are asked
for, so going back to the draft or the source is one press. And a card that
fits its picture whole fills the band around it in the picture's own colour.

Mobile checklist: not run. The recently opened list was tried in a second
Obsidian on the desktop, in editing and Reading view; the start page and the
card bands have not been tried in a running Obsidian at all. What to try
first: on the phone, set a start page, press **Create**, then open a new tab
and close the last one; press a row of each section and the **New base**
button, whose command id is not confirmed on a live Obsidian (if it is
wrong, the button is not drawn). Then open a note with Recommended under it
and tap an entry of "Zuletzt geöffnet". And a base's cards view with "Image
fit" set to contain, with diagrams on white: the bands should turn white.

The bridge moves from 3.5.1 to 3.5.2 for updated dependencies — imapflow,
mailparser and nodemailer. Nothing it does changes, and the protocol is
unchanged. Search by meaning runs on transformers.js 4.3.2, whose vectors
match 4.3.1's exactly, so no index is rebuilt.

### Added

- **A start page of your own instead of the empty tab.** Name a note, base or canvas under Settings → Start page, and every empty tab opens it: at launch with nothing open, after the last tab closes, and for a new tab. A note opens in Reading view, so a tap opens what it lists rather than bringing up the keyboard. The setting syncs, so every device starts on the same page; **Create** writes a starter note when the file is not there yet, and **Open start page** goes back to it from anywhere.
- **A `schreibstube-home` block for what a base cannot list.** One section per line, in the order drawn: `actions` (the empty tab's New note, Go to file, New base and New canvas), `bookmarks` (the bookmarks file), `updated` (notes a source changed, as in the pane) and `due` (notes with a due day, earliest first). A number after a section caps its rows, an empty block shows all four, and a line the block does not understand is named under it. Embed your bases above or below it; they keep doing what they do.
- **The files you opened last, above Recommended under each note.** With Recommended set to show under the note, a "Recently opened" section now sits above it: the files opened before this one on this device, newest first, three of them until **Show more** brings out the rest. A press switches back; Cmd/Ctrl or a middle click opens a new tab, and a right click brings the file's menu. The list is Obsidian's own, so nothing new is stored; a file since deleted or moved to the trash is left out, and the section is not drawn when there is nothing to go back to.

### Changed

- **Cards that fit their pictures whole fill the space around them in the picture's own colour.** A base's cards or kanban view with "Image fit" set to contain left a grey band above, below or beside every picture that did not match the card's shape, so a diagram on white paper sat in a grey frame it does not have. The band now takes the colour most of the picture's edge shares — white for a page, the paper's tone for a scan. A picture with a clear edge keeps the theme's colour, and so does a card whose image property is a colour of its own.

## 1.90.0 - 2026-11-02

An Excalidraw drawing can follow a source, as a note can follow a Markdown
file: a board that a script builds and commits to a repository is bound to
that file, and each check that finds it changed replaces the drawing, with
its pictures as files beside it. A print leaves working notes out, and
**New note** opens with nothing in the note but the text.

Mobile checklist: not run. A drawing is tried in a second Obsidian on the
desktop with the Excalidraw plugin and a board of 123 screenshots, open and
closed, with unsaved edits in its tab, and after the plugin's own save; not
on a phone, where drawings are never fetched or written. What to try first:
open a mirrored drawing on the phone after the desktop updated it, and check
that its pictures show; then **Update note** on it, which should say that
drawings are updated on the desktop. And open **New note** on an iPad: the
sidebars should keep their tab icons, and the note should start right below
the tab strip.

The bridge moves from 3.5.0 to 3.5.1 for updated dependencies — imapflow,
KaTeX, mailparser and nodemailer — and a newer Node image. Nothing it does
changes, and the protocol is unchanged.

### Added

- **An Excalidraw drawing can follow a source.** Bind a `Name.excalidraw.md` to an `.excalidraw` file with **Bind to a source** in the explorer, and each check that finds the file changed replaces the drawing. A drawing is not reviewed: there are no cards, it is taken whole. Its pictures are written as files into a folder beside it rather than kept inside it, so a board of a hundred screenshots, 7 MB as JSON, becomes a note of a few hundred kilobytes, and only the pictures that changed are written again. Pictures the board no longer shows go to the trash, and only those: the mirror gives up only what it wrote itself, never a picture someone else put into the folder or pasted into the drawing before binding it, and a file of someone else's in the way of a picture stops the update with its name. Moved or renamed, the drawing takes its pictures along on its next update. A drawing open in a tab is closed for each write and opened again after it, since the Excalidraw plugin would otherwise merge the old board into the new one. **Update note** on a drawing fetches it whole and writes it again, which mends one damaged here. Nothing about a drawing's checks is kept in the plugin's data: the drawing's own properties say which version of its source it holds (`schreibstubeSourceHash`, `schreibstubeSourceEtag`, `updatedAt`), and they change only when the source did; unbinding removes them. A drawing note bound to a Markdown file keeps mirroring it as a document. Drawings are updated on the desktop; a phone gets them through the vault's sync, and checking one there says so. Private GitHub repositories work with the same token as notes, and the search index reads a drawing's texts, not its list of pictures.

### Changed

- **Print note leaves working notes out of the PDF.** A `> [!todo]` callout, and a `[TODO …]`, `[TBD …]`, `[FIXME …]` or `[PRÜFEN …]` in the text, also when it stands alone in backticks, are left out, so a reader never gets a question meant for the writer. A comment was always the way to keep a note to oneself; this catches the ones written otherwise. The print report says how many were left out, so an open point is still noticed before the PDF goes out. A `[!todo]` callout used to print as a note.
- **New note opens with nothing in the note but the text.** The inline title, properties a template put in, backlinks, the heading path, line numbers and the scroll bar are gone the first time the note opens, as the tab bar and the header already were; the cursor sits on an empty page instead of under "Untitled". Nothing about this is a setting: the shortcut is the choice, and the typewriter flag on the link stays as it was. Renaming the note or adding a property still works from a command, and shows the title or the properties while they are edited.

### Fixed

- **New note on an iPad keeps the sidebars' tab icons.** The rule that empties the new note's tab strip also emptied the sidebars' strips, taking away the icons that switch their panes; it now reaches the note's own strip only. The note no longer starts a status bar's height lower than it needs to, since the room kept clear of the clock is for a phone only.

## 1.89.0 - 2026-10-26

A table with a column of amounts can be charted. Select it and pick **Chart
this table**: a dialog draws the one or two charts that suit it — bars over
time for a column of dates, a pie or bars for a column to group by, a treemap
for two — and **Insert** puts the chosen one above the table as a Mermaid
block. A chart shows the sign most rows have, spending drawn as positive, and
its title counts the rows it leaves out: a refund among the expenses, an
amount that is not a plain figure, a row without a date. After a change to
the table, chart it again; the chart made before is replaced, and a table
that changed while the dialog was open gets no chart, but a notice.

**New note** opens with nothing around the note, and the link that runs it
from outside Obsidian can start it in typewriter mode, the line being written
held in the middle of the screen.

A website can have a front page. One note in the publish folder says which
kind of site it is — `schreibstubeHome: list` for a blog with an introduction
above the list, `schreibstubeHome: marketing` for a page of a product or a
person that stands alone — and another, `schreibstubeFooter: true`, is drawn
at the foot of every page. Each account names the language of its pages, a
note may say its own, and a video plays by itself when its embed says `loop`
or `autoplay`.

Mobile checklist: not run. What to try first: publish a folder with a
`schreibstubeHome: marketing` note and a footer note from a phone, and open
the start page, a note and a tag page; the footer should be under each, with
working links. Then type `Deutsch` into **Sprache der Seiten** and leave the
field; it should be refused with a notice. And type a phrase into the
Explorer search on a phone with the desktop's index synced: rows found by
meaning should appear under the word matches within a second. And select a
table of amounts on a phone and pick **Chart this table** from the editor's
menu: the dialog should draw its charts, and **Insert** should put one above
the table. And run the typewriter link from a phone's Shortcuts action: the
note should open without its header and the navigation bar, the toolbar above
the keyboard still there, the first line below the clock rather than under it,
and each new line should stay at the middle as you type.

The bridge moves from 3.4.0 to 3.5.0 and the protocol from 9 to 10. A site
that uses a start page, a footer or a language is not published through an
older bridge; the notice says to redeploy it. The render version moves to
10, so every page is drawn again on the next publish.

### Added

- **A start page.** A note with `schreibstubeHome: marketing` is the site's start page, alone; with `schreibstubeHome: list` its text comes first and every other note follows, newest first. It is served at the site's root under its own title and description, without a date, and every link to it leads there. A note that had its own page before loses it at the next publish, and taking the property away gives it back. The start page takes no address of its own, so another note may have its slug.
- **A footer on every page.** A note with `schreibstubeFooter: true` is drawn beneath the start page, every note and every tag page, with links that work from each. It has no page of its own and is in no list, a link to it is plain text, and its footnotes and headings keep their own anchors, so they never lead into the page above. It gets no AI description, and the address it had as a page is removed from it at the next publish.
- **The language of the pages.** **Sprache der Seiten** in each account takes a language tag such as `en` or `en-GB`; empty is German, as before. A note says otherwise with `schreibstubePageLanguage`, which the frontmatter fields can map to `lang` where notes already say it. The page's language goes into its `<html lang>`, and the words the site writes itself — the tag links' label, the empty list, a slideshow's labels and controls, a note index's summary — and the dates follow it: German and `12.09.2026` on a German page, English and `2026-09-12` on any other. The field is saved when you leave it; a word that is no language tag is refused with a notice.
- **Videos that play by themselves.** `![[clip.mp4|loop]]` plays a video silently over and over, `![[clip.mp4|autoplay]]` once, `![[clip.mp4|muted]]` silently on a click; the words combine with `|`, a size may follow, and `![loop](clip.mp4)` works too. Only these words count, and only alone: a caption that happens to hold one of them stays a caption. The controls always stay.
- **New note in typewriter mode, and with nothing around it.** **New note** now opens its note with nothing on screen but the note: a pop-out loses its tab bar and the note's header, a phone the header and the navigation bar, while the toolbar above the keyboard stays. The link from outside Obsidian takes `&typewriter=1`, which keeps the line you write in the middle of the screen as the text moves past it; a click or a drag leaves the text where it is until the next key. **Settings → Schreibstube → Focus mode** has a **Copy typewriter link** button beside **Copy link**. As with the line width, all of it is for the first opening only, and ends once the note's view shows another note or another tab in its window is chosen. The flag is the one thing the link reads besides the vault, and it changes only how the note is shown.
- **Two property sets for a website.** **Website start page** adds what a front page needs, marked as a marketing start page; **Website footer** adds the footer's two keys.

### Fixed

- **Typing into the Explorer search finds by meaning again.** The search by meaning and the other plugins' items waited a moment longer than the words did, and the words' turn cancelled them, so nothing typed was ever asked by meaning — only a search typed before the index was ready, and asked again once it was. Enter and the arrow into the list no longer cancel them either.
- **Recommended catches up with a link written just after the note opened.** A change within fifteen seconds of the last answer was not asked about, and with nothing else changing the list stayed without the new link; it is now asked about once the fifteen seconds are up.
- **Recommended ranks a linked note above notes that only share a tag or a folder.** A rare tag could outweigh a link written by hand, and a small folder outweighed most shared links. Shared tags now add less than a link, and the folder only orders notes that are otherwise alike, as the README always said.
- **An item that cannot be opened is no longer drawn as a link.** A source that gives neither a way to open its items nor a link to them shows them as text in Recommended and the Explorer, rather than as rows a press did nothing on.
- **A note renamed to another kind of file leaves search by meaning.** Renaming `Notiz.md` to `Notiz.txt` kept the note in search, in Recommended and in the Nimbus list until something else in the vault changed.
- **A source's items for a one-word search are held to the same cut as the notes.** They came back at the bare floor, which let in items barely related to the word; and a short word typed into the Explorer no longer matches every item title with those letters inside it.
- **Refusing a source takes all of it back.** A listing still on its way when the source was refused put its titles back into memory; it is now dropped. Refusing or forgetting a source no longer deletes the index of another source whose name begins with the same word, such as `reader` and `reader-sync`. An item whose embed failed is tried again at the next sync, up to three times, instead of being left out for the rest of the session.
- **Other plugins asking for one kind get that kind.** A search or related call for conversations alone could come back empty when another source's items filled the list first, and one for pictures alone kept only the few among the best notes. `status()` says `unavailable` on a phone whose model is paused, where it said `ready` and every search answered nothing; and `related()` finds what is like a picture, asked by the picture's own path.
- **The Nimbus list is made from the project's notes, by one desktop.** Notes that carry a project's tag beyond the first few dozen were taken for candidates and used up the reads, so a busy project's list came out nearly empty. A source's sync no longer rebuilds the list, and with the vault open on two desktops only one of them writes it — or deletes it when switched off — named in `nimbus-related.writer.json`. A note edited while the list was being made can no longer have one passage's score written beside another's text.

- **A mail can no longer stall the bridge.** A body full of unclosed `<` took seconds to turn into text, for each of up to fifty messages a search reads; it is now read in one pass. `&amp;lt;` stays `&lt;` instead of becoming `<`, mail diagnostics check IMAP and SMTP at once so two silent servers no longer time the whole check out, search words are bounded, and an attachment is never downloaded past its limit, whatever size the server claims.
- **Publishing leaves nothing behind on the host.** An upload that failed part way left a temporary file in the web root; it is removed. A failed SSH login no longer keeps its connection open, files read from the host are bounded, a revoked shared link cannot come back from a stale list, and a refusal for missing pictures names twenty and counts the rest.
- **The bridge refuses an unsafe setup at start.** `PUBLISH_<TARGET>_ALLOWED_EXT` may name only the picture and video types whose bytes the bridge checks, so a token can no longer write `.php` or `.html` into a site; and `HOST_FINGERPRINT` must be the `SHA256:…` field, where a whole `ssh-keygen` line failed every connect as a key mismatch.
- **Code blocks are read as code everywhere.** A line such as ```` ```js ```` inside a block ended it, and a line like ```` ```a``` text ```` opened one that swallowed the rest of the note — in mail, totals, the index block, the outline, cleared tasks, focus, printing and publishing alike. Templater tags inside a block are now flagged too, since Templater runs them anyway.
- **Frontmatter is read alike everywhere.** A block closed with `...` or with a space after `---` was missed by the outline, glossaries and picture descriptions; re-describing a picture no longer drops properties of yours, and a glossary marked `True` counts.
- **Nothing private is sent to the AI by mistake.** `%%comments%%` were sent with a note for its page description and with a paragraph for proof-reading; they are left out.
- **Notes with Windows line endings keep them.** Clearing finished tasks, syncing a document and checking a reading history rewrote such notes with mixed line endings, a sync on every check.
- **Dates and numbers come out right.** A published note's date was a day early west of UTC, and an invalid one came out as `NaN-NaN-NaN`; a `#` comment in a code block is no longer taken as a page's title; and Pashto totals are read with the right decimal mark.
- **An answer from the AI is read whole.** An answer that opened with a reasoning block came back empty, and a provider's error reached the notice at any length, or as `[object Object]`.
- **The editor stays responsive.** Sentence focus no longer switches itself off on a line with inline maths or a long link, and no longer re-reads the note on every transaction; a glossary underline follows the text while a rescan waits; the index and task-ribbon blocks never draw an older read; a calculation's tooltip follows the interface language; and the Explorer no longer freezes for seconds when a large folder moves outside Obsidian, nor does undoing a delete in a large trash.
- **Links open where they should, and only safe ones.** With links set to open in a side pane, Ctrl- or middle-clicks, links to a heading in the same note and links to notes not yet written behave as in Obsidian again. An icon link whose address is `javascript:` or similar is not opened.
- **Renames are followed.** Renaming or moving the note under review, or its folder, no longer stops the review and throws away its queue; a folder grid follows its folder's new name and reopens there after a restart.
- **Views keep your place.** The tag list no longer jumps to the top on every autosave, sorting a CSV column from the keyboard keeps the focus, a glossary chip says whether it is on to a screen reader, and Enter no longer submits a rename or a mail search while an input method is still composing.
- **Settings act on what they show.** After correcting a publish target's name, Test connection and Copy setup used the old one; and closing the settings or a pop-out window no longer keeps it in memory until Obsidian quits.
- **Counts read right in both languages.** "1 suggestions", "1 amounts", "(1 entries)" and "section(s)" are proper singulars and plurals now, in English and German.

- **Mail times are your local time.** The mail search and a merged reply's heading showed when a message was sent in UTC without saying so, two hours off in a German summer; they now show the time on your clock.
- **A damaged record on the host stops a publish instead of being forgotten.** When the bridge's `manifest.json` or `shares.json` did not read, the bridge started over as if it had published nothing, and the pages and links it had written stayed on the host for good. It now refuses with `state_unreadable`, naming the file and what is wrong, and changes nothing.

## 1.88.2 - 2026-10-21

An icon that is a link's words follows its link in Live Preview. Clicking
`[:timeline:](https://…)` or `[[Note|:timeline:]]` opened the link's source
for editing; it now opens the page in the browser or the note, in a new tab
with Cmd/Ctrl or the middle button.

Mobile checklist: not run. What to try first: tap an icon that is a link's
words in Live Preview; the page or note should open, and the line should not
show its source.

The bridge stays at 3.4.0 and the protocol at 9.

### Fixed

- **An icon that is a link's words follows the link in Live Preview.** `[:timeline:](https://…)`, `[:timeline:](Note.md)` and `[[Note|:timeline:]]` drew the icon, but a click on it opened the link's source for editing instead of the page or note it names. A click now follows the link, a click with Cmd/Ctrl or the middle button opens a note in a new tab, and the pointer shows the hand a link does. To edit the link, put the cursor next to the icon or move onto it with the arrow keys.

## 1.88.1 - 2026-10-21

`:folder:` draws its icon in Live Preview again in a note with `---` rules
between its sections, where a fold or a scroll had left the icons below a
rule as text while Reading view drew them. And a reading note holds no
comments any more: its last check is the `schreibstubeReadingCheckedAt`
property, and its list is just its lines, without markers around it or an
id after each entry. A note checked with 1.88.0 is tidied on its next check.

Mobile checklist: not run. What to try first: open a note with `---` rules
and icons below them in Live Preview, fold a section above, and scroll; the
icons should stay drawn. Then run **Update reading history** on a note
checked with 1.88.0: its `%%` markers and ids should be gone, and the
property should hold the time of the check.

The bridge stays at 3.4.0 and the protocol at 9.

### Changed

- **The settings tab has one left edge.** Block headings (Schreibhilfen, KI-Modell …) and feature headings (Überschriften-Stapel, Fokus-Modus …) now start where the navigation, the "Befehle:" lines and the cards start, instead of a card's padding (16px) further in. The names inside the cards stay where they were. A feature's intro text runs the full width of the tab, like the cards, instead of stopping at 42 characters' width.
- **A reading note says in its properties when it was last checked, and holds no comments.** The time of the last check is now the note's `schreibstubeReadingCheckedAt` property, where Obsidian's Properties show it and a Base can sort by it. The list has no `%%` markers around it and no hidden Instapaper id after each entry: it is just its lines, `- [Title](link) · date · highlights`, and new ones go above the first, so you can move the list anywhere in the note. An article is recognized by its link, so one saved twice under two different addresses is listed twice. The highlight counts of the ten newest articles are still read on every check. A note checked with 1.88.0 loses its markers and ids on its next check, without listing anything again.

### Fixed

- **`:folder:` draws its icon in Live Preview again in a note with `---` rules.** The editor read the part of the note on screen without the lines above it, so a part that began with a `---` rule was taken for the start of the note's properties, and every icon below it up to the next rule stayed text. Folding a section, or scrolling so that a rule was the first line drawn, was enough; Reading view was not affected. The editor now reads the note from its top, as Reading view and the calculations do, and a code fence that opens above the screen is understood as well.

## 1.88.0 - 2026-10-21

A note can keep your Instapaper reading history. Give it
`schreibstubeReadingFrom: instapaper:archive`, turn on **Reading history** and
choose your Instapaper access token, and every article you archive is listed in
it, newest first, with its link, the day it arrived and how many passages you
highlighted; with **Summarize highlights** on, a summary of up to 280
characters in the article's own language stands under each one. And a CSV
file's tab now sorts, searches, hides columns and adds up.

Mobile checklist: not run. What to try first: on a phone, turn on Reading
history, choose the token, give a note the key and run **Update reading
history**; it should list your newest 100 archived articles, newest on top.
Then highlight a passage in a recently archived article and run it again: the
entry's count should go up. Open a CSV file and sort a column of amounts.

The bridge stays at 3.4.0 and the protocol at 9. Its lockfile moved
markdown-it, DOMPurify and ip-address past new advisories, so redeploy the
bridge to pick them up.

### Added

- **A CSV file's tab sorts, searches, hides columns and adds up.** Press a column's header to sort by it, again to sort the other way, and a third time for the file's own order; numbers sort by value, `1.234,50 €` included, text the way your language sorts it, with `Haus 2` before `Haus 10`, and empty cells stay at the bottom either way. The box above the table keeps only the rows holding what you type, **Choose columns** in the tab's header leaves columns out, and **Show totals** closes the table with a total under every column of numbers, read as a note's `=sum` reads amounts. The tab keeps all of this across a restart. **Copy as Markdown table** in the tab now copies what is shown: the rows found, in their order, without the hidden columns, and with a `**=sum**` row when totals are on, so the pasted table keeps adding up. The Explorer's **Copy as Markdown table** still copies the whole file.

- **A note can keep your Instapaper reading history.** Give a note `schreibstubeReadingFrom: instapaper:archive` and every article you archive in Instapaper is listed in it, newest first: its title as a link, the day it arrived and how many passages you highlighted. The first check lists your last 100 archived articles; after that the note is checked every six hours, or as often as its `schreibstubeSyncEvery` says, and **Update reading history** checks it now. A count goes up when you highlight more later — the ten newest entries are looked at again on every check — and anything you write in the list yourself is left alone. Turn it on under **Reading history** in the settings and choose your Instapaper access token there; it is kept in Obsidian's secret storage and sent to Instapaper only. **Summarize highlights**, off until you turn it on, writes a summary of at most 280 characters, in the article's own language, under each article with highlights, using the AI model you chose; that sends the highlights to its provider. `instapaper:liked` follows your liked articles instead.

## 1.87.0 - 2026-10-20

The text you marked twice in a PDF becomes a note. With a PDF open,
**Create note from the PDF's highlights** collects what is both highlighted
in yellow and underlined — as Preview, the iOS Documents app and Acrobat
store it — into one running text, with `[…]` between passages, and writes it
into a note made from your own template, where `{{schreibstube-highlights}}`
and `{{schreibstube-pdf}}` say where the text and the PDF go. And `:folder:`
now shows as the icon in the words of a link and in the index block, in
Reading view and on the website, where it stayed a bare shortcode before.

Mobile checklist: not run. What to try first: on a phone, open a PDF marked
in the iOS Documents app and run the command; the note should open with the
passages, and a template with Templater code should be filled. Then open a
note whose heading carries an icon as a link, `## Titel [:folder:](…)`, in
Reading view and in its index block.

The bridge moves from 3.3.0 to 3.4.0 for the icons in links and in the
index; the protocol stays at 9. Its render version moves to 8, so every
page is drawn again on the next publish.

### Added

- **The highlights of a PDF become a note.** With a PDF open, **Create note from the PDF's highlights** collects the text that is both highlighted in yellow and underlined — as Preview, the iOS Documents app and Acrobat store the marks in the file — into one running text, with `[…]` between passages, and writes it into a new note in the folder Obsidian puts new notes in. Text with only one of the two marks is left out, and a word marked only in part is taken whole when most of it was marked. The note is made from a template set in the settings under Writing helpers → Highlights from a PDF: `{{title}}`, `{{date}}` and `{{time}}` are filled as Obsidian's templates fill them, in the formats set there, Templater makes the note when the template has its code, and `{{schreibstube-highlights}}` and `{{schreibstube-pdf}}` mark where the text and the embedded PDF go. Text from the PDF and its file name are escaped, so nothing in them can run as Templater code or hide the rest of the note. Highlights made in Obsidian are not stored in the PDF and are not read.

### Fixed

- **Icons show in links and in the index.** `:folder:` in the words of a link — `[:folder: Ablage](…)`, or a wikilink's alias `[[Ablage|:folder: Ablage]]` — is now drawn as the icon in Reading view and on the website, as it already was in the editor, so a heading that carries its icon as a link no longer shows the bare shortcode. The index block draws a heading's icon too, in the note and on the site, where it showed `:folder:` as text before. A link that shows its own address, a bare URL or a mail address, keeps it as written.

## 1.86.0 - 2026-10-19

A note can now leave the vault as a link. **Share note as a link** puts it
at a two-word address under a publishing site, for a day, a week, a month,
three months or until taken down, and asks every search engine, crawler and
AI not to keep or learn from it. With a password, which is filled in for
you, the page is encrypted and opened in the reader's browser, so neither
the web host nor the bridge ever holds the note in the clear. **Update**
puts the note as it is now behind the same address, and **Manage shared
links** takes any of them down. And CSV and TSV files are no longer
invisible: Obsidian had no view for them, so they now open as a table in a
tab, and its own file list shows them.

Mobile checklist: not run. What to try first: on a phone, share a note with
a password and open the link in the phone's browser; the password field
should stay above the keyboard and the note should read as it does in the
vault. Then open a `.csv` file from the Explorer; the table should scroll
sideways inside the tab while the header row stays put.

The bridge moves from 3.1.1 to 3.3.0, and the protocol from 8 to 9, which
shared links need. An older bridge still publishes, but the plugin says
once that it should be redeployed. The bridge also takes the updates in its
runtime group and a newer Node base image.

### Added

- **A note can be shared as a link.** **Share note as a link** writes the open note to a short address under a publishing account's site, two English words such as `…/s/apple-cloud/` (with a number, `apple-cloud-42`, when it has no password), for someone outside the vault: listed nowhere, and asked of search engines, crawlers and AI in every form they read — page head, headers, `robots.txt`, the EU's text and data mining reservation — not to be indexed, kept or learned from; open for a day, a week, a month, three months or until taken down. A password is filled in for you; the page is encrypted with it and opened with it in the reader's browser, so the web host never holds the note in the clear and the bridge never stores the password. The link shows the note as it was when shared, and **Update** puts the note as it is now behind the same address, keeping its time and asking for the password sent with it. Pictures travel inside the page; links to other notes become text, videos are left out and named, and diagrams show as their source. The page allows no inline script, so raw HTML in a note runs nothing. A note may no longer take the address `s`, which the links live under. **Manage shared links** lists a site's open links to copy or take down. A shared note carries a mark in the file pane until its last link closes, from the list as this device last heard it. Needs bridge 3.3.0 (protocol 9).
- **CSV and TSV files open as tables.** Obsidian had no view for them, so its file list hid them and pressing one in the Explorer opened nothing. A `.csv` or `.tsv` file now opens in a tab as a read-only table, with the header row kept in sight, columns of numbers set flush right, and the same delimiter and header guess as **Copy as Markdown table**, which is also a button in the tab's header. Because Obsidian now counts the files as supported, its own file list and quick switcher show them too. A file over 1 MB, 2,000 rows or 100 columns says why it is not shown. If another plugin already opens CSV files, it keeps them.

## 1.85.0 - 2026-10-17

The heading stack is now a way around a long note. It is one line above
the text in Live Preview, "Nimbus › Usage › Editor", that stays the same
height whatever the depth, and each part opens the sections beside it, so
the twelfth section of a long README is two presses away. Three commands
move to the next, the previous and the parent section. Underneath, the
stack now follows the note: it named the wrong section deep in a long
note, flickered between two at a boundary, and in reading view was never
seen at all. It now appears only in Live Preview.

Mobile checklist: not run. What to try first: on a phone, open a long note
in Live Preview and scroll; the path should stay one line, clear the
notch, and change once at each heading. Tap a part: the sections beside it
should open as a sheet, and choosing one should bring that heading to the
top with no keyboard.

The bridge is unchanged, and so is the protocol.

### Changed

- **The heading stack is one line.** It showed one row per heading above the section being read, up to six, covering as many lines of the note and growing and shrinking as the note scrolled. It is now a path in one line of fixed height — "Nimbus › Usage › Editor" — that covers the same strip whatever the depth. Each part opens the sections beside it, so a long note's twelfth section is two presses away; "§ 3/12" says where the section being read stands among them; and a path too long for the pane folds its outer parts into "…", which opens the folded headings, keeping the ones nearest the section being read. On a phone the parts are tall enough to tap. Three commands move by section from the one the path shows: next, previous and parent, each offered only where there is one to go to.

### Fixed

- **The heading stack follows a long note, and is shown only in Live Preview.** In reading view it had been drawn into the hidden editor and never seen, and in source mode it repeated the markup on screen; it now appears only while writing in Live Preview, and comes and goes as the mode is switched. In the editor it measured under its own height, so crossing into a shallower section made it flip between the two, and a split pane could lend it another note's overlay height; it now settles on one answer wherever the note is, measures under its own overlay, and only the note being edited moves it. A press on a row brings that heading to the top instead of the middle, where it shows as the current section, and leaves the cursor where it was. Editing a Live Preview table cell no longer puts the stack back on the note's first heading, and a note switched to shows the right section without first being scrolled.

## 1.84.4 - 2026-10-17

A press on an entry of a note's index now only takes the reader to that
section. It used to put the cursor on the heading and start editing,
which on a phone opened the keyboard over the very section just reached.

Mobile checklist: not run. What to try first: on a phone, tap an entry in
a `schreibstube-index` block in Live Preview; the note should scroll to
the heading with no keyboard and the heading's markup still hidden.

The bridge is unchanged, and so is the protocol.

### Fixed

- **A press on an entry of a note's index only goes to that section.** It used to put the cursor on the heading and focus the editor, which on a phone opened the keyboard over the section just reached and, in Live Preview, opened the heading up to its markup. The editor now only scrolls there; the cursor stays where it was, and a tap on the index no longer hands the editor the focus.

## 1.84.3 - 2026-10-16

Image description notes stop being rewritten over and over, and with them
the vault stops being indexed again and again. Every device wrote its own
order of each description's articles, and a phone and a desktop that
sorted differently kept rewriting each other's lists. The list is now the
same on every device, a list in another order is left alone, and only the
desktop writes it.

A correction to 1.84.2: the iPhone reload it was meant to fix was not the
search. It came from a tap in Pythia's conversation panel falling through
onto the chat underneath, and is fixed in Pythia 3.12.4. What 1.84.2
changed still holds on its own.

Mobile checklist: not run. What to try first: with the phone open, watch a
base of description notes sorted by last change on the desktop; after the
first pass, no description should show a new date unless a note that uses
its picture changed.

The bridge is unchanged, and so is the protocol.

### Fixed

- **Image descriptions stop being rewritten, and the vault stops being indexed again and again.** Every device kept `schreibstubeArticles` in every description note, sorted the list in its own language's order, and wrote it whenever the stored list was not in exactly that order. A phone and a desktop that sorted umlauts, capitals or punctuation differently, or whose link tables differed while sync caught up, rewrote each other's lists for good; every description showed as just changed, and each write was a change the index embedded again. The list is now sorted the same way on every device, a list that names the same notes in another order is left alone, and only the desktop writes it. A phone reads what the desktop wrote.

## 1.84.2 - 2026-10-16

Pythia's conversation search no longer runs Schreibstube's model several
times at once on a phone. Pythia asked by meaning after every pause in
typing; each question read the whole conversation index again and ran the
model beside the others, and on an iPhone a tap on a result could freeze
Obsidian until iOS reloaded it. A source's searches now run one at a
time, the stored index is read once for everyone waiting, and a read that
stalls is given up instead of holding every search. A phone now also finds
conversations the desktop added after launch. Pythia 3.12.3 limits its own
questions to one at a time as well; the two releases go together.

The desktop also writes the related notes Nimbus reads for its project
status reports.

Mobile checklist: not run. The reload was reported on an iPhone and the
fix was checked by the test suite only. What to try first: with Pythia
3.12.3, search in Pythia's conversation panel with pauses while typing,
then tap a result; the conversation should open and Obsidian should stay.

The bridge is unchanged, and so is the protocol.

### Added

- **Related notes for Nimbus.** With **Search by meaning** on, the desktop writes `nimbus-related.json` into the plugin's folder: for every note with `nimbusProject` in its frontmatter, the twenty notes most like the project's own passages that do not carry its tag, each with its closest passage. Nimbus reads the file for its project status reports, since it cannot ask Obsidian. It is written at most every five minutes after the index or a project note changed, only when its content changed, never on a phone, and deleted when search by meaning is switched off. The rule is `contracts/RELATED.md`, shared with Nimbus.

### Fixed

- **Searches that arrive together read the conversation index once, and run one at a time.** When another plugin asked by meaning several times in a row, as Pythia's conversation search did after every pause in typing, each question read and decoded the whole stored conversation index again while the first read was still running, and each ran the model beside the others. On a phone that meant several copies in memory at once, which can be the difference between an answer and Obsidian being reloaded. Questions that arrive during a read now wait for it, a source's searches run one after another, and the same question asked twice shares one answer. A read that stalls is given up after 20 seconds instead of holding every search, a read that fails is tried once more, and an index that cannot be decoded is logged instead of silently reading as empty.
- **A phone finds today's conversations by meaning.** A phone reads the conversation index the desktop writes, but read it once per session, so conversations embedded since were never found there. It now reads the file again when sync has replaced it.

## 1.84.1 - 2026-10-14

The plugin folder of an iCloud vault stops filling with numbered copies of
the semantic index's journal. Every edit replaced the journal with a new
file, and iCloud kept each replacement that met a file it was still
syncing as `journal 2.bin`, `journal 3.bin` and so on. The journal is now
written over itself, and copies already there are read with it, so no edit
in them is lost. The device that writes the journal removes them with its
next save.

Mobile checklist: not run. The phone's own journal is written the same
way now, and that was checked by the test suite only, not on a phone.
What to try first: edit a note on the phone, then check that
`…phone-journal.bin` changes and no numbered copy of it appears.

The bridge is unchanged, and so is the protocol.

### Fixed

- **No more `journal 2.bin`, `journal 3.bin` … in an iCloud vault.** The semantic index's journal was replaced by a new file on every edit, and iCloud kept each replacement that met a file it was still syncing as a numbered copy, with that edit's rows in the copy rather than in the journal. The journal is now written over itself, so iCloud sees a changed file instead of a new one. The copies already in the plugin folder are read with the journal, so no edit they hold is lost, and the device that writes the journal removes them with its next write.

## 1.84.0 - 2026-10-14

An index is one command away. **Insert: index** puts the block at the
cursor with its two settings written out, so what can be changed is in
view, and folding the index now flips that `collapsed:` line rather than
taking it out. The index also lines up with the note: its heading and top
entries stand on the note's left edge, deeper entries step in like a
nested list, and the fold arrow is Obsidian's own, in the margin.

Mobile checklist: not run. The change was checked by the test suite and a
browser mock-up of the stylesheet only; it was not tried in the desktop
app or on a phone. What to try first: **Insert: index** in the middle of a
line, folding and unfolding the index it inserts, and whether the fold
arrow shows in full in Live Preview, where it hangs outside the block.

The bridge moves to 3.1.1: the published index starts on the page's left
edge too. Nothing else on the site changes, and the protocol is
unchanged.

### Added

- **Insert: index** (`Einfügen: Inhaltsverzeichnis`) puts an index block at the cursor, with `depth: 2` and `collapsed: false` written out, so the settings it takes are in view instead of in the manual. Folding an index now sets its `collapsed:` line to `true` or `false` where it stands, rather than taking the line out on unfold, so a block keeps the settings it was written with.

### Changed

- **The index lines up with the note.** Its heading line and its top entries stand on the note's own left edge, under the task ribbon, instead of one and two steps in; a deeper entry steps in by a nested list's indent. The fold arrow is Obsidian's own, in the margin where Obsidian puts the arrow of a folded list or heading: shown on hover, and kept, turned, while the index is folded. On the website the top entries stand on the left edge too.

## 1.83.0 - 2026-10-14

A long note can now carry its own table of contents. A
` ```schreibstube-index ` block lists the note's headings wherever it
stands, down to the level its `depth:` line names; an entry goes to its
section, and the list folds and remembers it. It prints with page numbers
and is published as a list of links. Headings underlined with `===` or
`---` are now found everywhere the plugin reads headings.

Mobile checklist: not run. The change was checked by the test suite and a
print of every template only; it was not tried in the desktop app or on a
phone. What to try first: pressing an index entry in Live Preview and in
Reading view, folding an index inside a list item and inside a callout,
and an index in a note open in two panes.

The bridge moves to 3.1.0. It draws the index on the published page, reads
headings by the same rules as the plugin, and takes the updates to
imapflow, KaTeX, mailparser, Mermaid and nodemailer. Its render version is
now 7, so every page is drawn again on the next publish. The protocol is
unchanged.

### Added

- **A note can carry its own index.** A long exposé or handbook is read by jumping to a section, and the outline pane is out of sight in a sidebar, never printed and never published. A ```` ```schreibstube-index ```` block lists the note's headings wherever it stands, down to the level its `depth:` line names, `#` and `##` without one. A press on an entry goes to that section; a press on the heading line folds the list and writes `collapsed: true` into the block, so the note keeps it. Past 150 entries the block says the index is too long and names a depth that fits, rather than listing a second copy of the note. It prints as a table of contents with page numbers, always unfolded, and on the website it is a list of links a reader can fold.

### Fixed

- **Headings are read the way Obsidian draws them.** A heading underlined with `===` or `---`, or indented by up to three spaces, was missing from the heading stack above a note, and a synced note whose title was underlined took no title from it. Both now find them, and a closing run of hashes, `## Lage ##`, is no longer part of the heading's words. The new index and the published page read headings by the same rules, so they list the same sections.

## 1.82.0 - 2026-10-14

Open tasks no longer get lost between the ticked ones. Done and cancelled
tasks can be dimmed or hidden on screen, in Live Preview and Reading view,
while the note itself stays as it is, so a status report still finds them.
Nothing changes until **Show done tasks** is set to **Dimmed** or
**Hidden**.

Mobile checklist: not run. The change was checked by the test suite only;
it was not tried in the desktop app or on a phone. What to try first: a
long task list in Live Preview with **Hidden**, scrolling and moving the
cursor with the arrow keys across hidden tasks, a hidden task with an
embed or a callout under it, and a note with
`schreibstubeHideDoneTasks: false`.

The bridge is unchanged.

### Added

- **Done tasks can be dimmed or hidden on screen.** In a long list the open tasks got lost between the ticked ones, and the ticked ones have to stay in the file for the status report. **Show done tasks**, under **Done tasks** in the settings, is **As they are** by default, so nothing changes until it is chosen; **Dimmed** or **Hidden** apply in Live Preview and Reading view, never in Source mode, a print or a PDF export, and never touch the note. Done `[x]`, `[X]` and cancelled `[-]` tasks go with everything indented under them, unless an open task sits anywhere below; the task the cursor is in is always shown in full. Dimmed uses focus mode's **Dim opacity**. A note with `schreibstubeHideDoneTasks: false` in its properties shows all its tasks. While the setting is on, the page's body carries `data-done-tasks="managed"`, so another app's snippet that hides done tasks can step aside.

## 1.81.0 - 2026-10-13

A note to yourself now steps back from the text. A line that starts with
`//` is dimmed in the editor, by the same strength as focus mode's
out-of-focus lines, whether focus mode is on or not. It is only dimmed on
screen: a print, a published page and a mail carry it as written.

Mobile checklist: not run. The change was checked by the test suite only;
it was not tried in the desktop app or on a phone. What to try first: a
note with a `//` line in Live Preview, with focus mode off, in paragraph
mode with the cursor in the same paragraph, and in sentence mode.

The bridge is unchanged.

### Added

- **Lines starting with `//` are dimmed in the editor.** They fade by the **Dim opacity** setting, with or without focus mode, and stay dimmed inside the focused paragraph; in sentence mode they fade once, like any other unfocused line, not twice. An indented `//` line counts; `//` later in a line, as in a link, does not. Reading view shows them as before, since it joins a paragraph's lines into one.

## 1.80.0 - 2026-10-11

A calculation is no longer written twice on the page. In Live Preview a
line that ends in `=` and a table cell holding `=sum` show their result
where you typed them, and what you typed comes back under the cursor. A
total converted at the bank's rates no longer carries the bank and the
day after its number: it carries a mark, and a footnote says the day and
each rate used — at the foot of a printed page, on a published page, in a
mail, and under the table on screen.

The calculation-line rules and the table-row rule below are shared with
the quick-note app that writes into the same vault, and changed in both
together.

Mobile checklist: not run. Live Preview, Reading view and the text a copy
is made from were tried in the desktop app, on a scratch vault; nothing in
this release was tried on a phone. What to try first on a phone: a table
of amounts in two currencies with a `=sum` row, in Live Preview — the
result in the cell, the formula when you tap into it — and the same table
in Reading view with its note under it; and a line like `12,5 * 8 + 3 =`
in Live Preview, where the result stands in place of what you typed.

The bridge is unchanged.

### Changed

- **Converted totals say their rates in a footnote, not beside the number.** A total converted at the European Central Bank's rates used to carry `≈ … · ECB 26.09.2026` after it, in the cell and in everything that left the vault, with no way to see the rate itself. It is now the value alone with a mark, and a note says the day and each rate used: "Converted at the European Central Bank's reference rates of 26.09.2026: 1 € = 1,25 $." A printed PDF gets a footnote at the foot of the page, a published page one at its foot with a link back, and a mail, which is plain text, numbered lines after the message; one note serves every result of that day. Reading view puts the note under the table, under an asterisk so it is not taken for a footnote of your own, and Live Preview shows it when the mark is pointed at. A fixed total keeps its stored text, `=sum(fixed: ≈ 316,00 € · ECB 26.09.2026)`, so notes frozen before are unchanged, and its note gives the day and the bank without rates. Calculation lines, which are never rewritten in a copy, are as they were.
- **A footnote in a mail now reads as one.** A mail is plain text, and a note's own footnotes arrived as `[^1]` with their definitions left where they stood. A reference is now `[1]`, numbered by where it is first mentioned, and the notes follow the message.
- **A calculation shows its result where you typed it, in Live Preview.** `Grundpreis 12,5 * 8 + 3 =` reads `Grundpreis 103` until the cursor is on it, and then the calculation is back with the result beside it, where Tab or a click still writes it into the note. A table cell holding `=sum`, `=avg` or any other formula does the same, which it could not in the editor before: it shows its total, the formula is there as soon as you click into the cell, and a total follows the amounts above it once you leave the cell you were typing in. The editor shows the number only; the notes Reading view prints beside a result, such as the skipped cells, stay in Reading view. Source mode keeps the result beside the line, and Reading view is as it was.
- **One setting for both, with a new name.** **Calculate lines ending in =** is now **Calculate while writing**, and it also governs the table formulas in the editor. Switching it off puts every typed calculation and every formula back on screen at once. Reading view's table results do not depend on it, as before.
- **A calculation understands `€-5`.** A sign between a currency and its number belongs to the amount, as it always did in a table: `€-5 * 2 =` shows `-€10,00`, where it showed nothing before. `€ + 5` and `EUR -5` work the same way.
- **A calculation stops at ten trillion.** A result of 10^13 or more shows nothing, where it used to show digits from 10^13 up to 10^15 that a double can no longer hold to the cent. Below the limit nothing is written differently.

### Fixed

- **A number of hundreds of digits is no number.** `5 / 1` followed by four hundred zeros showed `0`, and in a table the same cell added up to `∞`: its value overflowed to infinity and was counted as one. The line now shows nothing, and the cell is left out and reported like any other cell without an amount.
- **A lone backtick in a table cell no longer swallows the cells after it.** `| it`s | b | c |` is three cells: a backtick opens inline code only when a backtick run of the same length follows later in the row, as in CommonMark. Before, it hid every pipe up to the end of the row, so a table with a stray backtick lost its columns and its `=sum` row. Cells written by the plugin (a copied CSV, text turned into a table) escape such a backtick so they read back as one cell each.

## 1.79.1 - 2026-10-10

Mobile checklist: not run; the test suite and the build covered it. What to
try first on a phone: a narrow Explorer with short and long names, some
carrying a mark and a task count or due day.

The bridge is unchanged.

- **The Explorer's marks line up again.** The pin, the sync and publish marks and a described picture's sparkles sit in one column at the right edge, just before the task count and the due day, instead of hanging mid-row on a short name and after the text on a long one.

## 1.79.0 - 2026-10-10

A due date no longer has to be written twice. A vault whose deadlines
another app already keeps — as `Zieldatum`, say — can name that property in
the settings, and the Explorer reads the day from there; notes still on
`schreibstubeDue` are counted, and moved with one button. A cancelled task
is told apart from a done one wherever there is room to say so.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app; the test suite and the build covered it. What to try first on
a phone: the Explorer settings with the due-date property set to another
key — the count of notes still on `schreibstubeDue`, the move, and the rows
afterwards — and the ribbon line of a note with a `[-]` task.

The bridge is unchanged.

### Added

- **The due date can live in another app's property.** A vault whose deadlines another app already writes — as `Zieldatum`, say — no longer has to carry the same day a second time as `schreibstubeDue`: **Due-date property** names the key the Explorer reads, and **Also accept** lists further spellings for notes that use more than one. The settings count the notes that still say `schreibstubeDue` and offer to move their day to the new property, and a note that names two different days is left for you and named.

### Changed

- **A cancelled task is not a done one.** `[-]` still counts as finished — it is not work left, so the Explorer's count, a pinned tag's sum and the heading badges read as before — but where there is room the plugin now says it was dropped rather than done: the ribbon reads "3 of 7 open (1 in progress, 1 cancelled)", in the order the heading badges use, a print draws the box struck through, and a mail writes ☒. **Tidy up done tasks** leaves a cancelled task where it is, as the record of a decision, instead of moving, archiving or deleting it; a cancelled sub-task still travels with its done parent. The settings text for **Done tasks** says so.

## 1.78.0 - 2026-10-09

A started task is no longer a finished one. Markdown knows two boxes, `[ ]`
and `[x]`; every other marker is a theme's, and the plugin counted all of
them as done, so a task marked `[/]` was announced as finished wherever the
plugin counts. One rule now holds everywhere: `[x]`, `[X]` and `[-]` are
done, everything else is open, and `[/]` is open work already started — said
in the ribbon and the Explorer's label, drawn half filled on paper.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app; the test suite and the build covered it. What to try first on
a phone: a note with `[/]` and `[>]` tasks — its Explorer count and the
count's label, the ribbon line — and a print of it.

The bridge's behaviour is unchanged; its runtime libraries moved to
imapflow 2.1.1, mailparser 3.9.30 and nodemailer 10.0.12, which settle a
closing connection and honour `requireTLS` more carefully.

### Changed

- **A started task is not a done one.** Markdown knows two boxes, `[ ]` and `[x]`; every other marker is a theme's or a plugin's, and the plugin counted all of them as done, so `[/]` — a task somebody has started — was announced as finished in the Explorer's count, a pinned tag's sum, the ribbon and on paper. One rule now holds everywhere, the one **Tidy up done tasks** already used: `[x]`, `[X]` and `[-]` are done, everything else is open. `[/]` is open work started: the ribbon says "3 open of 7, 1 in progress", the Explorer's label says it, a print draws the box half filled, and a mail writes ◧. A note using `[>]`, `[?]` or `[!]` sees its open count go up, since those were counted done before; a done task still folds, a started one no longer does.

## 1.77.1 - 2026-10-09

- **A count and a day share one pill.** A note with open tasks and a due date drew two pills side by side, which on a phone took a third of the row from the name. They are now one pill, a size smaller, `1/17 · 12. Okt.`, coloured by the day's state, and a name always keeps at least half its row: the marks give way, never the name.
- **Rows without a due date are as they were.** 1.77.0 gave every note's row an empty slot at its right edge while **Due dates** was on, there to line the dates up in a column, and it changed the size of every row for a column most vaults never fill — on a phone, visibly. A date is now drawn only on the row that has one, beside its task count; nothing else on a row changed.

## 1.77.0 - 2026-10-09

Deadlines you can see, and two questions the search box now answers on its
own. A note can carry the day it is due, and the Explorer shows it at the
row's right edge beside the task count, tinted on the day and outlined once
it has passed. **fällig:** lists every note with a due day, the most overdue
first; **aufgaben:** lists every note with open tasks, the most first. And a
switched Explorer setting now shows in the pane at once.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app; the test suite and the build covered it. What to try first on
a phone: the due-date slot beside long note names in a narrow sidebar, the
overdue outline in light and dark themes, a note turning overdue after
midnight, and `fällig:` typed on the phone's keyboard.

The bridge is unchanged.

### Added

- **Due dates in the Explorer.** Set `schreibstubeDue` to a date, or a date and time of which only the day counts, and switch on **Due dates** in the Explorer settings: the day appears at the row's right edge, `Oct 12`, with the year only when it is not this one. A day still ahead stays quiet, today carries the task count's tint, and a missed day adds a red outline, so the three read apart without relying on colour; the full date and its state are on the row for a screen reader. The slot keeps its width on rows without a date, so the dates and the task counts each line up in a column. A time written with `Z` or an offset, as scripts write it, is due on the local day that moment falls on, and a value that is not a real day shows nothing. Nothing reminds you; the row turns from today to overdue at midnight by itself.
- **`aufgaben:` and `fällig:` in the search box.** `aufgaben:` (or `tasks:`) lists the notes that still have open tasks, the most open first; `fällig:` (or `faellig:`, `due:`, `deadline:`) lists the notes with a due day, the earliest first, so whatever is late stays at the top. Words or a second prefix after either narrow the list without reordering it — `fällig: pfad:Kunden`, `fällig: aufgaben:`. The rows show each note's task count or due day while the list is up, whether or not **Task counts** or **Due dates** is on, and a note with `schreibstubeTaskCount: false` stays out of `aufgaben:`. `todo:` is still ordinary text, so a note called `todo: Angebot` is found by typing it.

### Changed

- **An Explorer setting shows at once.** Switching **Task counts**, **Due dates** or **Show file extensions** used to show in the pane only after the next change to a note; the pane now redraws when the settings are saved.

## 1.76.0 - 2026-10-07

One command for finished tasks, an order of your own at the top of a
folder, and a Recommended list that reads where you are. **Tidy up done
tasks** moves a note's done tasks to the end of their list, under
`## Archive` or out of the note, with everything indented under them, and
any run can be undone. The files kept at the top of a folder can be dragged
into an order of their own. Recommended ranks from the section you are
writing in, or from the end of the note under it, and the list under a note
no longer repeats the links its text already holds. Underneath, a long
round of hardening: text from somebody else — a mail, a synced source, a
model's answer — can no longer bring code into a note, every answer from
the network is bounded in size, and a release is built without the right
to publish.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app; the test suite and the build covered it. What to try first on
a phone: **Tidy up done tasks** in each of its three ways and its Undo; the
Recommended list under a long note with many links; and a long press and
drag among the files kept at the top of a folder.

The bridge moves to 3.0.0, protocol 8: it closes its perimeter, stops
being a relay for whoever holds the mail token, and publishes only into files
it owns, within a budget, from a state directory outside the web root; reply
fetches step past what a note already holds, and a publish plan names the
files in its way. It is a major version because it may refuse to start, or
refuse sends, where 2.13.2 did not: a placeholder or monotonous token, one
token for both capabilities, a target whose state lies inside its web root,
and a From outside `MAIL_FROM` and the new `MAIL_FROM_ALLOWED` — see Changed
for both migrations. The plugin works with either bridge; with a bridge on 7
a plan names no conflicts.

### Added

- **Tidy up done tasks in one go.** **Tidy up done tasks** clears the open note's done tasks, `[x]` and `[-]`, out of the way, each with everything indented under it: sub-tasks stay sub-tasks and a note under a task stays its note. Which way is set under **Done tasks** in the settings: to the end of the list each one is in, under a `## Archive` section at the end of the note (made if the note has none), or out of the note. A done task with a sub-task still open stays where it is until everything under it is done, and the tasks already under `## Archive` are never touched again. The change is one step for the editor's own undo, and the notice afterwards offers an **Undo** for half a minute that keeps whatever was typed elsewhere in the note since. Other markers a theme gives meaning to, such as `[>]` or `[!]`, are not done and are left alone.

### Changed

- **Recommended under a note no longer repeats its links.** A link is the strongest thing Recommended knows, so under a note with seven links the list was those seven notes, every one of which the reader had just passed in the text. Under the note, what it already links or embeds is now left out, as the pictures it shows already were, and the places go to notes that link here, that share its links, or that read alike. The sidebar keeps the linked notes, since reaching one from beside the text is what it is for there. The line under an entry now says which way a link runs: **linked from here** or **links here** (**von hier verlinkt** or **verlinkt hierher**).
- **Recommended reads from where you are in the note.** Search by meaning compared a note with the rest of the vault by its first eight passages, about the first page, so under a long note the list was about its opening. In the sidebar it now follows the section the cursor is in: rest in another section for a moment and the list is ranked for that part of the note, and each section's list is kept while the note is open. Under the note it is ranked from the note's end, where it is read. A part written since the index last read the note draws on the passages nearest to it. It costs a phone nothing more: the same number of passages is compared, and no model is loaded for it. The index keeps a small hash for each passage to find them; a desktop adds them to an existing index once, at its next sync, without embedding anything.
- **Breaking for the bridge: a note's From must be one the operator allowed.** A deployment where notes send as an alias — `schreibstubeFrom` or the plugin's sender setting naming an address other than `MAIL_FROM` — refuses those sends from bridge 3.0.0 on with "The bridge does not send as …". To keep them working, set `MAIL_FROM_ALLOWED` on the bridge to the aliases, comma-separated, or to `@your-domain.de` for every address at the domain, and redeploy. Sends as `MAIL_FROM` itself need nothing.
- **Breaking for the bridge: a publish target's state must lie outside its web root.** The state directory holds the text of every published note, and its default, `<ROOT>/.schreibstube`, was served by any web server that ignores `.htaccess`. A target with its state inside the web root no longer starts from bridge 3.0.0 on. Set `PUBLISH_<TARGET>_STATE_ROOT` to a directory outside the root and move the existing `.schreibstube` directory there, or, on a host where nothing else is writable, set `PUBLISH_<TARGET>_STATE_IN_ROOT=true`, and redeploy.
- **An update from a source that brings in code another plugin runs is no longer taken with "Accept all".** A mirrored note shows what its source writes, and a source can write a `dataviewjs` block, Dataview's inline `$=` JavaScript, a Templater `<% %>` command, a JS Engine, Datacore, Meta Bind or Buttons block — which those plugins run with Obsidian's full rights once the note renders or is used. A card that adds or changes one now carries a **runs code** badge, names what it found, and is left out of **Accept all**: you read it and accept it on its own, or not at all. Code that is only shown, like a `js` or `html` fence, is not flagged.
- **A source that sends binary data is refused.** A server that names no content type, or says `application/octet-stream`, was believed whenever the link ended in `.md`; a body with a NUL byte in it is now reported as not text instead of being offered as cards.
- **Files kept at the top of a folder can be put in order.** **Keep at top of folder** held its files in the order they were marked, and the only way to change it was to release them all and mark them again. Drag one held row onto another held in the same folder and it takes that place: the upper half of the row puts it before, the lower half after, the same drag the Pinned section reorders with. On a held folder only the top and bottom edges reorder; its middle still moves the row into the folder. The order is kept per folder and travels with the vault like the mark itself.

### Security

- **A mail cannot bring code into your note.** A merged or imported mail was escaped against embeds and HTML, but a sender could still write a `dataviewjs` fence, Dataview's inline `$=` JavaScript, a Templater `<% %>` tag or an Obsidian `%%` comment, and Dataview runs a fence inside a quote as readily as anywhere else. Backticks, fence runs, Templater openers, comments and HTML comments are now escaped too, as entities that read the same; a body with bare carriage returns no longer breaks out of its quote; and the names of attachments left out of an import, which are the sender's, are escaped and kept to one line, so `![[Finanzen/Gehalt.pdf]].ics` is shown rather than embedded.
- **Model output is checked for code before it lands in a note.** A summary or an AI table that holds code another plugin runs, which the selected text did not already hold, is inserted with that code disarmed — a block relabelled `text`, an inline span or a Templater tag with its opener turned into an entity — and a notice says so. A proof-read correction that brings such code carries the **runs code** badge and stays out of **Alle übernehmen**, as a source update already did.
- **A picture description loads nothing and runs nothing.** Links and images in the model's answer are reduced to their words, so no remote picture is fetched when the note opens, and backticks, fences, Templater tags and comments are taken out along with the HTML, tags and headings that already were.
- **An AI rename cannot hide what a name is.** Control and invisible formatting characters, a right-to-left override among them, are taken out of a proposed name; it is cut by bytes, not characters; and a name that is still not one a file can have, `CON` or `NUL` among them, is refused with a notice. The pane's create and rename dialogs refuse those Windows device names too.
- **Folder settings cannot point into the config folder.** Every folder setting — picture descriptions, print output and templates, property sets, the term folder, a publishing account's folder — refuses a segment starting with a dot, `..`, a doubled slash, a backslash or a control character, and falls back to its default. Such a value could only come from an edited `data.json`.
- **The new-note link acts at most once every five seconds.** Any web page can open `obsidian://schreibstube-new-doc`, and one that opened it in a loop filled the vault with empty notes and the screen with windows.
- **Answers from the network are bounded in size.** A model provider's answer may be at most 4 MB, the exchange rates 64 KB, and each typesetter download a little more than the pinned file weighs; a larger answer is refused, by its declared length before its bytes are read, with a message that says why.
- **The README and `SECURITY.md` say what binding a note to a source exposes.** A mirrored note shows the source's remote images, which tell their host when the note is opened; any note that reaches the vault can carry a binding, which the background poll then requests on its schedule; and the HTTPS and `.md` checks hold for the URL a note names, not for where a server redirects it.
- **The bridge refuses a token it could not have generated.** `.env.example` carried a placeholder of 38 characters for `MAIL_TOKEN` and `PUBLISH_TOKEN`, which passed the length check, so a deployment copied from it was guarded by a token printed in this repository. The example values are now empty, and the bridge refuses to start with a token that still holds `replace-me`, one made of fewer than 10 different characters, or one token for both capabilities — the bridge took that token for the mail one, so the publish setting opened the mailbox and publishing was refused. A deployment that fails to start on this needs a fresh token from `openssl rand -base64 32` (bridge 3.0.0).
- **The bridge's throttle can no longer be reset or outrun.** A good request cleared every failure recorded for its address, so whoever held the mail token could guess at the publish token four times a request without end; failures now age out of their minute and nothing else clears them. An IPv6 caller is throttled by its /64 instead of by each of its 2^64 addresses, an IPv4 address that arrives in IPv6 form counts as itself, and the throttle remembers at most 10,000 addresses, so keys a stranger chooses cannot fill the bridge's memory. Behind a CDN and a platform's proxy, `TRUST_PROXY_HOPS=2` takes the right address from `X-Forwarded-For`, and the log says once when that header arrives while `TRUST_PROXY` is off (bridge 3.0.0).
- **A stranger can no longer hold the bridge's sockets open.** Every request could keep its connection for the longest route's five minutes, a refused one included: a client that sent a wrong token and then a body one byte at a time was answered 401 and kept the socket anyway. A request refused before its body arrived is now answered with `connection: close` and its socket closed, headers have 10 seconds to arrive, and `MAX_CONNECTIONS` (100) bounds the sockets open at once. A URL the bridge cannot parse, such as `//[`, is a 400 instead of an internal error with a stack trace in the log (bridge 3.0.0).
- **`/health` no longer tells a stranger what the bridge is.** Its version and capabilities told a scanner which advisories apply and which token is worth guessing. Without a token it now answers only `status` and `protocol`, which is all a platform's probe and the plugin's handshake read; a valid token of either capability gets the rest. The plugin works with both answers (bridge 3.0.0).
- **The mail token is no longer a relay for anyone's mail.** A send could name any From and any number of recipients, as often as its holder liked, so a token taken from a phone sent mail from any address under your account's reputation. The bridge now sends only as `MAIL_FROM` and the addresses and `@domain` entries `MAIL_FROM_ALLOWED` names, refusing any other From with a 403 that names the variable; at most `MAX_RECIPIENTS` (50) recipients a mail; and at most `MAIL_SEND_PER_HOUR` (60) mails an hour, the next one answered with a 429 and when it may go. The plugin shows the bridge's reason for each (bridge 3.0.0).
- **The bridge requires STARTTLS on a mailbox reached without TLS.** With `IMAP_SECURE=false` the upgrade happened only when the server offered it, and anyone between the two could strike the offer and read the password. The connection now fails instead (bridge 3.0.0).
- **The bridge's log no longer names your correspondents.** A failed send was logged with the mail server's own words, which quote the recipients it refused; the log now records the error and response codes, and the plugin still hears the whole reason (bridge 3.0.0).
- **A mail's attachment is imported only if it is what its name says.** A program renamed `Rechnung.pdf` was saved as one, and opened by whatever opens PDFs on the device. The bridge now checks that each file begins the way its kind does — a PDF's header, a picture's signature, the zip or OLE header of an Office file — and names one that does not as left out, "content is not that type". Names lose the invisible characters that turn `fdp.exe` around on screen into `exe.pdf`, are cut to 200 bytes so a name in Chinese or emoji still saves, and a name Windows keeps for a device, such as `CON.pdf`, gets a `_` in front; the names of files left out are held to the same characters (bridge 3.0.0).
- **A flood of mail can no longer hide a note's replies.** **Fetch replies into note** took the newest matches up to **Maximum results**, so anyone who sent fifty mails citing a note's Message-ID pushed its genuine replies out of every later fetch, and the plugin said so only in its log. The fetch now tells the bridge which replies the note already holds, and a bridge from 3.0.0 (protocol 8) steps past them, so each fetch reaches further back; when replies were left behind a notice says so and that running the command again reaches them — or, with an older bridge, that it needs updating. A search from the search dialogue that was cut off says so too. `schreibstubeMergedIds` keeps the newest 500 entries, and a `schreibstubeMessageId` that is not shaped like a Message-ID — a lone `<` matched every reply in the mailbox — is ignored rather than searched for.
- **The bridge says at every start when a site publishes raw HTML from notes.** `PUBLISH_<TARGET>_ALLOW_HTML` stays on by default, since on a personal site it is how a note embeds what Markdown cannot; but a vault with more than one author lets each of them put script on the site, and only the operator knows which kind this is. The warning names the target and the variable that turns it off (bridge 3.0.0).
- **A bridge address the device has not used is confirmed before a token goes there.** The mail and publish bridge URLs sync with the vault, the tokens do not, so anyone who could edit a shared vault could point a URL at their own server and receive your token. Each device now remembers, outside the vault, where it sent each token, and asks — once on the first send, and whenever the settings name another address. Publishing, the connection test and mail all ask; declining sends nothing.
- **A published note's frontmatter and `%%` comments stay in the vault.** The bridge keeps a copy of every note it renders on the web host, and that copy carried both, although no page ever showed them. The note is now uploaded as the site reads it; the page is the same, and each note is uploaded once more after the update.
- **An answer from the bridge is bounded in size.** Every request to the mail and publish bridges had a deadline but took whatever size of answer came back, so a bridge that was not yours could hand the plugin a body of any size to parse. An answer that declares or carries more than the largest the bridge gives — 32 MB for mail, 37 MB for a mail's files, 16 MB for publishing — is now refused with a message saying so.
- **A publish that would overwrite someone else's file says so first.** With bridge 3.0.0, the plan lists files on the web host that Schreibstube never wrote and the publish would replace — a host's placeholder `index.html`, another tool's page — and nothing is uploaded until they are removed or the bridge is told to take them over.
- **Only files the bridge wrote are written.** An upload or a commit that would overwrite a file the manifest does not know is refused with `409 path_conflict`, naming it, and the plan lists such files as `conflicts`; `PUBLISH_<TARGET>_ADOPT_EXISTING=true` lets a target take them over (bridge 3.0.0).
- **Uploaded SVGs are held to an allow-list.** The check was a few patterns over the text, and a script under a namespace prefix, or a link turned into `javascript:` through a character reference, passed it. The drawing is now read as XML and only the elements and attributes of a picture are taken; Excalidraw, draw.io and Mermaid exports pass as before. The site's tab icon is held to the same rule (bridge 3.0.0).
- **Every picture and video is checked by its first bytes**: GIF, WebP, AVIF, MP4, M4V, QuickTime, WebM and Ogg beside PNG and JPEG (bridge 3.0.0).
- **No linked directory is followed.** Every directory between the root and a file is looked at before a write, a deletion or pruning, and a link is refused, in the web root and in the state directory (bridge 3.0.0).
- **Uploads have a budget, and those no commit used are removed.** A target takes `PUBLISH_MAX_PUBLISH_BYTES` (500 MB) and `PUBLISH_MAX_UPLOADS` (4000) between commits; each asset is recorded before it is written, and the next commit removes the ones its index does not use. Uploads and commits no longer overlap, a commit holds at most 200 MB of note text, and a stored note whose bytes no longer match its name is removed rather than published (bridge 3.0.0).
- **A commit that ran out of time stops writing.** Its connection is closed at once and every operation it would still start is refused, so it cannot write a page after the next publish has begun (bridge 3.0.0).
- **A target may have a token of its own.** `PUBLISH_<TARGET>_TOKEN`, under the rules of every token, alone opens that target; `PUBLISH_TOKEN` keeps opening the others (bridge 3.0.0).
- **Site headers on Apache.** Where the bridge writes `.htaccess` files (`PUBLISH_<TARGET>_HTACCESS`, on where the state is in the root), the site gets a content security policy, `nosniff` and a referrer policy, and SVGs under `assets/` are served in a sandbox; `PUBLISHING.md` has the same for nginx and Caddy (bridge 3.0.0).
- **Connection tests no longer name the web root's path**, run on the shared connection, and answer from the last attempt for 30 seconds, so testing in a loop cannot get the bridge's address banned for failed logins (bridge 3.0.0).
- **A release is built without the right to publish, and you can rebuild it yourself.** The files on a release are built by a job that can only read the repository and installs its dependencies without running their scripts, and published by a separate job, from `main` only, after someone approves it. To check a release before installing it, run `gh attestation verify main.js -R smsag/schreibstube`; to check it a second way, run `npm ci --ignore-scripts && npm run build` at the release's tag and compare the SHA-256 of `main.js`. `SECURITY.md` has both.
- **Search by meaning runs no code from a CDN.** The model runtime fetched its JavaScript loader and WebAssembly from jsDelivr, and nothing checked either. The loader is now part of `main.js`, so the release attests it. The 14 MB WebAssembly file is attached to each release, downloaded once per device from the release you installed, and checked against the hash this version expects, after the download and at every start. A file that does not match is not used, and search by meaning says so in its status line. The first search after updating downloads it once. On a desktop, the model's worker no longer sees Node's `require`, `module` or `process`. The model's files come from Hugging Face at one fixed commit, and each is checked against its pinned length and SHA-256 before it is used. A model whose files do not match is not loaded, and the status line says why. A model downloaded before this update is downloaded once more, at the pinned commit.
- **The bridge's image is built from one fixed Node image.** Its base is pinned by digest rather than by a tag that can change underneath it, and no `.env.*` file next to the Dockerfile reaches the image any more; before, only `.env` was kept out.


## 1.75.0 - 2026-10-03

One word for one thing, and properties that stay where you put them.
Schreibstube's commands called a note a doc, so **New doc** and the
Explorer's **New note** looked like two kinds of file; every command,
setting and notice now says note — in German, Notiz — and hotkeys and the
outside link keep working. And describing a picture again no longer throws
away the properties you added to its note: only Schreibstube's own keys and
the title are replaced.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app; the test suite and the build covered it. What to try first on
a phone: the command palette, to see the new names; describing a picture
whose note carries a property of your own.

The bridge is unchanged at 2.13.2, protocol 7.

### Changed

- **Commands say "note", not "doc".** Schreibstube called the same thing a doc in its commands and a note everywhere else, so **New doc** sat beside the Explorer's **New note** as if they were two kinds of file. The commands are now **New note**, **Print note**, **Proof-read note**, **Update note**, **Update all notes**, **Send note as mail**, **Fetch replies into note**, **Rename note with AI** and **Freeze note totals** — in German **Neue Notiz**, **Notiz drucken**, **Notiz korrigieren** and so on, still sorted together under `Notiz …` — and the settings and notices say note too. Hotkeys keep working, and the link `obsidian://schreibstube-new-doc` keeps its name, so a system shortcut built on it needs no change.

### Fixed

- **Describing a picture again keeps the properties you added to its note.** A new description rewrote the whole frontmatter, so a rating, a project or a status you had set on a description note — and your own `tags` — was gone. Now only Schreibstube's own keys and the title are replaced; everything else stays exactly as you wrote it.

## 1.74.0 - 2026-10-03

A line for every picture's card, and descriptions in the language you chose.
A described picture now carries a summary of at most 100 characters that says
its point like a headline — for a chart, the finding and the number that
matters — so a base that shows pictures as cards can put it under each one.
And a chart with English labels is described in German when German is
chosen, rather than drifting into the language of its own text.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app; the test suite and the build covered it. Nothing that renders
changed. What to try first on a phone: describing a picture and opening its
note.

The bridge is unchanged at 2.13.2, protocol 7.

### Added

- **A one-line summary for every described picture.** Besides its title and description, a picture now gets a summary of at most 100 characters that states its point like a headline — for a chart its finding with the number that matters: `Rekord bei Aktienrückkauf-Genehmigungen im Russell 3000: 1,33 Bio. $ bis Ende September 2026`. It is kept in `schreibstubeSummary` and as the first line under the picture, so a base that shows description notes as cards can put it under each picture. Pictures described earlier get one when they are described again.

### Fixed

- **A picture is described in the language you chose, whatever language its own text is in.** A chart with English labels was often described in English although German was chosen, under German labels. The model is now asked in the chosen language and told that the picture's text is no reason to leave it; only the visible text is copied as it stands.

## 1.73.0 - 2026-10-03

Sums you write as you go, a switch between reading and editing, and
slideshows that behave on a phone. A line that ends in `=` now shows its
result beside it — with currencies, percentages and units — and Tab writes it
in; a quick-note app that writes into the same vault calculates the same
lines to the same character, because both follow one written rule. **Switch
reading/editing** goes from Live Preview to Reading view and back without
detours through Source mode. On a phone, a note scrolls again after a
slideshow's page was turned; on the desktop, the fullscreen view's cross
closes it again, and the view keeps its keys to itself. Slideshows take
pictures named like a copy, `Foto (1).jpg`, and long ones load as they come
into view.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app; the test suite and the build covered it. What to try first on
a phone: swiping through a slideshow and then scrolling the note down; a
quick sideways swipe, which should not slide a sidebar in; a calculation
line's result, tapped to write it in; and a long filmstrip opening.

The bridge moves to 2.13.2, protocol 7: published slideshows read the same
new picture lines as the note — a name with brackets, a title, a `|300`
size. No request or response changed, so every plugin from 1.8.0 on works
with it.

### Added

- **Calculation lines.** A line that ends in `=` shows its result beside it, in the editor and in Reading view: `Miete 1.240 € - 15% =` shows `1.054,00 €`. Press Tab at the end of the line, or click the result, to write it in; nothing is written before that. It works with currencies (converted at the ECB's rates when **Convert currencies** is on), percentages and units, follows the **Number format** setting, leaves code, frontmatter, math and comments alone, and can be switched off under Sums and formulas. A line gives the same result here as in a quick-note app that writes into the same vault: both follow `contracts/CALCULATOR.md` and test against the same examples.
- **Switch reading/editing.** A command that takes a note from Live Preview to Reading view and back, and from Source mode to Live Preview. Obsidian's own toggle returns to whichever editor was last in use, so a writer who wanted the page as it reads, editable in place, often had to switch twice. The passage on screen stays on screen. It has no key of its own; give it one, or put it on the phone's toolbar, in Obsidian's settings.

### Fixed

- **A note scrolls again after a slideshow's page is turned on a phone.** Swiping sideways through a slideshow's pictures left the note unable to scroll down afterwards. The block kept the end of the swipe to itself, so Obsidian, which had seen the finger land, never saw it lift and held on to the next one. The swipe's sideways moves are still kept from Obsidian, so no sidebar slides in; its end now reaches it.
- **The cross closes a slideshow's fullscreen view.** On the desktop, the cross in the top right sat in the strip at the top of the window that drags the window, and the window took the click: pressing it moved nothing or nudged the window. The view now keeps its own clicks, as Obsidian's dialogs do, and on a phone its top controls stay clear of the notch.
- **A slideshow takes a picture named like a copy.** `![](Foto (1).jpg)`, the name a phone or a Mac gives a duplicate, turned the whole block into an error, and `![](a.png "Title")` left its slide empty. The path now runs to the line's last parenthesis and a Markdown title after it is set aside, in the note and on the published site alike (bridge 2.13.2). Obsidian's `|300` size after the alt text no longer shows up in the caption; two pictures on one line are still refused.
- **A slideshow's fullscreen view keeps to itself.** Escape and the arrow keys no longer reach Obsidian or the note behind the view, and Tab stays among the view's own controls. A picture the vault does not have shows its alt text there, as it does in the note, rather than a broken image.
- **A star or description given in fullscreen shows in the slideshow at once.** The header went on showing the picture as it was until you turned away and back, and pressing its star then undid what you had just done.
- **Long slideshows are lighter on a phone.** A filmstrip's thumbnails and a strip's or masonry's pictures are fetched and decoded as they near the screen, not all at once and at full size when the note opens.

## 1.72.1 - 2026-10-02

Two corrections to 1.72.0's settings tab. The jump line at the top is two
rows you can aim at rather than one sentence of names, and what a section
says about its feature is plain text under its heading instead of a box that
looked like one more setting.

Mobile checklist: not run; the test suite and the build covered it. What to
try first on a phone: the jump line wrapping on a narrow pane, and a
section's description under its heading.

The bridge stays at 2.13.1, protocol 7.

### Changed

- **The settings' jump line is two rows you can aim at.** It ran the four parts and every feature together as one sentence of names, some bold, some not, and read as text. The parts are now a row of their own, and the features a row of outlined chips under it, wrapping on a narrow pane.
- **A feature's description is text, not a box.** What a section says about its feature, and the AI model's notes, were drawn as settings rows with nothing to set, each in a box of its own like the settings under it. They are plain text under the heading now.

## 1.72.0 - 2026-10-02

A Bases layout that shows what is inside the notes, Reading view chosen per
base, and settings you can find your way in. Choose **Callouts &
Markierungen** as a base's layout and every callout of the notes it lists is
a card, with each note's highlights beside them. Whether a base opens its
notes for reading is now said in that base's own file. The settings are in
three parts — writing helpers, the AI model, the features — with a jump line
at the top, a **KI** pill on everything that asks the AI, and the rarely
changed details folded away. Without an AI key the AI is no longer offered
at all, Recommended weighs shared tags less and leaves out the pictures an
article already shows, slideshows can describe and star their pictures, and
every command has an icon in the mobile toolbar.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app; the test suite and the build covered it. What to try first on
a phone: the settings tab — the jump line, the folded sections, and text
fields under their names; the mobile toolbar, which should show no question
marks; a base in the callouts layout; and the description and star buttons
on a slideshow.

The bridge moves to 2.13.1, protocol 7: it draws the new economy and finance
icons on published pages. No request or response changed, so every plugin
from 1.8.0 on works with it.

### Added

- **A slideshow's pictures can be described and starred.** The two buttons Schreibstube adds to Obsidian's bar over a picture — open or write its description, and mark it as a favourite — are on slideshows too, which have no bar of Obsidian's: beside the fullscreen control for the picture in view on a stage, a filmstrip or the feature layout, following it as you step through, and in the fullscreen view of every layout. A picture described or starred elsewhere shows it the next time it comes into view.
- **Icons for economy and finance.** The icon picker has a group **Wirtschaft & Finanzen**, with 31 new icons beside the money ones it already had: currencies (euro, dollar, pound, franc, bitcoin), coins, notes and a money bag, a transfer and a card payment; an abacus, a sum, tax and refund receipts and a spreadsheet; candlestick, area and donut charts and an analytics report; a shopping cart, a till, a discount, a gift card and an insured home, world and shield. The coins, wallet, card, receipts, invoices and charts that stood under **Geschäft** moved into the new group, which leaves **Geschäft** with people, dates, contracts and law. Every icon a vault already uses keeps its name, and the new ones are drawn on the published site too (bridge 2.13.1).
- **A Bases layout for callouts and highlights.** Choose **Callouts & Markierungen** as a base's layout and it shows what is inside the notes it lists: every callout as a card of its own and each note's `==highlights==` on one card, drawn as the note draws them, in your theme. The base's filter, sort and grouping choose the notes as for any layout; the layout's settings choose the callout types, whether to show callouts, highlights or both, and whether a note opens in Reading view. A press opens the note at the callout or the highlighted line. Callouts and highlights in code, comments and properties do not count. It reads at most 500 notes and draws at most 1,000 cards, and says when a base lists more.

### Changed

- **The settings are in three parts and easier to find your way in.** The small writing helpers come first — the overlay, icon shortcodes, focus mode, the link for a new note from outside, properties, Bases in Reading view, sums and the commands that need no settings — then the AI model, then the large features: explorer, search by meaning, picture descriptions, renaming, summaries, proofreading and glossary, sync, mail, publishing and printing. A line at the top jumps to any of them. Each feature opens with one box saying what it does and which commands it brings, on one line rather than a list of its own, and every feature that asks the AI carries a **KI** pill beside its name, greyed while no key is chosen. Details rarely changed are folded under one line until opened: the publish frontmatter fields, mail's mailbox and limits, proofreading's chunking and renaming's limits. Picture descriptions and sync show only their switch while they are off. Text fields and prompts take at least half the row, and the full width on a phone, and every setting now says what it does, **Konto hinzufügen** included.
- **Without an AI key, the AI is not offered.** Renaming from the content, summaries and AI tables from a selection, proofreading, describing pictures and the picture bar's description button used to be everywhere and answer a press with "no key selected". Without a key they are now left out of the palette and the menus; **Korrektur lesen** in the review panel is greyed with a line saying where the key goes, while the glossary check works as before. The settings that need the AI stay visible but greyed, and the AI section lists what comes back with a key. Choosing one brings it all back at once.
- **Recommended weighs shared tags less.** Under a note with no links, Recommended listed every note that shared two common tags with it — a whole shelf of reading notes, ordered by when each was last touched. A note related by tags alone now needs at least one rare one, a tag no more than one note in twenty carries; beside any kind of link, tags count as before. With search by meaning on, a note known only by its tags or folder counts half as much as a place on the meaning list, and at most five such notes enter, so a note that reads alike is no longer outranked by one that is merely filed alike.
- **The print dialog's narrow margin is called Schmal.** The 15 mm choice under **Ränder** read Klein, which says small rather than narrow; it now reads Schmal, beside Standard and Breit.
- **Reading view is set for each base, not for all of them.** The switch from 1.70.0 under Bases in the settings opened the notes of every base in the vault for reading. Now each base says it for itself: right-click the base's file or its tab and tick **Notizen in Leseansicht öffnen**, or run **Base: Notizen in Leseansicht öffnen (an/aus)** while the base is open. The choice is written into the base's file as `schreibstubeReadingView: true`, so it goes wherever the base goes, and it also holds where the base is embedded in a note. A base written as a `base` code block has no file to keep it and opens its notes as before. The switch for all bases is gone: a base that should open its notes for reading is switched on by itself.

### Fixed

- **Recommended no longer offers the pictures an article already shows.** Since 1.70.0 every picture description links back to the articles its picture is in, so under an article each of its own pictures — or its description — stood at the top of Recommended, as if it were the most related thing in the vault. A picture the note itself embeds or links is now left out, whether the link graph or search by meaning found it; a note the article links is still offered.
- **Schreibstube's commands have icons in the mobile toolbar.** Every command now brings one — a printer for printing, a sigma for summing, a globe for publishing — where the toolbar's editor showed a question mark for each. The plugin looks the icon up as each command is registered, so a command added later cannot go without one.

## 1.71.0 - 2026-10-02

Print only what is marked, with page breaks set by clicking the preview,
and twice the icons, drawn on the published site too. **Auswahl drucken**
prints a passage of a note on its own — the CV inside an application — with
the note's template, to a PDF named after the passage. The icon picker goes
from 216 icons to 431, in groups for the writing itself: numbers and letters
for parts and appendices, characters, moods, places and weather, research,
media. And a `:folder:` in a published note is now drawn on the website as
the icon Obsidian shows, where it used to print as the word.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app; the test suite, the build and every print fixture against the
pinned typesetter covered it. What to try first on a phone: the icon picker
opening on all 431 icons without a stall; **Auswahl drucken** on a marked
passage, and a tap on a paragraph in the print preview, which should start
it on a new page; and a published page with a `:name:` in it.

The bridge moves to 2.13.0, protocol 7: it draws `:name:` icons on published
pages. No request or response changed, so every plugin from 1.8.0 on works
with it.

### Added

- **Print only what is marked.** Mark a passage — the CV inside a long application, one chapter of a manuscript — and run **Auswahl drucken**, from the command palette or the editor's right-click menu. The print dialog opens on the marked text alone, with the note's template, its `schreibstubePrint` values and its properties, and any template can be chosen there, **Lebenslauf** among them. Footnotes the passage uses are printed even when they are defined further down the note. The PDF is named after the note and the passage's first heading — `Bewerbung – Lebenslauf.pdf` — so it never replaces the PDF of the whole note. A `=sum(fixed)` total in the passage prints its value and stays waiting in the note until the whole note is printed.
- **Page breaks set in the print preview.** Click a paragraph, heading, list or table in the preview and it starts on a new page; a dashed line shows where, and hovering shows where a click would put one. Clicking the block again, or the margin above it, takes the break away, and **Seitenumbrüche entfernen** takes all of them. The breaks are for this print only and are not written into the note. A deck takes none, since every slide starts its own page. The pages are the same as before wherever no break was set: the marks that let a click find its paragraph set nothing, which every print fixture checks against the real typesetter.
- **Twice as many icons to choose from.** The picker for a folder's, a file's or a property's icon, and the `:shortcode:` picker in the text, go from 216 icons to 431. Eight groups are new or wider: folders that carry their own state (done, an open question, paused, a favourite); the numbers 0–9 and the letters A–Z as one circled series, for parts, acts and appendices; plain shapes, for a mark that only has to tell two things apart; revision and editing; story and characters; moods; places, with travel, weather, the time of day and animals; research; and media and publishing. The moods, the travel icons and the media icons moved out of Status and Everything else into groups of their own. Every icon a vault already uses is still there under the same name.
- **Icons in the text show on the published site.** A `:folder:` in a published note was printed on the website as the word between its colons, although the cheatsheet said it would be drawn. The bridge now draws it as the same icon Obsidian shows, inline and the size of the text, for every name the icon picker offers — in paragraphs, lists, tables, headings and callout titles, never in code or a link. A name the set does not have stays text. The page loads nothing extra: each icon is a few strokes inside the page itself. Pages already published get their icons the next time anything is published. Needs bridge 2.13.0.

## 1.70.0 - 2026-10-01

A starred picture names the article it came from, in Obsidian's own layouts.
Every picture description now carries links to the notes the picture is in,
kept current as articles change, so a base of favourites shows the article
under each picture on a card or in a table column, with no formula. A new
setting opens a note from any base in Reading view. The Picture cards layout
from 1.69.0 is gone: Obsidian's Cards now does what it did.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app; the test suite and the build covered it. What to try first on
a phone: the first launch after the update, which fills in the descriptions'
article links a hundred at a time and should not stall; a base of starred
pictures in Cards, showing the article under each picture; and, with **Open
notes from bases in Reading view** on, a tap on a card or the article link
under it, which should open the note for reading.

The bridge is unchanged at 2.12.0, protocol 7.

### Added

- **A picture's description names the articles the picture is in.** Every description note now carries `schreibstubeArticles`, links to the notes that embed or link the picture, and keeps them current as articles change, move or go. A base of starred pictures shows it in Obsidian's own layouts — as a line on a card, a column in a table — so the article is one tap away beside the picture, with no formula in the base. The description itself, other descriptions, canvases and Excalidraw drawings never count as an article. Existing descriptions get the key shortly after the update, a hundred at a time.
- **Notes opened from a base can open in Reading view.** Switch on **Open notes from bases in Reading view** under Bases in the settings, and a note opened from any base — a table row, a card, a list entry, or a link in one, such as a picture's article — opens for reading, in Obsidian's own layouts, whether the base is a file or embedded in a note. Back returns to the base. Off unless switched on.

### Removed

- **The Picture cards layout from 1.69.0.** The article now shows in Obsidian's own Cards, Table and List, which also keep their own settings and look. A base set to Picture cards no longer has that layout to draw; choose Cards in its layout menu, with `schreibstubeImage` as the image property and `schreibstubeArticles` among the properties.

## 1.69.0 - 2026-10-01

Your starred pictures lead back to the articles they came from. A base can
list the pictures you starred, but the star lives in each picture's
description note, so Obsidian's own cards opened descriptions. The new
**Picture cards** layout for Bases draws each row as its picture, names the
note the picture is in, and opens that note in Reading view; a switch in the
layout's settings opens it as any other note instead.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app; the test suite and the build covered it. What to try first on
a phone: a base of starred pictures with **Picture cards** as its layout,
where a tap on a card should open the article in Reading view and a long
press should open the card's own menu rather than Obsidian's.

The bridge is unchanged at 2.12.0, protocol 7.

### Added

- **Picture cards, a layout for Bases that opens the article a picture is in.** A base of starred pictures lists their description notes, since that is where the star is kept, and Obsidian's own cards opened the description. Choose **Picture cards** (`Bildkarten`) as the base's layout and each row shows its picture, named after the note it appears in; a press opens that note in Reading view, unless **Open articles in Reading view** is switched off in the layout's settings. A picture in several notes offers them, and one in no note opens the picture itself, with no name on its card. A long press or a right click also offers the picture and its description, where the star is taken off again. The base's filter, sort and grouping apply as they do to any layout.

## 1.68.0 - 2026-10-01

Publishing fills in what a page was missing. A note going out without a
description gets one from the AI when you publish, written into the note to
keep or change, and the new Publish property set adds every publishing key in
one step. A picture in the editor can be described, opened and starred from
the bar Obsidian shows over it, and its description now names the study or
framework a chart comes from and who made it. A printed picture takes the
width and alignment the note gives it.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app; the test suite, the build and the print compile check covered
it. What to try first on a phone: the picture bar, which Obsidian shows on a
tap and with only its `</>` there, so the two new buttons should stand before
it; a publish with a note whose description is empty; and **Insert:
frontmatter property set** offering Publish.

The bridge is unchanged at 2.12.0, protocol 7.

### Added

- **A printed picture sits where the note puts it.** A width written into an image, `![Map | 300](map.png)` or `![[map.png|300]]`, now prints at that size instead of the full text width, and never wider than the text. An alignment word before the width, or on its own, places the picture left, centre or right: `![Map | center | 300](map.png)`, as the Klartext theme shows it in the note. Neither the width nor the word is printed as part of the caption any more, and a picture that cannot be found is stood in for by its caption alone. A template places these pictures through the new `schreibstube-placement` helper, around its own `schreibstube-image`.
- **A property set for publishing.** **Insert: frontmatter property set** now offers **Publish** beside Mail, Document sync, Print and the glossary sets. It adds every key publishing uses — `published`, `title`, `date`, `description`, `slug`, `publishedAt` and `publishedUrl` — under the names mapped in the publish settings, so a vault that calls the flag `veroeffentlicht` gets `veroeffentlicht`. The flag starts unticked, so the note goes online only once you tick it; the two keys a publish run writes back start empty, and a key the note already has stays as it is. Adding the flag by hand offers the rest of the set; adding a `title` or `date` does not, since many notes carry those without being meant for the website.
- **A missing description is written by the AI when you publish.** A note published with no `description`, or an empty one, gets a sentence or two from the AI provider in the AI settings: the page goes out with it, and it is written into the note so you can change it. A description with anything in it, a single space included, is published as it is and the AI is never asked, so `description: " "` keeps a page without one. The AI is asked only after you confirm the plan, and each note has 20 seconds; a note it does not answer for in time is published without a description, the notice says how many, and the next publish asks again. Each account can switch this off under **Fehlende Beschreibungen per KI schreiben**, and without an AI key nothing is asked.
- **Describe or open a picture's description, and star it, from the picture itself.** In Live Preview, the bar Obsidian shows over a picture has two more buttons. **Open description** opens the picture's note, or, for a picture without one, **Describe picture** writes it. **Mark as favourite** sets `schreibstubeFavorite` in the description note, on and off; describing the picture again keeps it.
- **A picture's description names the study or framework it shows, and who made it.** When the model recognises a chart from a named report or a framework such as the Business Model Canvas, the note gets `schreibstubeSource` and `schreibstubeAuthor` and a line saying so. Both are left out when the model is not sure, and the author is always the work's, never a person in the picture.

## 1.67.0 - 2026-09-30

Search by meaning stops restarting Obsidian on an iPhone. The model runtime
now loads its plain build at half the memory, a phone embeds only what was
typed on it and waits while Similarity runs, and an index that could be
written only once since 1.65.0 is kept up to date again. A mail imported
from a search can bring its attachments along, and the bridge finds mail by
date on Strato again. A CSV file in the Explorer copies as a Markdown table,
and a note can decline its task count with `schreibstubeTaskCount: false`.

Mobile checklist: not run as a whole for this release. The test suite, the
build and the print compile check covered it. The iPhone memory fixes were
the reason for several changes here; what to try first on a phone is opening
Obsidian with search by meaning on and editing a note, then the Properties
controls, and a long press on a `.csv` file in the Explorer.

The bridge moves to 2.12.0 with protocol 7: importing attachments needs it,
and an older bridge imports the mail without its files and says to redeploy.

### Added

- **A CSV file copies as a Markdown table.** Right-click or long-press a `.csv` or `.tsv` file in the Explorer and choose **Copy as Markdown table**: the file becomes a table whose pipes line up in the source, with columns of numbers set flush right, and goes to the clipboard to be pasted into any note. Commas, semicolons and tabs are told apart by themselves, so a German Excel export with `1.234,50` reads right; quoted cells may hold commas, quotes and line breaks, and a title line above the header is left out. When the first row is data rather than a header, the columns are named Column 1, Column 2… A file over 1 MB, 2,000 rows or 100 columns is refused with a note saying why.
- **A note can decline its task count.** `schreibstubeTaskCount: false` in a note's frontmatter hides the task count on its row in the Explorer, for a note whose boxes are not work — a reading list, a packing list. Its tasks stay out of a pinned tag's sum as well; the note is still listed under the tag. Without the key, **Task counts** in the settings decides as before.
- "Postfach durchsuchen" can bring a mail's attachments along. Tick "Anhänge
  mitnehmen", choose the mail, and its pictures, PDFs and Office files are
  saved to the attachment folder and embedded or linked under the quoted
  text. A signature's small logos are left out. A file imported before is
  linked again rather than copied. Anything not imported is named under the
  mail: another kind of file, one over 15 MB, or files past 20 per mail or
  25 MB together. Needs bridge 2.12.0 (protocol 7); an older bridge inserts
  the mail without its files and says to redeploy.

### Changed

- **The Properties controls stack on an iPhone.** "Add property", "Add set" and "Suggest tags" stand one under the other, their icons on one line; side by side they wrapped wherever the width ran out, and the one pushed to a line of its own started a step in. On a desktop and an iPad they stay side by side.
- **Recommended lines up.** The relevance bars stand in one column down the list, also beside a picture, whose thumbnail stays at the far end. The buttons to copy an entry's link and to open it to the right sit just before the bars — under the pointer on a desktop, always on a phone — and lie over the end of a long title instead of narrowing it; the title fades out beneath them in the colour behind the list, whatever the theme.

### Fixed

- **Recommended starts right after a note in a pop-out window too.** In a note opened in a window of its own, half the window of blank space stood between the note's last line and Recommended, while the main window was fine. The editor's end-of-note padding is moved below Recommended, and in a pop-out that step never ran: an element of another window failed a type check that only elements of the main window pass. The same check stood in eleven other places that can run in a pop-out — the slideshow in a note, the flash on a revealed line, folded tasks in Reading view, the heading overlay, the Explorer moved to its own window — and each did nothing there without a word. All ask what an element can do now, and a lint rule keeps it that way.
- **A picture's description note is never a row of its own.** With **Show picture descriptions as notes** on, the Explorer search listed both a described picture and its description note, whose name is the picture's file name. The setting is gone: the tree, the search and Recommended always show the picture alone, found by its description's title, keywords and text as before, and the mark on the picture's row opens the note — a press on it used to open the picture instead, since the row took every press for a possible drag. A description note whose picture is gone is left out of the search and Recommended too; the tree still shows it, so it can be repaired.
- **On a phone, search by meaning waits while Similarity runs.** Similarity loads a language model of its own at every start; with Schreibstube's model beside it, Obsidian on an iPhone passed the memory iOS allows and restarted. Search by meaning now pauses on a phone while Similarity is switched on there, and the settings name the plugin and say what to do. The same pause beside a Pythia older than 3.9, which still ran a model of its own, is gone: Pythia asks Schreibstube for its model since 3.9. On a desktop both run. The README's new **On a phone** section says what a phone does with the model, and what it leaves to the desktop.
- **A phone embeds only what was written on it.** At every launch a phone embedded the notes that had changed while it was closed — mostly notes that arrived by sync — and loaded the model two seconds into the start, beside everything else Obsidian was loading. On an iPhone that was enough to pass the memory iOS allows. A phone now embeds only a note typed into on it; a note that changed any other way is embedded on the desktop, and its row arrives with the sync.
- **Search by meaning needs half the memory, and no longer restarts Obsidian on an iPhone.** The model runtime loaded its build for graphics-card computing, which search by meaning never uses and which takes twice the memory. With it, loading the model and embedding a few notes took an iPhone's Obsidian past the 2 GB iOS allows, and iOS restarted the app every 15 seconds, before it could even be switched off. The runtime now loads its plain build: measured with the phone's model, 740 MB at the peak where it was 1.3–1.7 GB, with the same vectors and at the same speed. An index needs no rebuild.
- **Search by meaning keeps its index up to date again.** Since 1.65.0 the index could be written once and never again: the new safe write moved the fresh file over the old one, and Obsidian refuses to move a file onto one that exists. Every later write failed with "Destination file already exists", so the catch-up at launch ended in an error and edits to notes were embedded but never saved, to be embedded again at the next launch. The old index is now moved aside first and removed once the new one is in place; if the app ends between the two, the old index is taken back at the next launch.
- **A phone no longer restarts Obsidian over and over when the model is too much for it.** When iOS ended Obsidian while search by meaning was loading or running its model on a phone — to embed an edit, a note that arrived by sync, or a search — nothing noticed, and the next launch did the same work again, so the app restarted before it could even be used to switch the plugin off. The phone now notes model work before it starts and clears the note when it ends. After two such endings in a row, it leaves the model alone: edits reach the index when the desktop sees them, a search on the phone finds by words only, and the settings say so. **Build now** tries again.
- A mail search on the date alone still came back empty after 1.66.1: Strato
  answered it with no matches, not with a refusal, so the bridge believed it.
  When the server finds nothing, the bridge now checks the newest 2000 mails
  of the folder itself, the same way it does after a refusal. The bridge log
  also gets one line per search: how many mails the folder holds, what the
  server found and what the bridge's own check found. Criteria are named in
  it, never quoted. Bridge only; the protocol is unchanged.
- One mail the server will not hand over no longer sinks a whole search.
  A mail client could not fetch one reply from Strato, and one failure
  fails the whole request for a batch of mails. The bridge now splits
  a failed batch until only that mail is left, leaves it out and returns the
  rest. The bridge log names it by its number on the server.
- A search by date goes to the mail server again, across the whole folder.
  Strato offers a way to search by "younger than so many seconds", and the
  bridge's mail library used it in place of the plain date search, which
  Strato answers with nothing. The bridge now always asks for the plain date
  search. Its own check of the newest 2000 mails stays as a safety net.

## 1.66.1 - 2026-09-30

A mail search returns mail again when the mail server will not search. Strato
refused the search and the bridge took the refusal for an empty mailbox, so
"Postfach durchsuchen" said "no messages" even for a search on the date alone.

Mobile checklist: not run; the change is in the bridge only, and the plugin
is unchanged apart from its version. The test suite covers the refused search
with a fake server; it has not yet been tried against Strato itself. What to
try first: "Postfach durchsuchen" with only a "Seit" date, which should list
every mail since that day.

The bridge moves to 2.11.1, protocol 6 unchanged.

### Fixed

- "Postfach durchsuchen" returns mail again when the mail server refuses to
  search. Until now a refused search passed for an empty mailbox: the notice
  said "no messages" even for a search on the date alone. The bridge now
  reads the newest 2000 mails itself and matches sender, recipient, subject,
  date and thread there. Only a search in the body text still depends on the
  server; when it refuses that, the notice now gives the server's reason. The
  same goes for a server that finds mails and then hands over none of them.
  Bridge only; the protocol is unchanged.

## 1.66.0 - 2026-09-30

A note prints as a presentation. The new Folien template turns the note's own
outline into slides — headings into slides and columns, a picture into a
picture slide, `> [!notes]` into speaker notes — in 16:9 or 4:3 and in a
company's colour, face and logo, and makes a slide that holds too much smaller
until it fits, naming it when it gets hard to read. The print preview now shows
every page, and `docs/CHEATSHEET.md` tells a language model how to write notes
that print as intended.

Mobile checklist: not run; the test suite, the build and the print compile
check covered it, and the slides have not been tried inside Obsidian on any
device. What to try first on a phone: print a deck with Folien — Format,
Ausrichtung and Sprechernotizen in the dialog — scroll its preview from end to
end, and time a deck of about sixty slides, which should set well inside the
compile deadline.

The bridge is unchanged at 2.11.0, protocol 6.

### Added

- **A cheatsheet to hand a language model.** `docs/CHEATSHEET.md` lists everything a note can say to Schreibstube — the presentation rules, the letter and CV templates, totals in tables, slideshows, tasks, mail, publishing, sync and glossaries — with an example for each and the mistakes to avoid. Paste it into a conversation and ask for a deck, a letter or a cost overview; the model answers with a note that works. It is checked against every release.
- **A note prints as slides.** The new **Folien** template, under "Add a template", prints a note as a presentation, one slide to a page, in 16:9 or 4:3 as the print dialog chooses. The note's own headings make the deck: `#` and `##` each start a slide and title it, a `#` with nothing under it divides the deck (and opens it, as the title slide, when it comes first), a slide has a column for each `###` heading under it — two make two columns, three make three — and a horizontal rule starts an untitled slide. A slide that holds more than fits is made smaller as a whole until it does — never cut off, never carried onto a second page. The title slide shows `subtitle` and `author` from the note or the template, and the date. The content stands centred on the slide unless **Alignment** in the print dialog, or `align: left` in the note, sets it at the left edge. Centring moves blocks, not lines: a paragraph, a list or a table stands in the middle as a whole, and its lines stay flush left. A picture shows its alt text as the caption: to its right, level with its foot, on a slide without columns, and beneath it in a column. Columns are equal unless a comment in the slide says otherwise: `<!-- columns: 1 2 -->` after a heading or on a line of its own makes a third and two thirds, and Obsidian's `%% columns: 1 2 %%` works the same; the note stays plain Markdown. A slide holding just one picture gives it all the room; `<!-- layout: image-left -->` or `image-right` sets a slide's first picture on one half and the rest on the other; a drawing is a picture on a slide like any other, captioned with its own name. `> [!notes]` callouts are speaker notes, never shown on a slide, and **Speaker notes** in the print dialog adds them on pages after the last slide. `<!-- agenda -->` fills a slide with the deck's sections. A slide made smaller than 60 % of its size is named under the preview and after printing, so a slide that wants splitting does not go unnoticed. The deck takes a company's look from three values in the template: `accent` for the colour of rules, column heads, bullets and links, `font` for the face, and `logo` for a picture at the top right of every slide and above the title on the title slide. Any template can become a deck with `schreibstubeSlides: true` in its descriptor.

### Changed

- **Recommended under a note sits further from it, and stays put.** The list
  starts 5.5em below the note's last line (it was 3em), in editing and Reading
  view alike, from one value. With the Klartext theme 2.3.1, a trailing empty
  line no longer moves it while you type.

### Fixed

- **A template picture that is not there no longer stops the print.** A `photo` or `logo` naming a file that is not in the template's folder made the whole print fail. The picture is now left out, and the print says which one was missing.
- **The print preview shows every page.** It used to stop at the first twelve, because it drew every page it showed at once and a long document on a phone would run out of memory. Now every page is there to scroll to, and only the pages near the view are drawn; a sixty-slide deck scrolls from end to end holding eight pictures at most.
- **Resizing the window no longer stutters with the Explorer open.** The
  Explorer redrew its whole tree on every resize event, once per pixel of a
  drag, to recheck how many pinned rows fit in the pane. It now measures once
  per frame and redraws only when that number changed. Measured on an empty
  note: a resize step cost twice what it costs without any plugin; now it
  costs the same.

## 1.65.0 - 2026-09-29

Search by meaning is open to other plugins. Any plugin can hand its own items
to Schreibstube — conversations, highlights, references — to be found in the
Explorer search and in Recommended beside the vault's notes. Each asks once and
nothing of it is read until you allow it. Pythia 3.9 uses the new interface;
an older Pythia is no longer found.

Mobile checklist: not run; the test suite and the build checked it. What to
try first on a phone: a Pythia conversation in the Explorer search, the consent
notice with **Not now** and its return at the next launch, **Forget** in the
settings, and a note beside a described picture in Recommended, which should
show the picture once and no description note.

The bridge is unchanged at 2.11.0, protocol 6.

### Added

- **Other plugins' sources, with your consent.** A plugin that registers a source is announced with a notice that stays until answered, with **Allow** and **Not now**, and listed under **Settings → Search by meaning → Other plugins' sources** with a switch and the number of items indexed ("not read yet" before its first listing). **Not now** asks again at the next launch; nothing is asked while search by meaning is off. Until it is allowed, nothing it lists is read or embedded; switched off, its items leave search and Recommended at once, and a refusal also deletes its index file. **Forget** clears the answer for a plugin no longer installed. Each source keeps its own index file, its items carry its own name and icon in the Explorer and in Recommended, and its own link for **Copy link**.

### Changed

- **The printing runtime is the "Typesetter" in German.** "Satzteil" is the grammar term for a part of a sentence, which made settings and notices about printing read as if they were about grammar. The download notice now names each part with its own article ("lade den Lader …") instead of the typesetter twice.
- **The API for other plugins is version 2.** Several sources at once, each with its own index, instead of one conversation source for Pythia alone; items named `<source>:<id>`; a source declares what its items are, how they are called and which icon they wear; `status()` says whether a search can answer fully, partly or not yet, instead of only whether it is switched on; `related` also takes one of a source's items and answers notes as well; a source with `changes(cursor)` is asked only for what changed since the cursor it gave last, with no reliance on clocks; `kinds()` names each kind in the singular and the plural. `ARCHITECTURE.md` has the contract.
- **The Explorer shows up to ten items from each source**, instead of ten in all, so one source whose titles match cannot push another off the list.
- **Sources take less memory.** Only an item's title, date and attached notes are kept once it is embedded, and a phone never holds a source's texts at all.
- **The conversation index moves to a file per source.** Pythia's conversations are embedded once more, on the desktop, into their new file; the old one is removed.

### Fixed

- **Recommended shows a described picture, not its description note.** Search by meaning already read a description note as its picture, but the links did not: a note sharing links or tags with a description listed the description as a note, often right beside the picture it describes, and with search by meaning off it listed only the note. The links now count the description for its picture and show the picture's card.
- **The API says when search by meaning cannot answer.** `status()` said "loading" for a failed build, paused automatic builds and a phone still waiting for the desktop's index, so another plugin's spinner never stopped. It now says `"unavailable"` for those.
- **A plugin switched on mid-session can register a source from its `onload`.** The name was checked against Obsidian's enabled plugins, which a plugin may join only after its `onload` has run, so registering there could be refused. The check now asks whether a plugin by that name is installed.
- **A source registered again while its index was being written no longer races it.** The new index waits for the old one to finish before it reads or writes their shared file.
- **A source's items reach the Explorer on a phone.** The phone reads the desktop's file for a source but never listed it, so it had no titles and showed none of its items; it now reads the titles without embedding anything.
- **A source's items are found at the same floor as notes.** A one-word search read items against a phrase's floor, so a conversation lost to a note that matched the same word less well.
- **Related conversations alone do not read the vault index.** A caller asking only for a source's items had the vault index loaded and ranked all the same.
- **A source's listing counts as indexing**, so switching search by meaning off mid-listing no longer unloads the model under it.
- **Relevance ranks alike across kinds.** Search and Recommended merged notes and conversations by their raw similarity, although the two are measured at different floors: a note barely past its own could stand above a conversation well past its own. Each is now read against its own floor before the two are merged, in the API and in the panel.
- **The API says the index changed only when it did.** `onIndexChanged` fired on every status change, a build's progress included, about once a second; a caller that searched again each time searched constantly. It now fires when what a search can find has changed, at most once a second.

## 1.64.0 - 2026-09-29

A quality review of the whole codebase: about 180 defects and improvements,
found by reading every module against the three principles and fixed with a
test each where a decision changed. Nothing new to learn; what was there now
holds under the conditions it did not — a dropped desktop connection, a hung
host, a phone with a long note open, a mail with an `<img>` in it, a folder
deleted with described pictures inside, a date in a column of sums.

Mobile checklist: not run; the test suite, the coverage floors (raised) and
the build checked it. What to try first: a long note in Recommended on a
phone, a long press on a card in the tag list, Enter and Space on a pinned
row, and a publish against a bridge on 2.11.0.

The bridge is at 2.11.0, protocol 6. A plugin on protocol 6 works with a
bridge on 5; a commit's `deleteFailed` is then read as zero.

### Changed

- **One search reads the model once.** A meaning search embeds its text once for notes and conversations, and the public API cuts a query at 1 000 characters before embedding it. A phone answers a conversation search from what it holds instead of embedding every changed conversation first.
- **A phone indexes a note when you leave it, not while you pause.** The note being written used to reach the index after thirty seconds of quiet as well, which on a phone meant loading the model of several hundred megabytes beside the editor at every pause to think, and a long writing session loaded and dropped it every few minutes until iOS ended the process. A phone now embeds the note once, when another note is opened; the desktop keeps the quiet clock, where the model lives in a worker.
- **A phone no longer reloads the model every time Obsidian comes back to the front.** The model released in the background was loaded again the moment the app returned, ahead of any need; most returns are to keep reading or writing, and each load was the memory peak that got the app ended. It is loaded when a search, an embed or the search box asks for it.
- **The Recommended panel no longer freezes the app for a long note.** A note ranks the index by its first passages, and the ranking yields to the interface as it goes, for notes and conversations alike.
- **Typing in a long note is lighter.** Task folding, task badges, icon glyphs, the glossary underline and focus mode now do work only when something they draw could have changed, and none of them reads a note above the live limit.
- **Frontmatter closed with `...` is recognised everywhere.** Sync, publish, mail, keyword and plain-text readers each had their own frontmatter rule; one shared reader accepts `---` or `...`, trailing blanks on the fence lines and an empty block.
- **Every row of the file pane answers the keyboard.** Bookmarks, the pinned block and the latest list take Enter and Space and carry a role; the heading stack's rows and a slideshow's fullscreen view can be used from the keyboard, and the fullscreen view announces itself as a dialogue and hands the focus back when it closes.
- **The "Updated externally" list is no longer recomputed on every keystroke.** It changes only when a file appears, goes or moves, or a source's sync record changes.
- **Publishing commands no longer overlap.** Preview, publish and "Open the website" wait for each other; a second command while one runs is told so, and the plan dialog holds the guard until it is answered. Two prints, or two "Describe pictures", cannot run at once either.
- **A bridge switched in the settings mid-session is asked afresh**, for mail and for publishing, instead of being believed to be the one asked before.
- **The settings report of search by meaning is redrawn at most every five seconds while a build runs**; the status line still moves every second.
- **The layout check of a print template says what a print cannot read** rather than forbidding it, and names the line; the job's own file system, which holds only the template's files, is what keeps a path inside it.
- **Wording.** The icon group of houses and buildings is "Real estate", not "Property"; the review card badge for capitalisation is "Groß-/Kleinschreibung", not "Schreibweise"; the same drawn fence is a "diagram" in every English string and a "Visualisierung" in every German one; a Pythia conversation is a "Gespräch" throughout; a slideshow is a "Diaschau" throughout; the AI settings name every command the shared model serves; the custom model field no longer suggests a retired identifier.
- **`src/services/` holds decisions only, and a lint rule keeps it so.** The five network clients, the bootstrap, the glossary registry, the reading navigator, the overlay wiring and the four LLM request runners took an `App`, a view or `requestUrl` while living among the pure modules; they moved to `src/platform/`, and an import of `obsidian`, `ui/`, `controllers/` or `platform/` under `src/services/` is now a lint error.
- **The coverage floors rose** to 90 / 88 / 89 / 85 (lines, functions, statements, branches), measured 93 / 92 / 92 / 88 after this review; `noImplicitReturns`, `isolatedModules` and `noUnusedLocals` are on, and `no-base-to-string` is a lint error.

### Fixed

- **Dropped desktop connections are retried.** A publish or mail request that failed with a Chromium `net::ERR_…` code (connection reset, timed out, DNS, offline) was given up on at once; it is now retried like any other dropped connection.
- **A folder move or delete no longer orphans the descriptions of the pictures inside it.** Renaming or deleting a folder re-links, renames or trashes the description notes of every picture under it; deleting a folder from the pane takes those notes along, and the pane's pairing of pictures and notes is refreshed at once.
- **A mailed `<img>` cannot act as a tracking pixel.** Raw HTML tags in a reply merged into a note are written as `&lt;`, which shows the same and loads nothing; an address in angle brackets stays as written.
- **A mail header cannot be smuggled through an address or subject.** A line break or control character anywhere in a recipient, sender or subject is refused before the bridge sees it.
- **Mail answers are bounded and checked.** A search is read up to 200 messages, 400 000 characters of text, 500-character headers and 50 references; a Message-ID or date that is not one is dropped, and a send answer with a malformed Message-ID or send time is refused.
- **A private source that answers with a web page is refused.** With a GitHub token, any non-JSON content type was pasted into the note as the document; the same Markdown allowlist now applies with and without a token, and the size limit counts the bytes the server declares.
- **A bridge cannot hand the plugin a `javascript:` or `file:` site address.** Target, plan and summary URLs must be http(s) or are blanked, and "Open the website" refuses anything that is not a web address.
- **A search typed while the index was still being read no longer starts a full build** of an index that was already finished, on any backend.
- **The index file is written beside itself and renamed into place**, so an app ended mid-write leaves the last whole index rather than a torn one that had to be rebuilt.
- **A note edited on the phone and then on the desktop answers with the desktop's version** even when the phone's clock runs ahead; the two clocks are no longer compared.
- **Closing Obsidian during a build no longer reports that build as failed**, and the status line says in your language when the model could not be downloaded offline or did not answer in time.
- **A finished index is shown as ready while automatic builds are paused**, and a note whose reading failed is counted as failed, not reused.
- **Sums: a date such as `2026-09-29` is no longer read as the amount 2026**, and `=min` and `=max` over very many rows no longer fail.
- **Printing.** `2 * 3 * 4` prints as written and a `*` inside a code span no longer closes emphasis; an empty properties block no longer prints as two rules; a property named like a Typst word (`in`, `none`, `for`) no longer stops the print; image and link targets written `<with spaces>` print; a task ticked `[-]` or `[/]` draws a done box as the ribbon counts it; a callout kind such as `[!my-note]` is a callout; a table without its outer pipes is a table; a diagram's size is read from its root `<svg>` tag only; whether a PDF beside the note is an earlier print is decided without decoding the whole file.
- **Heading stack: a `#` comment in the properties no longer appears as the note's first heading.**
- **A plain-text mail keeps every line of a code block.** Inside a fenced block, any line that looked like a fence was dropped; only the block's own opener and closer are now removed. A heading such as `# C#` keeps its hash, in mail and as a published note's title.
- **PDF passages are inserted as text.** A passage that begins like a list item, a heading or a quote, or holds `[[`, `%%` or `<!--`, no longer turns into markup.
- **Picture keywords become proper tags.** "Küche & Bad" became `Küche-&-Bad`; keywords are normalised the way tag suggestions are, and each is written once.
- **A synced title that starts like a date is quoted**, so YAML does not read `2026-09-17 Protokoll` or `0x1F` as a date or a number; an emptied `title: ""` no longer blocks the title from being written.
- **A check interval has to be a whole number.** "Alle 1,5 Stunden" was silently read as one hour; it is refused with a reason, and a phrase cron cannot state (every 90 minutes) is shown without a misleading cron. The scheduler no longer walks a rare schedule minute by minute.
- **A proofread that failed entirely says why**, carrying the first error, so a refused key or an unreachable host can be fixed; the glossary check's messages and the print's "the compiler gave no answer" follow the interface language.
- **Explorer menu actions and background work that fail say so.** A move, rename, binding or delete that failed after the menu closed, a scheduled or catch-up poll, a sync record written after a rename — each used to vanish as an unhandled error; each is now logged and reported. "Copy path for Schreibstube" is offered once in the pane's folder menu, not twice.
- **Explorer.** A file name is judged by the bytes a filesystem counts, so a long name of umlauts is refused before the vault refuses it; moving into a folder that holds the same name in another letter case is refused before the move; a failed write of icons or pins is retried on its own with growing waits; a long press whose row was redrawn under the finger no longer opens a menu; a publication mark whose date cannot be read no longer shows "Invalid Date"; the "more matches" note and the folder counts read correctly for one; a closed pane no longer renders into its detached tree.
- **Notes in the tag list can open their menu with a long press on a phone.**
- **The mailbox search no longer closes on Enter with an empty form**; it says that at least one field is needed.
- **An unreachable mail bridge is no longer called too old.** When the bridge cannot be asked whether it takes pictures, the mail says so and sends diagrams as text; only a bridge that answers with an old protocol is reported as needing a redeploy.
- **Mail, publish and the AI commands speak the interface language everywhere**, including the mail token label, a Message-ID that could not be written, replies merged without their ids, the slug-collision notice and the glossary card notes. "Rename doc with AI" on a short note says the note is too short instead of doing nothing.
- **Side-pane link mode leaves modifier and middle clicks to Obsidian**, so Cmd/Ctrl-click and middle-click still open a tab or window.
- **Inserting a PDF summary checks the note is still in front** rather than writing the passages into another note.
- **A picture description's folder is created with every missing parent**, as the print output folder always was.
- **Copying anything says when the clipboard refused**, for the new-doc link, a bridge setup block and a selection's total alike; an account name with a line break can no longer break the setup block.
- **Manually chosen glossaries follow a renamed note** in the review sidebar, and the review panel keeps its scroll position when a suggestion is accepted.
- **The typesetter's download notice names the part being fetched in the reader's language**, a worker reply that is not one fails the print with a clear error, and a second print started during the download hears its progress too.
- **Text to table: a cell the model answered with a list or an object is written as JSON**, never as `[object Object]`.
- **Reading-view scroll handlers are released when a note closes**, not at unload.
- **Data.json keys named `__proto__`, `constructor` or `prototype` are ignored** when sync state and publish runs are read or merged.
- **Tooling.** A release is tagged on the commit it was built from; CI audits the plugin's runtime dependency as well as the bridge's, and every job has a time limit; the typesetter fetch has a deadline and a size cap and the print-compile check a deadline per fixture; a trace inside unmapped code answers "not in map" instead of the wrong line; the example builder runs from any directory and is `npm run build:print-examples`; the coverage run gets the same dependency guard as the plain run.

### Bridge 2.11.0

- **A page the host would not delete is tried again.** A commit reports `deleteFailed` beside `deleted`, keeps the file in the manifest and logs why, so the next publish removes it instead of forgetting it; the plugin's notice says so.
- **A commit records only what is on the host.** An asset the plugin never managed to upload refuses the commit with `assets_missing`, naming the file; running the plan again asks for it.
- **Uploaded pictures are what their name says.** An SVG is checked as the tab icon is, and a PNG or JPEG has to begin like one; otherwise the upload is refused.
- **A hung SFTP request no longer blocks the target.** Every SFTP operation and every publish request has a deadline, the connection is closed when one runs out, and the server is pinged so a dead line is noticed within the minute.
- **A send whose connection dropped is reported as unconfirmed.** The bridge now recognises the mail library's real "connection closed unexpectedly", so the plugin says "check Sent" rather than "failed" and the mail is not sent twice.
- **Publish diagnostics say when the web root is missing**, and quote only a host key mismatch word for word; other SFTP failures are summarised for the plugin with the detail in the bridge's log. Mail diagnostics answer each protocol under its own deadline.
- **Stricter checks on a send and a search.** Recipients are parsed as the envelope reads them and one without an address is refused; subject, In-Reply-To and References are bounded; a search's `references` and `mailbox` are checked too; a target named `constructor` is unknown, not an object.
- **Configuration is checked harder at start:** a publish key that is not a private key, a port outside 1–65535 or a number not written in decimal digits refuses to boot, naming the variable.
- **Reading a request body counts against its deadline**, the bridge logs why a Sent copy was not filed, and the image installs dependencies without their install scripts.

## 1.63.0 - 2026-09-29

Printing works with Pythia. A note whose passages link to Pythia conversations
can print each linked passage highlighted, with the conversation's summary as a
footnote, and the print dialog can update outdated or missing summaries first.
It needs Pythia 3.8 or later, switched on; without it nothing in the dialog
changes.

Mobile checklist: not run, and the feature has not been tried in the Obsidian
app on desktop either; the test suite and the build checked it. What to try
first: a note with Pythia links, the footnotes toggle in the preview, Update
with the dialog closed while it runs, and the quick print.

The bridge is unchanged at 2.10.0.

### Added

- **Pythia's summaries as footnotes when printing.** With Pythia 3.8 or later switched on, a note that links passages to Pythia conversations offers "Pythia-Zusammenfassungen als Fußnoten" in the print dialog, on by default: each linked passage prints highlighted, with its conversation's summary as a footnote. The quick print does the same. A button beside it updates outdated or missing summaries on request (each is a model call in Pythia), shows its progress, and stops when the dialog closes. The note itself is never changed; if Pythia does not hand over a usable copy, the note prints without the footnotes and says so.

## 1.62.1 - 2026-09-29

Corrections to 1.62.0's search. `sync:` typed on its own now lists every synced
note, as 1.62.0 said it would; it kept the tree on screen instead. A second
prefix may follow it, `sync: pfad:Kunden` or `sync: #offen`. The small line such
as "Text only" above results narrowed by a prefix is gone, since the box already
says it.

Mobile checklist: not run, and the fix has not been tried in the Obsidian app on
desktop either; the test suite and the build checked it. What to try first:
`sync:` alone, then with a word and with a second prefix, with bookmarks and a
pinned tag in the pane.

The bridge is unchanged at 2.10.0.

### Changed

- **No label above results narrowed by a prefix.** A search starting with `tag:`, `text:`, `sync:` or another prefix put a small line such as "Text only" above its results. The prefix is already in the box, so the line said it twice and is gone.

### Fixed

- **`sync:` on its own lists the synced notes.** Typing `sync:` with nothing after it kept the tree on screen, because the search took a prefix without a word for one still being typed; it now lists every synced note, as it was meant to, and bookmarks and pinned tags leave the list. A second prefix after it works too: `sync: pfad:Kunden` lists the synced notes in that folder, `sync: #offen` those with the tag, and while that second prefix is still being typed the synced notes stay listed.

## 1.62.0 - 2026-09-29

The Explorer's box is now a search, and it says so. **Explorer: search** puts
the cursor in it from anywhere, opening the pane first if it is shut, and
`sync:` in the box lists every note bound to a source, however old, folder by
folder. A picture or PDF with a description shows a small sparkle that opens
the description note. Rows now show no file extension by default, for every
kind of file; **Show file extensions** in the settings brings whole names back,
which is worth doing in a folder that holds `photo.png` beside `photo.jpg`.
Dragging something from the tree onto a folder in the Pinned section moves it
there.

Mobile checklist: not run. None of this has been tried in the Obsidian app on
desktop or on a phone; the test suite and the build checked it. What to try
first: drag a file from the tree onto a pinned folder, with a finger as well as
a mouse; type `sync:` alone and then with a word after it; the sparkle on a described
picture, pressed and long-pressed; the extension setting on and off, including a
rename; and the new command from the palette with the pane closed.

The bridge is unchanged at 2.10.0.

### Added

- **A command that puts the cursor in the explorer's search.** **Explorer: search** opens the pane if it is closed, moves the cursor into the box and selects what was typed before, so it works from a hotkey anywhere in the vault.
- **`sync:` in the explorer search lists the synced notes.** Type `sync:` (or `synced:`, `synchron:`) and the search shows every note bound to a source, not only the recent ones, sorted folder by folder with each note's folder beneath its name. Words after it narrow the list, as in `sync: angebot`.
- **A picture with a description says so, and leads to it.** A picture or PDF whose description note exists shows a small sparkle after its name, in the tree, in the pinned block and in search results. Hovering it shows the title the description gave the file, and pressing it opens the description note (a modifier press opens it in a new tab). The note itself stays folded into its picture in the tree as before.

### Changed

- **The explorer's box is called a search.** It was labelled a filter, from when it matched file names only. It reads a note's text, finds notes by meaning, lists synced notes and takes prefixes, so its placeholder now reads "Search the vault…", the clear button says "Clear the search", and the settings and the README use the same word. Its results still replace the tree while it has text.
- **One rule for file extensions, and a setting for it.** The explorer hid the extension of notes, SVG pictures, Excalidraw drawings and bases but showed it on every other file, so a `.png` read differently from a drawing for no reason a person could see. Every file now shows its name without the extension, and the icon says what it is. **Show file extensions** in the settings, off by default, brings the whole name back. Renaming edits the name without its extension either way. If you keep `photo.png` beside `photo.jpg`, switch the setting on: the two now read alike otherwise.

### Fixed

- **A pinned folder takes a drop.** Dragging a file or a folder from the tree onto a folder in the Pinned section now moves it into that folder. The pinned block sits above the tree, outside the area the drag looked at, so only folders in the tree itself could be aimed at.

## 1.61.0 - 2026-09-28

Tags can be suggested for a note. **Suggest tags**, beside **Add set** in the
Properties view or in the command palette, lists the tags the related notes
agree on, the keywords a paper states about itself and, on request, what the
AI model reads into the text. Tick the ones you want and they are added to the
note's `tags`. Suggestions use the vault's spelling of a tag where there is one,
and a tag the vault does not have yet is marked as new.

Mobile checklist: not run, and the feature has not been tried in the Obsidian
app on desktop either; the test suite and the build checked it. What to try
first: the Suggest tags control under Add set, on a phone as well; the dialog
on first use with search by meaning on, which should open at once and fill in;
a paper with a Keywords line; and Ask AI with the provider set.

The bridge is unchanged at 2.10.0.

### Added

- **Suggest tags.** A **Suggest tags** control beside **Add set** at the foot of the Properties view, and **Insert: suggested tags** in the command palette, list tags the note could carry. Tick them and they are added to the note's `tags`, keeping every tag already there. The list has three sections. **From related notes**: the tags the notes in Recommended agree on. **Stated by the note**: the keywords a paper names itself, from a `Keywords:` line, `Index Terms`, a keywords heading or a reference manager's `keywords` key. **From the content**: tags from the AI model, asked only when you press **Ask AI**, since that sends the beginning of the note to the provider. Every suggestion uses the vault's spelling of a tag where one exists, and a tag the vault does not have yet is marked **new**. The dialog opens at once and fills in as the related notes are read, and **Settings → Properties → Suggest tags beside Add property** hides the control for anyone who prefers the command.

## 1.60.0 - 2026-09-28

New doc can be started from outside Obsidian: the link
`obsidian://schreibstube-new-doc` runs it, so a new note can sit on a keyboard
shortcut of the system's, the Shortcuts app, Raycast, Alfred or an iPhone's
Action Button, whether Obsidian is in front, behind or closed. Settings copy
the link for your vault, and the README walks through the setup. A new doc in
a full-screen window now gets lines two thirds of the window wide, and typing
`/frontmatter` finds the property sets, your own among them.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app either; the test suite and the build checked it. What to try
first: the link with Obsidian closed, which is the start-up case, and on a
phone from a Shortcuts action; New doc in a full-screen window in both editing
and reading view; `/frontmatter` in a note with the Slash commands plugin on.

The bridge is unchanged at 2.10.0.

### Added

- **New doc from outside Obsidian.** The link `obsidian://schreibstube-new-doc` runs **New doc**, so a new note can sit on a keyboard shortcut of the system's, which works whether Obsidian is in front, behind or closed. **Settings → Schreibstube → Focus mode** copies the link for your vault, and the README walks through putting it on a shortcut with the Shortcuts app, Raycast, Alfred, an iPhone's Action Button or Back Tap, Windows and Linux. The link carries nothing but the vault, so no web page can choose what goes into the note.

### Changed

- **A new doc in a full-screen window gets lines two thirds of the window wide.** Obsidian's readable line length leaves a thin 700 px column in the middle of a full-screen window, and without it a line runs the width of the screen. **New doc** now gives its note lines two thirds of the window wide while that window fills the screen, full screen or maximised, whether readable line length is on or off. As with the Recommended footer, this is for the first opening only; opened again later, the note has the usual width.

- **`/frontmatter` finds the property sets.** The command is now called **Insert: frontmatter property set**, so typing `/frontmatter` in a note (with Obsidian's Slash commands plugin on) or "frontmatter" in the command palette opens the set picker. It lists Schreibstube's sets and every set in your **Property set folder**. Hotkeys assigned to the command keep working.

## 1.59.0 - 2026-09-28

Recommended says how relevant each entry is. Three bars at the end of an entry
show whether it is highly relevant, relevant or loosely related, pointing at
them gives every reason in words, and the similarity is shown as a percentage.
A Pythia conversation you attached a note to is now recommended beside that
note like a link (with Pythia 3.5.0), conversations are recommended as readily
as notes, and a shared folder alone no longer puts a note on the list. The
Explorer's filter answers Escape, Enter and the down arrow and reads `#tag` as
a tag search, and Recommended follows a renamed note and keeps its place.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app either; the test suite and the build checked it. What to try
first: the relevance bars in the sidebar and under a note at phone width, the
Explorer filter's field on a phone (no capitalisation or autocorrect), and a
note with a conversation attached to it in Pythia.

The bridge is unchanged at 2.10.0.

### Added

- **Recommended says how relevant each entry is.** Three bars at the end of every entry show whether it is highly relevant, relevant or loosely related, and pointing at them lists every reason in words. The level comes from what put the entry on the list, not from its place in it: a link, or a note attached to a conversation, counts as high; a shared link or being listed together is strong; a shared tag is a hint; similar content is read against the levels the language model was measured at. The line under a title now gives the similarity as a percentage, "78% similar in meaning".
- **A conversation in Pythia that a note was attached to is recommended beside that note.** Attaching a note to a conversation says what writing a link says, so the conversation now stands with the notes the note links, marked "attached in the conversation". This needs a Pythia version that passes the attached notes along.
- **The Explorer's filter answers the keyboard.** Escape clears it, Enter opens the best match, and the down arrow moves from the field into the list. `#objekt` searches tags, as `tag:objekt` does, and a filter narrowed with `tag:`, `path:`, `name:` or `text:` now says so above its results. Hovering the field lists the prefixes, and a screen reader hears how many files matched.
- **Recommended can stay on one note.** A pin in the panel's header keeps the list on the note it shows, and pressing it again lets the panel follow the open note. The panel's heading opens the note it names, and a middle click on an entry opens it in a new tab.

### Changed

- **Recommended no longer lists notes only because they share a folder.** A shared folder still puts two related notes in order, but on its own it no longer puts a note on the list: it filled the list with a note's whole folder, ahead of notes that actually read alike.
- **Pythia conversations are recommended as readily as notes.** A conversation had to be more alike than a note to be recommended, because its text is compared in larger pieces, which score lower. Beside a note it now has to clear a lower bar of its own, measured so that conversations pass as often as notes do.

### Fixed

- **Recommended holds conversations from Pythia that are new.** The panel read Pythia's conversations only as they were when the Explorer's filter last searched them, so anything said in Pythia since then was never recommended. On a desktop, the panel now brings them up to date in the background, and the next list holds them. A phone still reads what the desktop stored.
- **The Explorer's filter finds notes by their title right after the vault opens.** A note searched for before Obsidian had finished reading it was remembered without its title, aliases and tags, and stayed findable only by its file name until it was edited.
- **A filter no longer leaves hidden rows selected.** Files the filter no longer shows drop out of the selection, so a delete of "the selection" acts only on rows that are on screen. A new filter also starts its list at the top, a file deleted a moment ago is no longer counted among the held-back matches, and a phone no longer capitalises or autocorrects what is typed into the field.
- **Recommended follows a renamed note.** Renaming or moving the note the panel showed emptied the list and left the old name in the heading. Deleting it now returns the panel to the open note, and opening a picture or a PDF leaves the list on the last note.
- **Recommended shows a new link at once and keeps its place.** The panel redrew before Obsidian had resolved the note's links, so a link just written appeared only after the next edit. It no longer redraws when nothing changed, keeps its scroll position and keyboard focus when it does, and does no work while it is hidden.
- **Recommended ranks linked notes more accurately.** A note that links to itself no longer counts that link as one it shares. A canvas that holds many notes no longer makes all of them close relatives. Tags that differ only in case or in how an umlaut was typed now match, a note deleted a moment ago no longer relates the notes it linked, and an entry shows first the reason that counted most for it.

## 1.58.0 - 2026-09-28

Amounts in a note now add up. Select lines with amounts and the status bar
shows their total; in a table, a cell holding `=sum`, `=avg`, `=median`,
`=count`, `=min` or `=max` shows that result of the cells above it, in Reading
view and in every note that is mailed, published or printed. `=sum(fixed)`
keeps the result a note had when it first left the vault, so a later print
says what the recipient got. Totals in several currencies can be converted at
the European Central Bank's daily rates — the one new network request, off
until it is switched on. A note made with the new-note command opens without
the Recommended footer, and a delete in the Explorer no longer brings rows
back while their files are still on the way to the trash.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app either; the test suite and the build checked it. What to try
first: the budget table from the README in Reading view, a selection of a few
amounts on a desktop (the status bar) and on a phone (**Sum selection**), and
a mail of a note with `=sum(fixed)`, then the cell afterwards.

The bridge is unchanged at 2.10.0.

### Added

- **The total of a selection.** With two or more amounts selected, the status bar shows `∑ 320 € · 2 amounts`; a click copies the total. Each line counts once, with its amount in a currency or else its last number, so `2 × Milch 1,50 €` costs 1,50 €. Selected table rows count, their header row does not, and selected prose with a year or a chapter number in it shows no total. A phone has no status bar: there the **Sum selection** command and **Copy sum** in the editor's menu give it.
- **Formulas in a table.** `=sum`, `=avg`, `=median`, `=count`, `=min` and `=max`, alone in a cell, work on the cells above in the same column, back to the header. Reading view shows the result with the formula on hover; a mailed, published or printed note carries the result in place of the formula. Other formulas above are not counted again. A cell without an amount is left out and the result says so; an amount in quotes is left out on purpose. The editor itself still shows the formula as written.
- **Results that stay: `=sum(fixed)`.** Once a note has been mailed, published or printed, each `(fixed)` result is written into its cell at the value that left — `=sum(fixed: 320 €)` — even when the note was edited while the upload or the PDF was being made. **Freeze doc totals** does it by hand. When the amounts change later, Reading view says what the result would be now.
- **Sums and formulas settings.** **Number format** decides how an ambiguous number such as `1.234` is read and how results are written; Automatic follows Obsidian's language. **Default currency** is the one numbers without a currency count in. **Convert currencies** converts totals in several currencies into it at the European Central Bank's daily rates, fetched from ecb.europa.eu when a total needs them, at most twice a day; without rates a sum is given per currency, `300 € + 20 $`. **Update exchange rates** fetches them at once.

### Changed

- **A new note opens without the Recommended footer.** The note the new-note command makes is empty, and the footer sat right under the cursor with nothing to recommend. It stays away while you write in that window, through a rename and a switch to Reading view, and is back as usual when the note is opened again.

### Fixed

- **Deleted rows stay deleted while they are being trashed.** Deleting many rows at once, or deleting on a slow volume, brought rows back for a moment while their files were still on the way to the trash.
- **Undo never brings back the wrong file.** A delete offered an undo when the entry it found in the trash was a namesake a sync client had put there during the delete; the undo would have moved that file onto the deleted note's place. The entry is now checked to be the file that was deleted.

## 1.57.0 - 2026-09-27

A note's diagrams now leave the vault as the pictures they are in it. A
published site shows a Vizardry canvas as the picture Obsidian draws, where it
used to show the canvas's source text, and a mail carries its Vizardry canvases
and Mermaid charts as attached pictures, each named in the text where it stood.
Whatever cannot be drawn goes as its source as before, and the publish says how
many did — the mail dialog says so before Send, since a mail cannot be taken
back. Printed notes already carried Vizardry canvases; with Vizardry 0.71.2
they are no longer cut off at the left, and their size no longer depends on
the window's.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app either. The test suite and the build checked it, and the capture
was checked in Chrome against all 29 of Vizardry's example canvases. What to try
first on a phone: publishing a note with a canvas twice in a row (the second
should not draw again), and a mail with two diagrams.

The bridge moves to 2.10.0 and its protocol to 5: a send may carry pictures.
Publishing needs nothing new from it, and bridge 2.9.0 still sends and
publishes for this release — its mails carry diagrams as source text, which the
dialog says, and the plugin says the bridge is behind.

### Added

- **A published page shows a Vizardry canvas as a picture.** The canvas is drawn in Obsidian before the upload and travels as one more picture; a canvas with several panels shows each of them, described by the canvas's title. The note in the vault is not changed. A canvas that cannot be drawn — Vizardry is not installed, say — or that loses a panel is published as its source, and a notice says how many were. A canvas inside `%%…%%` is never drawn, because that would publish what the comment hides. An unchanged canvas keeps its picture's address, so its page is not written again, and within a session it is drawn only once.
- **A mail carries its diagrams as attached pictures.** Vizardry canvases and Mermaid charts are drawn before the send dialog opens and attached as PNG files. The text names each one where it stood, "[Figure 1: SWOT — attached: figure-1.png]", and the dialog lists the attachments. A diagram that cannot be drawn, or would pass the bridge's limits of 10 pictures, 4 MB each and 10 MB together, goes as its source text, and the dialog says so before Send. This needs bridge 2.10.0; an older bridge gets the diagrams as source text, never a mail pointing at pictures it does not carry.

## 1.56.0 - 2026-09-27

The Lebenslauf template now sets a CV the way iA Writer does, measured line for
line against the same CV exported from it: tighter lists, looser running text,
fixed steps around the headings, and no employer line running into its title.
Fira Sans Condensed comes with the typesetter for its headings, so the first
print after the update fetches two more font files. A copy of the template
already in the vault is not changed; replace its template.typ and its
schreibstubePage line to take the new version.

Mobile checklist: not run. The template was checked in the Obsidian app on
Linux desktop: added fresh, added a second time into the same folder, and a CV
printed with it. What to try first on a phone: the first print after the update
and a CV with a photo.

The bridge is unchanged at 2.9.0.

### Changed

- **The Lebenslauf template sets a CV the way iA Writer does.** Its spacing is measured against the same CV exported from iA Writer and matches it: lines in a list 12.8 pt apart and items 13.6 pt, running text 14.4 pt, fixed steps around every heading. A role's employer line no longer runs into its title, and a page no longer ends on a title whose bullets start the next one. The photo sits beside the name at 77 pt with rounded corners, the contact entries are spaced around their dots, and the PDF carries the name as title and author.
- **Adding a template into a folder that already has it says how to update it.** The copy is still left alone, and the notice now says to replace its `template.typ`, or to rename the folder and add the template again.
- **Fira Sans Condensed comes with the typesetter.** The Lebenslauf headings are set in its semibold and bold, so they no longer fall back to the normal width. The first print on a device downloads about 35 MB rather than 34.

## 1.55.0 - 2026-09-27

Printing looks like the Klartext theme. The built-in Standard template sets the
text in JetBrains Mono and the headings in Fira Sans, with the theme's faint
marks, thin rules and frameless code; the print dialog can set the text in Fira
Sans instead. Both faces come with the typesetter, pinned like the compiler,
so the first print on a device downloads about 34 MB rather than 30. Standard is
always the built-in template and is no longer copied into the vault. The
converter keeps more of what a note wrote: hard line breaks, setext headings,
indented code, reference links, footnotes over several lines, sub- and
superscript, and math, printed as written. Adding a template works again: a
pick in the template or folder list used to be lost. Recommended entries carry
an icon and two actions and fold under their heading, and Pythia's
conversations in the Explorer's results are a section of their own.

Mobile checklist: not run. Printing, the dialog's text font and adding a
template were checked in the Obsidian app on Linux desktop. What to try first on
a phone: the first print after the update (it fetches nine new font files),
Standard in both text fonts, and adding the Lebenslauf template.

The bridge is unchanged at 2.9.0.

### Changed

- **Recommended entries say what they are with an icon, not a number.** The Explorer's icon for a file, Pythia's mark for a conversation, in the column where the rank stood; the order is still the ranking. The numbers a theme draws in front of a numbered list, Klartext's among them, no longer appear beside them either.
- **Two buttons on a Recommended entry.** Under the pointer, one copies the entry's Obsidian URL (a conversation's is Pythia's link to it) and the other opens a file in a pane to the right. They sit at the entry's far end and are always shown on a phone.
- **Recommended under a note folds, counts in a pill, and is set smaller.** A press on its heading folds the list away until you move to another note. The count is drawn in the pill the Explorer uses for tasks, and the entries take the sidebar's size rather than the note's.
- **Pythia's conversations in the Explorer's results are a section like the others.** Under a filter they used to sit under a small heading of their own. They now have the header every section has, named **Unterhaltungen**: a chevron to fold them, two speech bubbles, the label in capitals and the rule running to the edge, with the count on the icon while folded. Each conversation carries Pythia's mark, as it does in Recommended.
- **The Standard print template looks like the Klartext theme.** The text is set in JetBrains Mono and ragged right, headings, table headers and callout labels in Fira Sans. Bullets are faint dashes and numbers stand without a dot. Quotes carry a thin bar, callouts a coloured bar and a small capital label, code sits between two hairlines under a `</> language` header, and tables have a grey header row and a hairline grid. Links keep the text's colour with a dotted rule, which still reads on a printer without colour. The foot of each page names the note beside the page number.
- **The print dialog chooses the text font.** **Schrift des Textes** sets the Standard template's text and page foot in JetBrains Mono or Fira Sans; headings, tables and code stay as they are. Like the dialog's other choices it holds for one print, starting from the note's own `schreibstubePrint: { monospace: false }` when it has one. Templates that do not read it do not show the row.
- **Standard is always the built-in template.** It is part of the plugin and cannot be deleted. **Vorlage anlegen** no longer offers it for copying, and a vault template called Standard no longer prints in its place; a copy made earlier stays an ordinary template, reached by its folder path.
- **Fira Sans and JetBrains Mono come with the typesetter.** Both are fetched once with it, pinned by hash like the compiler, about 3.4 MB more. The letter template prints in Fira Sans without a `fonts/` folder now.
- **A task's box stands where the bullet would.** Printed task lists drew a bullet and then the box. The box is the marker now, in every template; a numbered task keeps its number.

### Fixed

- **Adding a print template works again.** Picking Brief or Lebenslauf in **Vorlage anlegen** closed the list and did nothing, and so did picking the folder after it. Obsidian closes a list before it reports the choice, and the close was taken for a cancel. The same happened to a Yes in the print command's questions (switch printing on, replace the PDF) and to choosing among several PDFs. A close now counts as a cancel only if no choice follows it.
- **A printed footnote keeps a space after its number.** In the Standard template the number sat against the first word.
- **The print dialog keeps its buttons on screen.** Its page preview was sized on its own, and with the page count and a few warnings around it the dialog grew taller than the window allows and put Print below its bottom edge. The preview now takes the room that is left and scrolls its pages; a long list of warnings scrolls in its own box.
- **Printing keeps what the note wrote.** A line ending in two spaces or a backslash keeps its break. A heading underlined with `===` or `---` prints as a heading, not as the text and a row of signs. A third list level stays at its own depth. Code indented four spaces prints as code. Reference-style links (`[text][label]`) are links, and their definition lines are not printed. A footnote written over indented lines carries its text, which used to land in the body. H<sub>2</sub>O and mc<sup>2</sup> keep their sub- and superscript.
- **Math prints as it was written.** A formula used to lose its backslashes (`\int` printed as "int"). It now prints as its source in the code face, and the dialog says so: the note's TeX cannot be typeset on a device without a network.
- **Recommended under a note is as wide as the note.** It shrank to the length of its longest title, and with "Readable line length" off it stayed narrow and centred under text running the full width of the pane. It now takes the width of the text column in both views, whatever that setting says. In Reading view its entries also no longer sit a list indent further right than while editing.

## 1.54.0 - 2026-09-27

Search by meaning moves to transformers 4. The newer runtime embeds a note to
slightly different numbers than the old one, so every entry now records the
runtime that made it, and the desktop rebuilds the index once after the update
instead of ranking old and new entries against each other. Until the rebuild
reaches a note, its old entry keeps answering, so Recommended and the Explorer
filter are never empty in between. Pythia's old index is no longer copied in:
Pythia runs no model of its own any more and removes those files itself.
Recommended under a note now starts where the note ends while editing, not
half a screen below it.

Mobile checklist: not run, and the new runtime has not been tried in the
Obsidian app on desktop either; the test suite and the build checked it. What
to try first: that the desktop rebuilds the index once and Recommended still
answers meanwhile, that a phone answers from the old index until the desktop
has written the new one, and Recommended under a note while editing, with and
without backlinks shown in the document.

The bridge is unchanged at 2.9.0.

### Changed

- **Search by meaning runs on transformers 4.** The newer runtime embeds a note slightly differently from the old one — close, but not the same numbers — so the index is rebuilt once on the desktop after the update, instead of ranking old and new vectors against each other. Until the rebuild reaches a note, its old entry keeps answering.

### Removed

- **Schreibstube no longer copies Pythia's index.** Pythia stopped running a model of its own and now removes the index files it left behind; they were written by the old runtime, so every entry copied from them had to be embedded again anyway.

### Fixed

- **Recommended under a note starts where the note ends.** While editing, half a screen of space lay between the note's last line and Recommended: Obsidian pads the end of the editor by half its height so the last line can scroll up to the middle, and Recommended came after that padding. The padding now sits below Recommended, which starts 3em after the last line as it does in Reading view, and the note still scrolls past its end as far as before. Recommended also comes before the backlinks Obsidian can show in the document, not after them.

## 1.53.0 - 2026-09-27

A mail sends what the note says. The recipients are read from the note when
Send is pressed, not from what Obsidian had indexed a moment before — a To
typed just before sending had been left out, and the mail went to the Cc
alone. The body is plain text as the rendered note reads, without Markdown
marks and without the comments Obsidian hides. A note can name its own
sender, the dialog says who the mail is from and warns when there is no To,
a recipient the server refused is named, and a send whose outcome never came
back is called unconfirmed rather than failed, so it is not sent twice.

Recommended is one list, most relevant first — notes, pictures and Pythia's
conversations together, as many as you set, 7 by default — drawn as a
register, with conversations named by their titles, and it stays under the
note in Reading view. The Explorer filter finds Pythia's conversations too,
opens "Updated externally" and Bookmarks while it is set, and "Updated
externally" lists every waiting update instead of fifty. "Show passage" marks
where it landed in the note. The icon picker shows its icons twice as large
and gains the Schreibstube and Pythia logos.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app on desktop either. The test suite and the build checked it. What
a phone would answer differently: the send dialog with its preview at phone
width, a property typed right before sending reaching the mail, the mark
"Show passage" leaves, Recommended under a note in Reading view scrolled to
its end, and the conversation block in the Explorer filter.

The bridge moves to 2.9.0 and its protocol to 4, and runs on Node 24 again.
Check `MAIL_FROM` before deploying it: a value with a name but no address now
stops the bridge from starting, where it used to send mail without a From
line. Bridge 2.8.0 still sends and publishes for this release, but reports no
refused recipients, calls a send its own deadline cut short failed, lets a
note's sender replace the envelope sender, and the plugin says it is behind.

### Added

- **The number of recommendations is yours to set.** **Number of recommendations** in the Explorer settings says how many entries the Recommended panel shows, 7 unless you choose between 1 and 30.
- **The Explorer filter finds Pythia's conversations.** A conversation is not a file, so the filter never found one, though the Recommended panel showed them beside a note. They now appear under a heading of their own below the files: by the words of their title, and by what they are about when search by meaning is on. Pressing one opens it in Pythia.
- **A note can name its own sender.** `schreibstubeFrom: Büro <buero@your-domain.de>` sends that one note under another address, such as an alias of your mailbox; without it the sender is the one in the settings, and then the bridge's. The confirmation dialog now always names who the mail is from. The alias sets the From line only: the mail still leaves through the bridge's mailbox, and bounces come back there. A sender that is not one address — a name alone, or two addresses — is refused before anything is sent.
- **A recipient the mail server refused is named.** The server takes a message as soon as it accepts one recipient, and a send reported plain success even when an address was turned down. A notice that stays until dismissed now lists the recipients who will not receive the mail. This needs bridge 2.9.0.
- **The Schreibstube and Pythia logos are icons.** A new "Logos" group in the icon picker holds both marks, for a folder, a property or `:schreibstube:` and `:pythia:` in the text. They are drawn to the same grid and stroke as the icons around them, so a logo next to a folder icon reads as one set. Our own glyphs are outlined from the logo files by the icon build and ride in the same font, so the bundle grew by nothing measurable.

### Changed

- **Recommended reads as a register, not a stack of boxes.** Each entry is one row: its rank in the margin, its title as an underlined link, and one line under it with what it is (its folder, a picture, a conversation in Pythia) and why it is on the list, instead of a bordered card with reason chips. Every title starts on the same edge, a picture's too, whose thumbnail sits apart at the end of its row. Under a note the list takes the note's text face and is headed like the Explorer's sections, the name, a rule and the count; in the sidebar the note's title and the count head it, and the folder and the reasons get a line each.
- **"Show passage" marks where it landed.** The button selected the passage and scrolled to it, but the focus stayed in the review panel, and a selection in an editor without the focus is a faint grey that is easy to miss. The passage now gets a tint in the theme's accent colour and a bar beside its lines; an insertion gets the bar and a mark at its point. The mark fades out after a few seconds and goes at once when the note is edited. With reduced motion switched on it stands still and is taken away just the same.
- **Recommended is one list, most relevant first.** The panel drew a strip of pictures, then notes and documents, then conversations, each under its own heading, so the best answer could sit below a heading after ten weaker ones of another kind. Notes, pictures and Pythia's conversations are now ranked together and shown as one list; a picture is a card with its thumbnail, in the place its relevance gives it.
- **A mail reads as the note does, not as its Markdown.** The body was the note's source, so a recipient read `**1. Wasserschaden**` with its asterisks and `[[Protokoll]]` with its brackets. It is now plain text as the rendered note reads: emphasis without marks, a link as its text with the address after it, tasks as boxes, code as written. The confirmation dialog shows the text exactly as it will be sent.
- **The icon picker shows its icons twice as large.** The cells drew each glyph at the small text size of a button label, where several file and folder icons were hard to tell apart. They are now 22 pixels in a slightly larger cell, and the grid fits fewer to a row.

### Fixed

- **Recommended under the note stays in Reading view.** Set to show under the note, the panel appeared while editing but not while reading: Reading view redraws its page on every scroll and threw out anything it had not drawn itself. The panel now sits in the section Reading view keeps for its own footer, where Obsidian puts the backlinks, so it stays there however far the note is scrolled, and it moves across when the note switches between editing and reading.
- **The explorer's filter sits on the line of the note's find bar.** Its top gap was a padding that the pane's own flush rule set to zero, and it was 32px tall against Obsidian's 30, so its rule landed 4px above the find bar's (Cmd/Ctrl+F). It now takes Obsidian's own search-field geometry, `--size-4-2` below the pane's top and `--input-height` tall. Exact alignment also needs the note header at its full height, which the Klartext plugin keeps while it hides the tab bar.
- **A conversation in Recommended shows its title, not its id.** The panel reads the stored index without loading the model, and the titles only ever arrived with a search, so a conversation card read as `9d66b8f5-d76f-…`. The titles are now listed from Pythia on their own, and a conversation whose title is not known yet reads "Untitled conversation".
- **A search shows the matching notes in "Updated externally" and in Bookmarks.** A filter opened the pinned block but left the other lists as they were, so a closed section kept its matching notes out of sight and the search seemed not to know them. Both now open while a filter is set, showing the rows that match, and a section with nothing matching stays out of the results.
- **"Updated externally" lists every waiting update.** The section stopped at fifty notes, and an update past the fiftieth was never shown. It now lists all of them. A waiting update whose record never kept the moment it arrived is listed too, by when it was last checked, instead of being left out.

- **The bridge runs on the Node it is tested on again.** An automatic update had moved the bridge's image to Node 25, a release line without long-term support whose updates have ended, while every test ran on Node 24. The image is back on Node 24, and updates to a new major version of Node are no longer proposed automatically for it; they move with the rest of the repository, by hand.
- **A recipient typed just before sending is no longer left out.** Recipients and subject were read from Obsidian's index of the note when the command started, the body from the file itself. A property typed just before sending reached that index only after the dialog had opened, so the dialog showed an empty To, the mail went to the Cc alone, and the address appeared in the note a second later as if it had been used. The note is now read once for the dialog and again when Send is pressed, from the file; if the two differ, the dialog shows the note as it is now instead of sending.
- **A note with no To recipient is flagged.** The dialog showed an empty To as a small dash. It now says, as a warning, that the mail goes to the Cc only.
- **Comments are no longer mailed.** `%%…%%` and `<!-- … -->`, which Obsidian hides, were sent to the recipient with the rest of the text. They are now left out.
- **A send the mail server never confirmed is no longer called failed.** When the bridge's deadline ran out, or the plugin's, or the connection dropped after the mail was handed over, the notice said the send failed, though the mail may have been delivered, and sending again delivered it twice. It now says the outcome is unknown and to look in Sent first, and the note is marked so the next send warns as well. This needs bridge 2.9.0 for the bridge's own deadline; the plugin's applies at once.
- **Pressing Send twice sends once.** The button is held while the note is read again, and a note sent meanwhile from another dialog is shown with its resend warning instead of being sent a second time.
- **A recipient's quoted name may contain a comma.** `"Seitz, Steffen" <s@example.de>` was split into two recipients, one of them not an address. The plugin and the bridge now split at the commas between addresses only.

- **The bridge no longer sends mail without a sender.** A `MAIL_FROM` holding a name but no address compiled to a message with no From line and a Message-ID ending in `@localhost`, and the mail server accepted it, so the send looked fine and only the Sent copy showed something wrong. The bridge now refuses to start with such a `MAIL_FROM`, and refuses a request whose `from` is not one address, rather than sending under another name than the note asked for.

## 1.52.0 - 2026-09-27

Search finds notes by the words in their text, not only by what they are
called: a letter about the *Jahresabrechnung* now turns up for "Jahres".
Search by meaning builds its index much faster, answers while it builds, and
no longer builds on a phone, which uses the desktop's index and indexes only
the notes written on it. The Explorer filter gets ready as soon as it is
clicked, says when it is still searching by meaning, and the settings show how
the index covers the vault and where a search's time goes.

The index is rebuilt once after updating, because every note is now read into
passages differently. A desktop does it by itself in the background, starting
about ten seconds after launch; a phone waits for the desktop's.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app on desktop either. The test suite and the build checked it. What
a phone would answer differently: whether a note written on the phone is still
found after a restart, whether "Build now" adds 50 notes and says so, how the
new numbers in the settings fit a phone's width, and how quickly the text
filter answers on a real vault.

The bridge stays at 2.8.0, and its protocol at 3; nothing here touches it.

### Added

- **The settings show where a search's time went.** A new line under search by meaning gives the last search's time, split into loading the model, embedding the query (or "from memory") and ranking the notes, and the text search line says how long reading the notes took. The same numbers go to the debug log, so a slow search can be told apart from a slow model.
- **The settings say how search by meaning is doing.** Under the status line: how many of the notes to index are in it and why the rest are not (not read yet, failed, kept out by their frontmatter, past the note limit), how many passages it holds, the size of its files and which device keeps them, the model and where it runs, and for a build — running or the last one — how far it has come, how many notes were embedded or unchanged, passages a second and the time left. The Explorer filter's text index is counted too.
- **A note written on a phone is indexed on the phone.** It was embedded there and forgotten at the next launch, and only once the phone had been searched. The phone now reads the index as soon as a note changes and keeps its own edits in a file of its own, which only it reads; the desktop's files are left alone, and the phone lets its edits go once the desktop has written a new index.
- **The Explorer filter finds notes by the words in their text.** A note whose name says nothing about *Jahresabrechnung* is now found by that word, or by *Jahres* on the way to it, when its text holds it. A word in the text counts well below one in the name, title, aliases or tags, so a file called what you typed still comes first. `text:` (or `inhalt:`) searches the text alone. The text is read once, in the background, the first time the filter is used, and a note is read again when it is saved; frontmatter, code blocks, links' targets and URLs are not searched.

### Changed

- **Search results arrive sooner.** Clicking into the Explorer filter now reads the index and loads the model, and starts reading the notes' text, so the first search no longer waits for them; this happens only where the index already exists, so nothing is downloaded for a click. A query typed again — a character deleted and retyped — is answered from memory instead of by the model, and a search goes ahead of the batches a build or a conversation sync has waiting.
- **The filter says when it is still searching by meaning.** "Searching by meaning…" stands under the word results, or in place of "nothing matches", until the meaning results arrive, instead of the list looking finished before it was.
- **Search by meaning answers while its index is being built.** Notes join the answers as they are read, instead of the whole vault arriving at the end of a build; a filter typed before the index could answer is asked again once it can.
- **A single word is a word search.** Search by meaning is no longer asked for one word the words already answer: a sentence model reads a lone word, or the start of one, as close to nothing in particular, and the noise it returned sat beside the note that actually says the word. One word the words cannot find is still asked by meaning, held to a lower floor and cut to the hits nearly as close as the best.
- **A phone no longer builds the index on its own.** The index a desktop builds arrives by sync, and a phone answers from it, finished or not — looking for a newer copy while it is searched. When it is not finished the phone says so once. **Build now** on a phone adds 50 notes, newest first, and keeps what the desktop wrote meanwhile; **Rebuild** on a phone does the same instead of clearing the desktop's index.
- **Building the index is faster.** A note is embedded as its prose: no frontmatter, code, URLs or encoded pictures. Short sections are merged into one passage, long ones are cut at spaces with a little overlap instead of mid-word, and a note stops at 96 passages. Because every passage changes, the index is rebuilt once after updating.

### Fixed

- **Search by meaning answers from a finished index however it was first opened.** Opening the Recommended panel or the settings before the first search left every meaning search of the session empty on a desktop whose index was already complete.
- **One failing edit no longer loses the others.** An edit batch stopped at the first note that would not embed, and nothing it had applied was written; a build then reported itself failed and automatic builds stopped for the session. The rest of the batch is applied and written, and the build's outcome is its own.
- **A desktop no longer writes edits no one can read after a phone rebuilt the index.** A desktop left running while a phone ran Build now went on writing edits against the replaced index; it now takes the new index and puts its edits on top.
- **Unloading while the model loads no longer loads it twice more.** The fallback from Worker to frame took an unload for a refusal and loaded the model into the next backend, the last time on the UI thread. A build running when the plugin was disabled stopped at the next note instead of running through the vault on a model nobody held; a Worker that failed after it was ready is started again instead of refusing every request until a restart.
- **Build now reloads a model that failed to load anywhere**, not only in a build, and changing a setting ends the pause a failure put on automatic builds. Switching search by meaning off during a build gives the model's memory back when the build ends.
- **The Recommended panel no longer loads the model** to embed a changed chat conversation; the next search does that. A long conversation is embedded in batches, and one that fails keeps the others.
- **A phone embeds at most 10 notes of one batch of edits**, so a sync landing many changed notes at launch is left to the desktop instead of the phone's UI thread; "Build now" is no longer refused as busy meanwhile.
- **Deadlines no longer freeze on a desktop** whose main window is minimised while a pop-out window is in use; they still pause on a phone in the background.
- **The Explorer filter:** Hindi, Thai, Hebrew with points and Arabic with harakat stay whole words instead of breaking into single letters that matched almost everything; `tag:` or `pfad:` with nothing after it is no filter yet instead of "nothing matches"; "N more matches" no longer counts deleted notes.
- **`schreibstubeIndex: "false"`** written as text now keeps a note out of the index, as `pythia: "false"` already did.
- **A damaged index file is refused** rather than read into short vectors that made every later search fail.
- **A long note no longer stalls the build and is no longer paid for on every build.** A note went to the model as one request under one two-minute deadline, whatever its length; a long one ran out of time, was skipped, and was tried again from the start by every later build. It now goes a model batch at a time, and a note that still fails on the desktop is remembered and not tried again until it changes. A note that only ran out of time, or failed on a phone, is tried again by the next build; a build whose model stopped answering altogether leaves the index as it was.

## 1.51.0 - 2026-09-27

A folder of Pythia's term notes can serve as a glossary: say which words to
avoid for a term from the proofreading panel, and the term is offered in
their place. Property sets add every key a job needs in one step, from
Schreibstube's own features or from a folder of set notes, Templater
templates included. A folder's pictures can be described in one run. Notes
now leave "Extern aktualisiert" however their update was taken, and an icon
on a property no longer covers its name.

Use the term folder with Pythia 3.1.0 or later: an earlier Pythia rewrites a
term note's properties when it looks the term up again, and drops
`schreibstubeAvoid` with them.

Mobile checklist: not run, and nothing in this release was tried in the
Obsidian app on desktop either. The test suite and the build checked it.
What a phone would answer differently: whether the **Add set** button finds
its place beside **Add property** in the mobile properties view, and whether
the folder menu's **Describe pictures** appears on a long press.

The bridge stays at 2.8.0, and its protocol at 3; nothing here touches it.

### Added

- **Describe every picture in a folder.** Right-click a folder, in Schreibstube Explorer or in Obsidian's file list, and choose **Describe pictures** (`Bilder beschreiben`): every picture under it without a description gets one, subfolders included. Orphaned descriptions are matched to their renamed pictures first, so those are not described twice. The run says how many pictures it will send and to which provider, and waits for your yes; it goes one picture at a time, counts along in a notice with **Stop**, and ends with what was described, what the model could not describe and what failed. At most 100 pictures a run; pictures over 10 MB are left out and counted.
- **A folder of term notes is a glossary.** Set **Term folder** to the folder Pythia writes its glossary into, and each term note becomes a concept. Nothing is flagged until you say which words to avoid for a term: select the word, press **Add rule** in the proofreading panel's new **Terms** section and pick the term. The word is flagged in every checked note with the term offered in its place, and the term's definition rides on the card and into the correction pass. The panel writes one property on the note, `schreibstubeAvoid`, and nothing else. The term itself is never flagged, so a folder of model-written terms does not start correcting capitalisation.
- **A word defined both in a glossary table and on a term note is named in the panel.** Both apply, and where they claim the same words the glossary loaded first would decide without saying so. The panel lists each such word under the glossary line, with both places, so it can be kept in one. The README now says which of the two formats a rule belongs in.
- **Property sets: add every key a job needs in one step.** Schreibstube's own features come as sets (Mail, Document sync, Print, Glossary note, Glossaries for this note), built from the keys each reads. Point **Property set folder** at a folder and every note in it is a set too: its frontmatter keys and values, not its body. Templater templates are rendered by Templater for the note they go into; without it the keys are added empty and the notice says so. A set is offered from a property's menu, from **Add set** beside Obsidian's **Add property**, from **Insert: property set**, when Mail finds its keys missing, and when a key you add by hand belongs to a set. It never overwrites: only missing keys are added.
- **Add rule offers the term's translations.** Picking a term in the proofreading panel's **Add rule** now shows the translations recorded on its note (Pythia's `term_en`, `term_it`, …) as words to avoid — "cartel law" for *Kartellrecht* is the usual case. A tap fills the field; nothing is added until you press **Add**, because a translation says what a term is called elsewhere, not that the word is wrong in your text. Forms already listed, the term itself and the note's own language are not offered.

### Fixed

- **An update taken one card at a time leaves "Extern aktualisiert".** Accepting the cards of a source update one by one could leave a card that inserts text stuck: it was placed by the text in front of it, and accepting the card above changed that text, so it went stale and could not be accepted. The update was never finished and the note stayed in the list. The rest of an update is now drawn again after every card taken, so each card that remains can be accepted.
- **A note brought level with its source leaves "Extern aktualisiert" at once.** It used to leave only when the panel's last card was accepted, or at its next check. Now any route counts — typed, undone, pasted, or arriving from another device: once the note's text is the source's as last fetched, it is no longer listed.
- **An icon chosen for a property no longer covers the property's name.** The glyph was drawn in a slot Obsidian keeps 4 pixels wide as a spacer, so a 16-pixel icon spilled over the first letters of the key. It now takes the box Obsidian's own icon has, and the name starts where it always did.

## 1.50.0 - 2026-09-27

Tasks are no longer sent to Erinnerungen. The commands, the context-menu
entry, the settings section, the mark after a sent task and the watched
report file are gone; a task sent earlier keeps its link, which now leads nowhere.

Mobile checklist: not run. This release only takes code away; the test
suite and the build checked it, and nothing has been tried on a phone.

The bridge stays at 2.8.0, and its protocol at 3; nothing here touches it.

### Removed

- **Tasks can no longer be sent to Erinnerungen.** The two commands, **Send task to Erinnerungen** and **Compare with Erinnerungen**, the entry in the editor's context menu, the Erinnerungen section in the settings and the mark after a sent task are gone, and the plugin no longer watches a report file. A task that was sent keeps its `obsidian://schreibstube?task=…` link as an ordinary link, which now leads nowhere; delete it from the line if it is in the way.

## 1.49.0 - 2026-09-26

Find things by what they are about. Pictures can be described in words
by the configured model and are then found by what they show; a
description stays with its picture through a rename, a move or a delete,
and finds it again by its content after a rename outside Obsidian. Search
by meaning adds a small language model on the device: the Explorer filter
finds notes by their subject as well as their name, and Related notes
became Recommended, with notes, pictures and Pythia's conversations that
read alike. Schreibstube now owns the one model on the device and offers
it to Pythia through a small API, so the two no longer load a model each.
Search by meaning is off until switched on in the settings; the model is
downloaded once, on first use.

Mobile checklist: not run. Everything here was checked by the test suite
and the build; none of it has yet been tried in a vault on a phone or a
desktop.

### Added

- **Related notes became Recommended: notes, pictures and conversations.** The panel only knew the links, so a note about the kitchen nobody had linked never showed up beside it. With Search by meaning on, it now adds what reads alike — notes, a row of pictures whose descriptions match, and Pythia's conversations about the same thing — a moment after the links, from vectors already stored, so no model is loaded for it. A note you linked keeps its place above one that merely sounds similar, and every card says why it is there. **Recommended** in the Explorer settings shows it in the sidebar or under the note.

- **Search by meaning runs on a phone next to Pythia.** It paused on a phone whenever Pythia was switched on, because both loaded a language model and two are more than a phone allows one app. A Pythia that uses Schreibstube's search and loads no model of its own no longer causes the pause; an older Pythia still does.

- **Pythia's conversations can be found by meaning.** Search by meaning now also indexes the conversations Pythia hands over, with the same model on the device, so Pythia can find a chat by what it was about and show conversations like the one open without loading a model of its own. An index Pythia already built is taken over, not rebuilt. Only Pythia may hand conversations over, and what it lists is checked and bounded first.

- **A description finds its picture again after a rename outside Obsidian.** A picture renamed in Finder or by a sync while Obsidian was closed left its description pointing at nothing. Shortly after the vault opens, such a note is matched to its picture by content — the size and a fingerprint of the bytes it recorded — and re-linked when the match is certain. **Explorer: orphaned picture descriptions** does the same on demand and lists the notes whose picture could not be found. None of them is ever removed.

- **Pictures can be described in words, and found by them.** A photo could only be found by its file name. Switch on **Describe pictures** in the settings, then choose **Describe picture** from a picture's menu in the Explorer: the configured model writes a title, a description, keywords and any text it can read into a note of its own, in one folder for all of them. The note embeds the picture, so every search in Obsidian now finds the picture by what it shows, and describing it again replaces the note in place. The picture is resized before it is sent, which drops its location data, and the model is asked not to identify people or read out personal data. Its answer is checked before a word is written: an answer without a title or a description writes nothing, and links, tags, headings and HTML are taken out.

- **A described picture is one row, found by what it shows.** In Schreibstube Explorer the description note stays out of the tree, the filter and the folder counts, and the picture itself answers to the note's title, keywords and description. A folder holding only description notes is hidden with them. **Show picture descriptions as notes** in the Explorer settings shows them as ordinary notes again.

- **The Explorer filter finds notes by what they are about.** It only knew what a file is called, so a note about the kitchen with the lake view stayed hidden unless its name said so. Switch on **Search by meaning** in the settings: a small language model on the device reads every note once, and from then on the filter adds, after a short pause in typing, the notes whose content answers what was typed. The name still wins — the note called exactly what you typed stays on top — and a described picture comes up as the picture. Nothing leaves the device; the model is downloaded once. On a phone it pauses while Pythia is switched on there, and an index Pythia already built is reused instead of read again.

- **A description note stays with its picture.** Renaming or moving a described picture left its note pointing at nothing unless Obsidian's "Automatically update internal links" was on, and the picture lost its words in the Explorer. The note now follows: its link and its embed point at the new place and it is renamed to match, unless you gave it a name of your own. Deleting the picture sends its note to the trash too; from Schreibstube Explorer both come back with one undo.

### Fixed

- **A GIF no longer stops the whole print.** A GIF is redrawn for printing, and a canvas can only redraw it as PNG — but it kept its `.gif` name, the typesetter read the PNG as a broken GIF, and the document was refused. Every picture is now named for what it has become.
- **AVIF, HEIC, BMP and SVG pictures print.** Printing only knew JPEG, PNG, GIF and WebP, and reported any other picture as "not found" even when it was right there. Anything the device can show is now printed: AVIF and HEIC as JPEG, BMP as PNG, and SVG as the drawing itself, sharp at any size. A picture in a format that really cannot be printed says so instead of claiming it is missing.
- **Placeholders in angle brackets print.** A sentence like "WE LEARNED THAT <DOING SOMETHING> CAN BE LEVERAGED" lost its placeholders, because anything between angle brackets was taken for HTML and dropped. Only real HTML tags are dropped now; everything else prints as written.
- **HTML comments stay off the page.** A `<!-- … -->` comment, which Obsidian hides, was printed as text. It is now left out, like `%%…%%`.

## 1.48.0 - 2026-09-25

See the page before it is written. "Doc drucken" now opens a dialog with
the template, the margins (Klein, Standard, Breit), rules as page breaks
and the note's properties beside a preview of the pages themselves, drawn
by Obsidian's own PDF viewer; "Drucken" writes exactly those pages, and
"Doc drucken (ohne Dialog)" prints straight away as before. Slideshows
reach the paper as they stand in the note — a stage's first picture, a
filmstrip over its thumbnails, a feature, strip, masonry or comparison as
arranged — or, if the dialog says so, every picture stacked. And Mermaid
flowcharts, which printed as their source text, print as diagrams in the
light theme.

Mobile checklist: not run, and neither was a desktop print in Obsidian
itself; everything here was checked with the pinned typesetter and, for
Mermaid, in Chromium against Mermaid 11. What a device would answer
differently: the dialog's layout on a phone, the preview drawn by
Obsidian's pdf.js, the margin choice greyed out for the letter, a
flowchart printed from a vault in dark mode, and Obsidian's own Mermaid
version behaving as Mermaid 11 did.

The bridge stays at 2.8.0, and its protocol at 3; nothing here touches it.

### Added

- **A print dialog with a preview.** "Doc drucken" now opens a dialog before anything is written: choose the template, the margins (Klein, Standard, Breit), whether horizontal rules start a new page, and whether the note's properties are printed under its title. Beside the choices, the pages themselves: the document is set again after each change and drawn by the PDF viewer Obsidian uses, and "Drucken" writes exactly those pages. Nothing is remembered; each print starts from its template. A template that sets its own margins, like the letter, keeps them, and the margin choice is greyed out for it.
- **Slideshows print.** A slideshow used to reach the paper as its source text, a grey block of image links. It now prints as it stands in the note before anybody steps through it: a stage its first picture, a filmstrip its first picture over the thumbnails, a feature its scene and two details, a strip its tiles, a masonry its balanced columns, a comparison its before and after side by side. For a note that holds one, the print dialog also offers "Alle Bilder untereinander", which prints every picture of every slideshow at the text's width, each with its description. Each picture is read only as large as it prints, so a long filmstrip stays within the picture budget, and a path written with `%20` is found as on screen.
- **"Doc drucken (ohne Dialog)"** prints straight away, as the template sets the page, for a note printed again and again.

### Changed

- **The template picker is gone.** Where printing used to ask which template to use, the dialog's template choice does, with the note's or the settings' template already selected.
- **Standard takes its margins from its descriptor.** The built-in template used to set them in its layout, where no preset could reach them. A copy of Standard in the vault made before this keeps its own margins until it is laid down again.

### Fixed

- **Mermaid flowcharts print as pictures.** A flowchart, and most class and state diagrams, went to paper as their source text: Mermaid writes their labels as HTML, and the browser refuses to let such a drawing be turned into a picture. Printing now asks Mermaid for a drawing of its own with plain text labels, in the light theme unless the diagram chose a theme itself. Flowcharts, sequence, class, state, ER, mindmap, pie and Gantt diagrams were checked to print, and a vault in dark mode no longer prints dark diagrams on white paper. Gantt charts, which came out with no width, print at the width of the page. The diagrams in the note itself are unchanged.

## 1.47.0 - 2026-09-25

Printing with nothing to set up. Switch printing on and print a note: it
comes out on Standard, a template the plugin now carries — A4, the note's
own headings, justified text hyphenated in the plugin's language, footnotes
at the foot of the page, page numbers once there are two. "Standardvorlage"
in the print settings picks another default, or the picker every time;
"Vorlage anlegen" lays Standard down in the vault to be changed, and the
copy then prints in its place. A long document gets the time it needs:
the deadline for setting a page now grows with the note instead of
stopping a long chapter on a phone at twenty seconds.

Mobile checklist: not run. What a phone would answer differently: a first
print in a vault with no template coming out on Standard, a long note
finishing where it used to be stopped, with the notice naming how long it
may take, and the default-template dropdown in the print settings.

The bridge stays at 2.8.0, and its protocol at 3; nothing here touches it.

### Added

- **Printing works without a template of your own.** Schreibstube now carries a template called Standard: A4, the note's own headings, justified text hyphenated in the plugin's language, footnotes at the foot of the page, and the page number once there is more than one page. A note with no heading gets its file name as a title. It is the default for any note that names no template, so switching printing on and printing a note is all it takes. "Vorlage anlegen" offers it as a third example, and a copy in the vault called Standard is the one that prints, so it can be changed like any other template.
- **A default template in the print settings.** "Standardvorlage" chooses what a note that names no template is printed with: Standard, any template in the vault, or "Jedes Mal fragen" for the picker. A default whose folder has gone is reported, and the picker opens.

### Changed

- **A note without a template is no longer asked about.** It used to open the template picker every time; it now prints with the default, Standard unless you chose another. Set "Standardvorlage" to "Jedes Mal fragen" to keep being asked. The notice that the vault has no template is gone, since there always is one.

### Fixed

- **A long document prints on a phone.** Setting a document was given twenty seconds, whatever its length. A letter needs a fraction of that, but a long chapter on a slow phone needed more, so it was stopped just before it would have finished. The time allowed now grows with the document: twenty seconds, plus time for its text, pictures and fonts, and never more than three minutes. For a long document the notice says how long it may take, and one that still runs over says so in plain words instead of an English line about the compiler.

## 1.46.0 - 2026-09-24

Bookmarks that show what the file says. A bookmark written as Obsidian
writes a note link without wikilinks — `[Name](Note.md)` — is shown and
opens its note; a link to a heading opens the note there; task lines,
deeper headings and `www.` addresses read as meant, and a long line can no
longer hold up the pane. Every bookmark wears one of three grey icons: the
globe for the web, the plugin's own for a link that calls one, the library
for everything in the vault. "Open bookmark" keeps the file's order and
remembers nothing, and folding a bookmark folder no longer throws the
explorer to the open note. "Latest" becomes "Extern aktualisiert": only the
notes a Document sync source changed, only while Document sync is on, and
without settings of its own. Printing gets its standard fonts and a round
of fixes, and a published site can carry a tab icon from its theme.

Mobile checklist: not run. What a phone would answer differently: a
`[[Note#Heading]]` bookmark opening scrolled to its heading, a tap on an
`obsidian://` plugin link reaching the plugin, folding a bookmark folder
right after opening a note leaving the pane where it was, and the plugin
icons and the library icon drawing in the pane.

The bridge moves to 2.8.0 for the site's tab icon; its protocol stays at 3,
and bridge 2.7.0 still publishes for this release, without the icon.

### Added

- **Bookmark icons say where a bookmark leads.** Three icons, all in grey, in the bookmarks pane and in **Open bookmark**: the globe for a web link; the plugin's own icon for a link that calls one, so `obsidian://pythia?vault=…&cmd=resume&id=…` wears Pythia's logo; and Obsidian's library icon for everything in the vault — notes, folders and links Obsidian answers itself, such as `obsidian://open`. A plugin's icon is the one on its ribbon button, hidden ones included, or else the one it puts on its commands; a plugin without one gets the library icon, and so does one that is turned off, from the next redraw on.
- **A tab icon for the published site, named by its theme.** A `theme.css` may name the site's icon as `--site-icon: url("data:image/svg+xml,…")`, beside its other colours and pictures; the bridge writes it as a file and links it from every page, so the browser tab shows it. An SVG or a PNG of at most 32 kB; an SVG holding a script, an event handler or anything it would load from elsewhere is left out, and the site publishes without an icon. Only the bridge changes: the protocol stays at 3, and no plugin release is needed.

### Changed

- **"Latest" is now "Updated externally", and only there when Document sync is on.** The "Created" and "Modified" lists are gone: Obsidian's own recent files already show a note created or edited in the vault, and the two lists came along from an earlier plugin rather than from anything Schreibstube does. What stays is the list of notes whose Document sync source changed, newest first and up to fifty, with its mark on the section icon and no heading of its own inside the section. The section has no settings any more — the switch, the count and the excluded paths are gone, and are removed from the plugin's data file the next time it starts — and it appears only while **Document sync** is turned on.
- **Open bookmark lists your bookmarks in the order of the file.** It no longer puts the ones last opened on this device first, and nothing about opening a bookmark is remembered any more. The list an earlier version kept on each device is deleted from it the first time this version starts. The bookmarks file is the only thing that decides what the list holds and in which order.

### Fixed

- **A bookmark to a heading opens the note at that heading.** `[[Note#Goals]]` was looked up as a note called "Note#Goals" and never found; `[Goals](Note.md#Goals)` found the note but dropped the heading. Both now open the note scrolled to the heading or block, and an unlabelled one is named "Note > Goals" as Obsidian names it.
- **Task lines, deeper headings and `www.` addresses in the bookmarks file read as meant.** `- [ ] [Name](url)` is a bookmark called "Name", not "] [Name". A `###` heading is a folder inside the `##` above it, at any depth, instead of vanishing and leaving its bookmarks in the folder above. `[Site](www.example.com)` opens the site instead of looking for a note of that name. Two folders of the same name fold separately.
- **A long line in the bookmarks file can no longer hold up the pane.** Reading a line with many `](` or many spaces took time growing with the square of its length — seconds for one long line — and it happened on every save. Lines are now read in a single pass, and the file is read within a budget: the first 256 KB, lines of up to 4,096 characters, 2,000 bookmarks, with a warning in the developer console when the file goes past it.
- **The bookmark filter finds a bookmark by where it leads, too.** Typing a domain into the pane's filter now keeps the bookmarks pointing there, as **Open bookmark** already did.
- **A bookmark that fails to open says so** instead of failing without a word.
- **Folding a bookmark folder no longer throws the explorer to the open note.** A note opened while the sidebar was shut — on a phone, every note — left its jump waiting for the next redraw, and folding a bookmark folder, opening or closing a section, or collapsing or expanding the whole tree was that redraw. Only folding a folder in the file tree already let go of it; now every fold does, and the pane stays where you are.
- **A bookmark written as a Markdown link to a note is shown.** `- [Today I learned](Today%20I%20learned.md)` is how Obsidian links a note when wikilinks are turned off, and the bookmarks pane dropped every such line without a word, so a list written that way was missing its entries and a folder holding only those did not appear at all. A link without a scheme now opens the note it names, read relative to the bookmarks file as Obsidian reads it, and a link Obsidian wrapped in `<…>` because it holds a space is read too.
- **A template without its own font no longer prints blank pages.** The typesetter has no typeface of its own, and a page set without one is empty, so both example templates and any template without a `fonts/` folder printed pages with no words on them. The standard fonts Typst itself uses, Libertinus Serif for text and DejaVu Sans Mono for code, now come with the typesetter: fetched once per device beside it, about 2 MB more, and checked against pinned hashes the same way. A template that brings its own font still gets it.
- **Printing a note with a callout works.** Every callout stopped the print with "unexpected argument": the default helper took the callout's text in a way Typst does not pass it. The same was true of a template's own helpers, which the documentation said would replace the defaults and never did, because only the template's entry function was imported. A helper a template defines at the top level of `template.typ` now wins over the default, as documented.
- **Code or bold right before a bracket or a dot no longer stops the print.** `` `f`(x) ``, `` `package`.json ``, `**Note**(see below)` and a link followed by `(`: Typst read the bracket as a call on the code or the bold text and refused the document. These now print as written.
- **A diagram inside a callout prints its own picture.** It was numbered from zero again inside the callout and got the picture of the note's first diagram, silently. A footnote cited inside a quote or a callout is no longer dropped, and a footnote that cites itself no longer crashes the print.
- **Long code blocks and callouts continue on the next page** instead of running off the bottom of this one.
- **Printed lists keep what the note says.** A numbered list that starts at 3 starts at 3, and a task list shows its boxes, ticked or not, instead of `[ ]` and `[x]`.
- **Printing never overwrites a PDF that is not a print.** A reprint still replaces the previous print, but a PDF of the same name from anywhere else is asked about first. The document is written through the vault, so it appears in the file list at once, also on a phone, and a missing output folder is created.
- **Two pictures whose names differ only in spaces or punctuation both print.** One of them used to be printed twice.
- **A template name that fits two folders is asked about** instead of being settled by whichever came first. A note can also name the template by its folder path.
- **A print can no longer hang.** Drawing a diagram and reading it back now have a time limit, so another plugin that never finishes drawing cannot keep the print and its notice open for ever. Fonts, template pictures and note pictures are checked against the size limits before they are read, not after, and a PDF over the limit is refused rather than written.
- **Printing speaks German.** The notes about what was left out, and the reasons a template was refused, were always in English.
- **Switching printing off removes old typesetter versions too.** After an update, the previous 28 MB version stayed in the plugin folder for good. It is now removed as soon as the new one is ready.
- **A date in a note's print data is the day it says** in every time zone. West of Greenwich it printed as the day before.

## 1.45.0 - 2026-09-24

A published site that looks like the notes it came from. Slideshows publish
in the layout the note chose — stage, filmstrip, feature, strip, masonry or
before-and-after — with their controls and a fullscreen view, and a
filmstrip loads small thumbnails the plugin makes instead of whole
photographs. Pictures written as `![alt](bild.png)` now show, a size given
after the bar is kept, and each connection can link up to three tags from
the site's header, each to a page of its notes. In the explorer, a note
pressed in the recent lists opens again instead of the tree jumping away,
and every file menu offers **In neuem Fenster öffnen**, with Obsidian's
modifier clicks for a tab, a split or a window.

Mobile checklist: not run. What a phone would answer differently: a
publish making filmstrip thumbnails without the app being closed, a
slideshow on the published site swiping and its divider dragging under a
finger, and a tap on a recent-list entry opening its note.

The bridge moves to 2.7.0 and its protocol to 3: thumbnails, header tags and
the tag pages travel in it. Deploy the bridge first. Bridge 2.6.0, at
protocol 1, still publishes for this release, without thumbnails and without
header tags, and the plugin says the bridge is behind; bridge 2.7.0 serves
every plugin since 1.8.0.

### Added

- **Tags in the header of a published site.** Each connection can name up to three tags in its settings; every page of the site then links them on the right of the header, each to a page listing the published notes that carry it, newest first. Tags count as Obsidian counts them — in the note's properties or its text, case aside, nested ones included — and a tag no published note carries is left out. Only which of the three tags a note carries is sent to the bridge; a note's other tags stay in the vault. This needs the bridge's protocol 3; an older bridge publishes the site without them.
- **Open in a new window, from the explorer.** Every file menu of the pane — the tree, the recent lists, the pinned rows, the picture tiles and the related-notes and tag cards — now offers **In neuem Fenster öffnen** beside **In neuem Tab öffnen**, on the desktop; a phone or a tablet has no second window and does not show it. A press follows Obsidian's modifiers as well: ⌘ opens a new tab, ⌘⌥ a split, ⌘⌥⇧ a new window, in the recent lists, the pinned rows and the cards. In the tree, where ⌘ and ⇧ already build a selection, they still do, and only the split and window chords open.
- **Slideshows on the published site.** A note with a slideshow block used to publish the block's text as a code sample. The page now shows the slideshow in the layout the note chose — stage, filmstrip, feature, strip, masonry or before-and-after — with the alt text and controls in the header, the arrow keys, thumbnails, the divider and the fullscreen view, from a small script the site carries itself. Without scripts the pictures still read: the stage swipes, the tiles stand in a grid, and a comparison sets its two pictures side by side. Pictures that were not published are left out, and a block with a mistake in it stays off the page instead of appearing as code. The block is read on the site by the same rules as in the vault, and one table of examples keeps the two readings the same.
- **A published filmstrip loads small thumbnails.** The row under the stage showed each photograph at full size, shrunk to a stamp, so a phone downloaded several whole photographs just to draw the row. The plugin now makes a small copy of each filmstrip picture when it publishes, and only of those the site does not have yet, so an unchanged photograph is shrunk once, on its first publish. A picture whose copy could not be made is shown as before. This needs the bridge's protocol 2; an older bridge publishes the filmstrip without thumbnails.

### Fixed

- **A note pressed in the explorer's recent lists opens again.** Since the tree became reachable by keyboard, the list around it handed any focus it received to the open note's row. A row in the recent lists or the bookmarks cannot hold the focus itself, so pressing one focused the list, and handing that on scrolled the tree to the open note while the button was still down. The button then came up over another row, the click reached neither, and nothing opened; what showed was the tree jumping to the note already open. The list now hands on only the focus that Tab brings, and a press keeps its own.
- **A published picture keeps the size the note gives it.** Obsidian reads a number after the last `|` of an embedded picture as its width, and `300x200` as width and height — `![[bild.png|300]]`, `![Haus|300](bild.png)`. The site read the same number as the picture's alt text and showed it at full width. It now sets the size as Obsidian does, for pictures from the vault and from the web and for videos, and keeps what comes before the bar as the alt text. A picture is still never wider than the text column. Pages already on the site are rendered again on the next publish.
- **A published image written as `![alt](bild.png)` shows on the site.** Only the `![[bild.png]]` form was pointed at the uploaded file; the Markdown form kept the path as written, which names nothing on the server, so the picture was uploaded and then shown as a broken image. It is now found the way Obsidian finds it — from the vault root, then from the note's own folder, then by its name — including a name spelt with `%20`, in angle brackets, or with umlauts, and a video written this way plays. A path in angle brackets with spaces in it, such as `![](<Grundriss EG.png>)`, was not uploaded at all and now is. An image that was not published shows its alt text rather than a broken picture. Pages already on the site are rendered again on the next publish.

## 1.44.0 - 2026-09-24

Faster publishing, safer on a phone, and a note that always opens. A
publish of a large site no longer reads every note back from the web host:
the bridge keeps what it has seen in memory and talks to the host several
requests at a time, so one edited note of three hundred takes under a
second instead of twelve. A first publish uploads three files at a time
over one login rather than one login per file, and publishing from a phone
no longer holds every picture of the site in memory at once. A press on a
note in the explorer that sometimes opened nothing — the heading stack
failing inside the editor while it swapped notes — now opens it every
time, and the filter's clear button is no longer hidden from screen
readers.

Mobile checklist: not run. What a phone would answer differently: a publish
of a folder with many large pictures completing without the app being
closed, and a first publish over mobile data finishing before the phone
suspends the app.

The bridge moves to 2.6.0 and its protocol is unchanged, so bridge 2.5.0
still serves this release, without the speed-ups above that live in the
bridge. Redeploy it to have them.

### Changed

- **Publishing a large site is quick again after the first time.** Every publish rendered the whole site, and read every stored note back from the web host to do it, one request after another: with three hundred notes, one edited sentence cost about twelve seconds of waiting. The bridge now keeps the notes it has uploaded or read in memory — a note is stored under the hash of its content, so a kept copy can never be out of date — and reads, writes and deletes several files at a time instead of one by one. Measured against a test server that answers every request ten milliseconds late, one edited note of three hundred went from 12.1 to 0.8 seconds, and the build step of a first publish from 45 to 7 seconds. The first publish after a redeploy reads the notes once, several at a time.
- **Publishing from a phone no longer holds every picture in memory.** Before asking the bridge anything, publishing read every image and video the published notes show and kept all of them until the run was over, including the ones the site already had. On a phone, whose Obsidian runs with far less memory than a desktop, a site with a few hundred photos or a handful of videos could get the app closed in the middle of a publish. Attachments are now read to be hashed and let go, and read again only if the bridge asks for them. A file edited between the two readings stops the run with its name instead of being sent as something it no longer is.
- **A first publish takes a fraction of the time.** Files were uploaded one after another, and the bridge logged in to the web host afresh for each of them: with three hundred notes, a first publish from a phone took minutes, long enough for the phone to pause the app halfway. The plugin now uploads three files at a time, and the bridge keeps its connection to the web host open while a publish is running, so it logs in once instead of once per file.

### Fixed

- **A note pressed in the explorer opens, every time.** Now and then a press on a note, most often one in the recent lists, opened nothing and moved nothing, and the developer console showed an error about `isText`. The heading stack asks the editor, on every scroll, which line sits under the overlay; asked in the moment the editor was swapping one note for another, the editor failed inside its own lookup, and a failure there stopped it drawing the new note at all. The question is now asked only of an editor that is on screen, and a failed answer falls back to the first line the editor has laid out, which the stack already did when no line was found.
- **The filter's clear button is visible to screen readers.** The button hid itself from assistive technology while it could hold the focus, which the browser reports as an error every time the filter is cleared. The mark is now hidden, and the button is not.

## 1.43.0 - 2026-09-24

Publishing you can see, and a bridge that tells the truth. The explorer
marks every note that is marked for publication with a small globe, and its
title says whether the site's latest run put the note online or whether it
is still waiting. Unpublishing the last page of a site now takes it down;
before, the command stopped at "nothing is marked" and the page stayed
online. On the bridge, a delivered email is no longer reported as failed
when filing the copy in Sent is slow, the copy goes to the folder the mail
server marks as Sent without being named, and code on a published page
keeps its `%%` instead of losing the prose between two code blocks. A long
publish is no longer reported as failed while it succeeds, an upload is
retried after a dropped connection to the web host, and the bridge's own
files inside a web root are shut off from visitors.

Mobile checklist: not run. What a phone would answer differently: the globe
drawing beside a name, and next to a sync cloud, at the phone's row size;
and a publish from a phone whose vault has not finished syncing being
refused as an empty folder rather than taking the site down.

The bridge moves to 2.5.0 and its protocol is unchanged, so bridge 2.4.0
still serves this release, without the fixes above that live in the
bridge. A publish target whose `STATE_ROOT` is relative no longer boots on
2.5.0: it must be an absolute path on the SFTP host, as `ROOT` already had
to be.

### Added

- **The explorer marks what you publish.** A note marked for publication in a publishing account's folder carries a small globe after its name, in the tree, the pinned rows and the lists above it; every other note carries nothing. The globe's title says what the mark means now: "Published on writings.grembl.de" with the time, when the site's latest run put the note online, or "Marked for publication … not published yet" while it is waiting for the next run. The mark follows the flag the moment it is set, and it sits after the sync cloud where a note has both, so the one that can ask for something comes first.

### Changed

- **The bridge finds your Sent folder by itself.** A sent message's copy went to a folder called `Sent`, and a mailbox that names it otherwise — Strato's is `Sent Items`, shown as "Gesendete Objekte" — got no copy until `SENT_MAILBOX` was set by hand. Left unset, the bridge now asks the mail server which folder it marks as Sent and files there. Only the server's own marker counts, never a guess from a name; a server that marks nothing gets `Sent` as before, and a name set in `SENT_MAILBOX` still wins over the marker. On Gmail, which keeps its own copy of what it sends, the bridge files none, where filing one now would put every message in the thread twice.

### Fixed

- **Unpublishing the last page takes it down.** Setting `published: false` on the only published note of a site, and publishing, stopped at "no note is marked for publication" without asking the bridge, so the page stayed online however often it was run. A folder with no marked note now goes to the bridge like any other: the confirmation lists the pages that will be deleted, and confirming takes them down. A folder that holds no notes at all is still refused, because that is far more often a mistyped folder, or a phone whose vault has not synced yet, than a site meant to be emptied.
- **The bridge's docs name the host key it actually checks.** The README and the example configuration read the web host's fingerprint with `ssh-keyscan -t rsa`, which prints only the RSA key, while the bridge is shown the server's ED25519 key wherever there is one. Following the docs to the letter produced a fingerprint that could never match, and a refusal that did not say why. The docs now list every key and say which one to take, and a mismatch names the key type the server presented.
- **A delivered email is no longer reported as failed.** The bridge gave sending and filing the copy in Sent one deadline together, so a Sent folder that was slow to answer turned a message already with its recipient into "send failed", and sending again delivered it twice. Each step now has its own deadline: once the message is out, a slow or failing Sent folder only means the copy was not filed, which the notice says. The plugin also waits longer than the bridge does, so it no longer gives up on a send the bridge is still finishing.
- **Code on a published page keeps its `%%`.** The bridge removes `%%…%%` comments before rendering, and it did so inside code too: a format string in one code block and a SQL pattern in another were read as one comment, and everything between them, prose included, vanished from the page without a word. Comments are now recognised only outside code blocks and inline code, as in Obsidian.
- **A long publish is no longer reported as failed while it succeeds.** The plugin waited two minutes for the site to be built, the bridge allows five; a large site went live after the plugin had already said it failed, and publishing again met "already running". The plugin now waits longer than the bridge.
- **A dropped connection to the web host no longer fails an upload at once.** Whether to try an upload again was read from the wording of the error, and the wording for a failed SFTP step names no status, so it was given up on at the first try. The decision now rests on the status the bridge answered with, and an upload that arrived truncated is sent again too.
- **The bridge's own files on the web host are shut off from visitors.** A publish target without its own state directory keeps its sources, index and manifest in `.schreibstube` inside the web root, where the Markdown of every published note, frontmatter and `%%` comments included, could be read by anyone who guessed the address. The bridge now puts a `.htaccess` denying access into that directory before the first file lands there, leaves one it finds alone, and warns at every start, because a server other than Apache needs a rule of its own. A state directory must now be an absolute path.

## 1.42.0 - 2026-09-24

A quieter slideshow and a steadier explorer. The alt text and the controls
above a slideshow now appear only while the pointer is over the block, or
after a tap on a phone, and a swipe across the pictures stays with the
block instead of scrolling the note or pulling a sidebar in. A picture
opened from the tile grid opens in the grid's own tab, so Back returns to
the grid. The explorer no longer follows a note into a popped-out window,
no longer scrolls away from a note you just pressed in its own lists, and
takes a deleted row away the moment the delete is confirmed rather than
seconds later. The icon picker no longer shows blank squares after a plugin
update, and the tag icon draws as a tag.

Mobile checklist: not run. What a phone would answer differently: a tap on
a slideshow showing its header and a second tap hiding it, a swipe across
the stage turning the page without Obsidian's sidebar sliding in, a
deleted row going before the vault's own event arrives, and a tap in the
recent lists leaving the tree where it is.

The bridge's protocol is unchanged; bridge 2.4.0 still pairs with this release.

### Added

- **The Explorer's filter answers the keyboard.** Escape clears it, Enter opens the best match, and the down arrow moves from the field into the list. `#objekt` searches tags, as `tag:objekt` does, and a filter narrowed with `tag:`, `path:` or `name:` now says so above its results. Hovering the field lists the prefixes. A screen reader hears how many files matched.
- **The related notes can stay on one note.** A pin in the panel's header keeps the list on the note it shows, and pressing it again lets the panel follow the open note. The panel's heading opens the note it names, and a middle click on a card opens it in a new tab.

### Changed

- **A slideshow's header stays out of the way.** The alt text and the controls in the row above a slideshow now appear only while the pointer is over the block or a control has the keyboard focus. On a phone, which has no pointer, a tap on a picture or on the row shows them and the next tap, or a swipe, hides them again. The row keeps its height, so nothing below the block moves when they come and go. This is the same in every layout, from the stage to the before-and-after.
- **A swipe on a slideshow is the slideshow's alone.** A sideways swipe across the stage or the scene in the note has turned the page since the block existed, but the note could scroll with it and, on a phone, Obsidian could answer the same swipe by sliding a sidebar in over the note. Once a finger is clearly moving sideways the block now claims the gesture: the note stays put and nothing above the block sees it. Which travel is a tap, a swipe or a scroll is one small decision module with tests.
- **Back returns from a picture to its tiles.** A tile opened its picture in a new tab, so the tab's Back arrow had nowhere to go and the grid was reached again only through the folder's menu. A tile now opens its picture in the tiles tab itself, and Back brings the grid back as it was, on the folder it was showing. A modifier click, Cmd or Ctrl, opens a new tab instead, for the grid and the picture side by side.
- **The explorer no longer follows a note into another window.** The pane opens the folders above the open note and scrolls its row into view, whichever way the note was opened. It did that for a note in a popped-out window too, and again every time that window was focused, so the tree in the main window kept scrolling to a note nobody was looking at there. A note in another window is now left alone entirely: the tree stays as it was arranged. A note in the pane's own window is followed as before.

### Fixed

- **The icon picker no longer shows blank squares after an update.** The plugin's icon font is put into the window once and was never taken out again, and Obsidian updates a plugin in place, in the same window. After an update the window kept the previous version's font, the picker listed every icon the new version knew, and each icon the old font lacked was a blank square until Obsidian was restarted. The font now leaves with the plugin on unload, and a font from another build is replaced rather than kept.
- **The tag icon draws as a tag.** Its codepoint lies above the Basic Multilingual Plane, and the generated map wrote it as four digits and a leftover, which drew as a foreign letter followed by a 6. The map now writes every codepoint in the braced form.
- **The explorer no longer jumps when a note is opened from its own lists.** Pressing a note in the pinned rows, the recent lists or the bookmarks opened it, and the pane then followed the open note by scrolling the tree far below to the same note's row, carrying the pane away from the row that was just pressed. A note opened from the pane's own lists now has its folders opened as before, but the scroll stays where it is. A note opened by any other route is still brought into view.
- **A delete no longer leaves the explorer standing still for seconds.** The row of a deleted file went away only after the trash call had returned, and that call was wrapped in two listings of the vault's trash folder, taken before and after, to learn the name the file landed under for undo. On a trash that is never emptied, a vault on a synced drive, or a system trash on a slow volume, that took seconds, and for those seconds the pane showed a row for a file that was just deleted, as if it had frozen. The row now goes the moment the delete is confirmed, and comes back only if the trash refuses. The landing name is found with one look at the path the trash keeps for it; the listings are taken only when a namesake was already there, which the trash renames around.

## 1.41.0 - 2026-09-23

A folder's pictures, as tiles. Right-click a folder in the Explorer and
choose "Images as tiles": a tab in the main area shows the folder's own
pictures as a grid — its own, not its subfolders', so an archive with a
folder per year shows one year at a time. While the tab is open it follows
the pane; press another folder and the grid shows that one, without taking
the focus from the tree, and its tab is named for the folder it is showing.
A tile opens its picture in a new tab, a right-click or long press gives the
file's menu, and pictures load as they scroll into view.

Mobile checklist: not run. What a phone would answer differently: a long
press on a tile opening the menu without also opening the picture, two
columns at phone width, and lazy loading inside the tab's own scrolling.

The bridge's protocol is unchanged; bridge 2.4.0 still pairs with this release.

### Added

- **A folder's pictures as tiles.** **Images as tiles** on a folder's menu opens a tab in the main area with the folder's own pictures as a grid — its own, not its subfolders'. While the tab is open it follows the pane: press another folder in the tree and the grid shows that one, without taking the focus from the tree; close the tab and it stops. A tile opens its picture in a new tab, never in the grid's own; a right-click or long press gives the file's menu. Up to 400 tiles, with a line saying how many more; pictures load as they scroll into view. Which files are pictures and in what order is one pure module with tests; the view only draws. A command, **Explorer: this note's folder as tiles**, offers the same for the folder of the open note.

## 1.40.0 - 2026-09-23

An icon can sit in a sentence. Type a colon and two letters of an icon's
name and a picker offers the matches; what goes into the note is `:folder:`,
which this plugin draws as the glyph in Live Preview and Reading view and
every other reader sees as a word that says what was meant. A colon after a
word never opens the picker, so prose keeps its colons, and a shortcode in
code, a link or a URL stays text. One setting switches it off for a vault
where another plugin already claims the colon.

Mobile checklist: not run. The picker is Obsidian's own suggest and the glyph
is a font the plugin already installs, so both should behave on a phone; the
cursor-adjacency rule, which turns a glyph back into its colons when the
cursor touches it, is the one thing a touch screen might answer differently.

The bridge's protocol is unchanged; bridge 2.4.0 still pairs with this release.

### Added

- **Icons in the text.** Type a colon and two letters of an icon's name — `:fo` — and a picker lists the icons that match; Enter writes `:folder: `. In Live Preview and Reading view the shortcode is drawn as the glyph, sized to the text and on its baseline, and shows its colons again under the cursor. The note holds the name, never the glyph: the icons are a font only this plugin installs, so `:folder:` reads as a word wherever the plugin is not. A colon after a word — the kind prose is full of — never opens the picker, and a shortcode inside code, a link or a URL stays text; both rules are one pure module with tests. A setting under **Icons in the text** switches all of it off, for a vault where another plugin already uses the colon.

## 1.39.0 - 2026-09-23

The file pane learns the three things a file manager is expected to know and
did not: several rows at once, an undo, and a way in from the desktop. ⌘-click
and ⇧-click gather rows, and a menu on any of them moves or deletes them all;
the notice after a move or a delete carries Undo for thirty seconds, and a
delete is undone by lifting the file out of the vault's own trash; files
dropped from Finder land in the folder under the pointer, named the way a new
note is named. Underneath, the deletion path that was reviewed for this
release gets its edges fixed — a folder refilled by a sync client within the
grace no longer stays hidden, the grace timer is owned, the name dialog refuses
what the vault refuses — and the tree can be walked by keyboard for the first
time. A note can also be summarised from a PDF it embeds, each passage followed
by a mark that opens the PDF at the page it came from. And the review card
says what its buttons do: "Show" is "Locate", and an update from a source no
longer offers a "Reject" that changed nothing.

Mobile checklist: not run — and this release has more for a phone to say than
most. The keyboard layer and the desktop drop degrade to nothing there by
nature; the undo notice's tappable word, the selection's `aria-selected` on
every row, the PDF passage picker and the review card with one button fewer
all render on a phone and none has been tried on one. All of it is covered by
the suite and was built on a desktop.

The bridge's protocol is unchanged; bridge 2.4.0 still pairs with this release.

### Added

- **A summary out of an attached PDF, with the way back into it.** **Insert: summary from the attached PDF** reads the PDF a doc embeds or links, offers its passages, and writes the ones you choose at the cursor — each followed by a mark that opens the PDF at the page the passage came from. The mark is an ordinary Obsidian link (`Bericht.pdf#page=12&selection=…`), so it needs nothing to render, survives sync, and works in Reading view. The text is read with the pdf.js Obsidian already ships, which is why the feature costs 7 KB rather than a megabyte. A scan says so instead of offering an empty list, and a document past 200 pages says how much of it was read.
- **Several rows at once.** ⌘-click adds a row to the selection, ⇧-click takes every row between the anchor and here, ⇧-arrow grows the range one row at a time, and Escape lets it go. A right click or the menu key on a selected row opens a menu for all of them: **Move … to…** offers only the folders every one of them could go to, and **Delete …** asks once. The rules — what a click does to a selection, when a menu acts on it — are one pure function, `explorer-selection`, with a test for each.
- **Undo, after a move or a delete.** The notice that says what happened now carries **Undo**, for thirty seconds; ⌘Z in the pane and **Explorer: undo the last move or delete** do the same. A move is undone by moving back, and refused with a word when something is at the old path now. A delete is undone by lifting the file out of the vault's own `.trash` — found by listing that folder before and after the trash call, since Obsidian does not say where a file went — and a vault set to use the system trash is told plainly that the pane cannot reach into it.
- **Files dragged in from the desktop.** Drop them on a folder, on any row inside it, or on the header for the root. Each file's path, or the reason it is left out, is decided by `planImport` before a byte is read: a name already taken gets the next free one, the way a new note is named; a folder dropped from the desktop is refused rather than written as an empty file; a file over 200 MB, or the fifty-first in one drop, is left out and named in the notice.

### Changed

- **The review card's "Show" is now "Locate".** It never showed the change — the card does that — it selected the card's text in the note and scrolled there, which is the look-before-you-accept step; the old word promised something else. For an update that inserts text the note does not have yet, the button reads **Locate insertion point** and selects the last words before the point, so the landing is visible rather than a bare cursor that looks as if nothing happened.
- **An update from a source no longer offers "Reject".** Rejecting only hid the card until the next check, which found the source still differing and offered the same card again, while the note stayed marked as having updates it had not taken. The choice on such a card is to accept the update or to leave the note as it is; leaving it needs no button. Proofreading cards keep theirs.

### Fixed

- **A folder deleted and refilled within ten seconds no longer stays hidden.** The pane takes a trashed row away at once and believes the vault again after a grace, but a file a sync client wrote back under that folder within the grace cleared only its own path from what was held back — the folder above it stayed trashed, and so did everything in it, until the timer gave up. A path that exists now clears every folder above it too, on a create and on a rename alike; the rename case had no handling at all.
- **The delete grace timer is owned.** It was a bare `setTimeout` nobody could cancel, so unloading the plugin within ten seconds of a delete left it to fire into a controller that was already gone. Each timer is kept by path and cleared on stop, and cleared early the moment the vault confirms the delete.
- **The name dialog refuses what the vault refuses.** Rename and create checked for `\`, `/` and `:` and approved everything else; the vault then refused `?`, `*`, a leading dot and half a dozen more, every one with the same notice. The rules are one function now, `checkFileName`, with a line under the field for each — and the same characters `sanitizeFilename` strips from a proposed name, so what one removes the other refuses. Surrounding spaces are trimmed rather than kept.
- **The tree can be walked by keyboard.** Every row said `role="treeitem"` and none could take focus. Tab reaches the tree, arrows move and fold, Enter opens, Delete and ⌘⌫ delete, F2 renames, and the menu key opens the menu a right click would. The bindings are a pure map with a test, `rowKeyAction`, so the contract is not something to verify by tabbing through a vault.
- **The delete confirmation opens on Cancel.** Enter from the keyboard that opened it now declines; confirming is one Tab away.
- **A bookmarked note deleted a moment ago leaves the Bookmarks list at once**, as it already left the tree, Latest and the pinned block. It was the one list still waiting for the vault's own event.
- **Deleting or moving a folder forgets its files from the filter's cache.** The vault reports a folder as one event, and the cache was keyed by file, so the files under it were remembered under paths that no longer existed. Forgotten by prefix now.
- **Dragging a row no longer walks the vault on every pointer move.** The paths are read once when the drag begins; the drop still checks against the vault as it is then.
- The confirmation said "the vault's trash"; which trash is the person's own setting, and it may be the system's.

## 1.38.0 - 2026-09-22

Synced notes tell the truth about what is waiting. The Explorer's "Updated
externally" list, its mark, the note badge and the background notice now all
ask one question — does the source hold text the note has not taken — so a
note listed there shows its update cards on "Quelle prüfen", and drops out once
they are accepted. Behind that, devices sharing a vault stop overwriting each
other's sync records: each save merges them note by note, so an update accepted
on one device is not reported again on the next. The Explorer also keeps its
place while you open and close folders, notes under Latest get the same menu as
the tree, and the filter field gains a visible edge and a loupe.

Mobile checklist: not run — and a phone has things to say about this one: a
long press on a Latest row opening the menu (item 7), buttons answering the
first tap on an iPhone, and the pane no longer jumping to the open note on the
first folder tapped after the drawer reopens. All of it is covered by the suite
and was built on a desktop; none of it has been tried on a phone.

The bridge's protocol is unchanged; bridge 2.4.0 still pairs with this release.

### Added
- **Latest rows have the file menu.** A right click, or a long press on a
  phone, on a note under Latest opens the same menu the tree gives it, so a
  note found there can be deleted, renamed or moved without first finding it
  in the tree below.

### Changed
- **The filter field has an edge you can see, and a loupe.** It was a filled box
  with a hairline of `--background-modifier-border` — a token meant for the seam
  between two surfaces. Measured, that edge came out at 1.23:1 in light, and in
  dark at exactly 1.00:1: Obsidian sets the form-field fill to the same colour
  that token resolves to, so fill and edge were one colour and there was no edge
  at all. WCAG asks 3:1 for the boundary of a control.

  The box is gone rather than tinted harder. The pane is already a box, and a
  second one at the top of it was the heaviest thing above a tree of
  thirteen-pixel rows. What is left is the field on the pane's own ground with
  one rule under it, mixed from `--text-normal` so it follows any theme — 54% in
  light, 44% in dark, which clears 3:1 against every background a pane can sit
  on, under Obsidian's own themes and under Klartext. It also gains the loupe it
  never had: the field said "filter" only in its placeholder, which is gone the
  moment anything is typed.

- **Focus says something.** The rule thickens to 2px in the accent, and nothing
  else moves — no ring, which this pane clips along its upper edge into
  something that reads as a rendering fault rather than as focus.

- **The task tally reads as a tally.** The pill behind the figures beside a
  note's name was a wash of the accent so faint it looked like a grey box, so
  the numbers were set in a heavier weight to be findable at all — emphasis
  arriving twice, inside a pill, on a line of plain names. The wash now carries
  the accent properly and the figures sit at the row's own weight, with a
  little more room inside the pill. Nothing about what it says has changed: it
  is still done over total, and a note with nothing left open still loses its
  fill entirely.
- The two places that show a tally — the file pane's rows and the pinned-tag
  cards — held a copy of the pill's styling each, and had drifted. They now
  share one, so a change to the pill can no longer reach one surface and miss
  the other.

### Fixed
- **Devices no longer overwrite each other's sync records.** Each device kept
  its own copy of the records in memory and wrote all of it back on every
  save, so whichever device saved last decided what every device knew: an
  update fetched and accepted on one was forgotten when the other saved, and
  checked again there as news. A save now reads the data file first and merges
  the records note by note, the later check winning; a record dropped on this
  device stays dropped unless another device checked it since. When another
  device's save arrives, its records are merged in the same way at once.
  Other settings keep the rule they had: the last save wins.

- **"Updated externally" lists only what "Quelle prüfen" will show.** The
  Latest section, its mark, the note badge and the poll's notice each asked a
  different question. The list asked whether a source had ever moved, which
  stays true after the update is in the note, and a device whose records were
  behind (another device had fetched and accepted the update, and the note
  arrived by vault sync) stamped a change the note already held. The notice
  asked whether the note differs from its source, which a note with edits of
  its own does on every poll. All of them now ask one thing: does the source
  hold text the note has not taken. A note drops out of the list once its
  update is accepted, local edits alone are no longer announced as an update,
  and a check from the menu no longer answers "up to date" for a note whose
  update cards were shown and never taken.

- **Browsing folders no longer throws the Explorer back to the open note.**
  Every redraw measured the pinned strip while the list was empty, which reset
  the scroll to the top; the reveal that follows the open note then found it
  off screen and centred it. The pane now keeps its place across a redraw, and
  opening or closing a folder drops a reveal still waiting from a note opened
  while the sidebar was shut.

- **The filter field was 30px tall, not the 32px it asked for.** Obsidian sets
  the height of a search input at a specificity a class rule loses to, so that
  line had never taken effect. The same rule repainted the field's fill and
  border on hover, which is what would have quietly undone the change above.
  Every selector for this field now names the element and out-ranks it.

- **Buttons needed two taps on an iPhone.** iOS holds the first tap back while
  it waits to see whether a second one follows, because two taps mean zoom —
  and during that wait the tap can be lost, most easily when the element
  changes underneath it, which the review panel does on every state change.
  Obsidian exempts its own controls by marking them `.is-clickable` or
  `.clickable-icon`, both of which carry `touch-action: manipulation`; a button
  this plugin builds is neither, so it now says so itself. That is why the
  plugin's buttons could feel slower to a thumb than the app's own.
- The review panel no longer redraws itself while a finger is on it. It rebuilds
  its whole tree on every state change — a glossary parse finishing, a source
  check returning, staleness recomputed as you type — and any of those landing
  mid-tap destroys the button under the finger and puts an identical one in its
  place. The redraw now waits until the tap has resolved.

## 1.37.0 - 2026-09-20

The plugin's hand-built buttons stop being shaped by whatever theme is
installed. The review panel's actions, the file chips, the icon picker's cells
and the Explorer's clear control each claimed nothing, so Obsidian's ten button
rules reached them unopposed; they now take one of nine roles that claim every
property those rules set, and the difference is visible in the review panel,
where the actions finally read as primary, secondary, quiet and destructive
rather than all alike. Along with it, the panel's glyphs each mean one thing
again, and a file row's task tally now leads with what is done instead of
announcing an untouched note as finished.

Mobile checklist: not run — and this is a release where a phone had something to
say. Item 7 is that the file pane's icons draw, and one of the fixes here is
exactly that failing: giving a control a role also gave it the role's font, and
the Explorer's clear ✕ came out as a blank box until the icon font was claimed
back. That was found and fixed on a desktop. What is checked instead is what a
desktop can check, and it is more than usual: `obsidian-cascade.test.ts` reads
the button rules out of an installed Obsidian and proves each role wins against
them, and `button-roles.test.ts` holds every hand-built button to a role. Both
are checks against the host, not against a phone.

Bridge 2.4.0 is unchanged and still pairs with this release.

### Changed

- **Buttons take one of nine roles.** The panel's actions, the file chips, the icon picker's cells and the explorer's clear control were four hand-built looks, none of which claimed a background, a border, a radius or a colour — so Obsidian's ten button rules reached them unopposed and each ended up shaped by the host rather than by this plugin. They now carry `sb` plus one role, and each role claims every property Obsidian's own button rules set — height, padding, radius, shadow, fill, label colour and type. Their own classes keep layout and nothing else. Three things a user will see: the review actions read as primary, secondary, quiet and destructive rather than all alike; the file chips lose their 999px pill for the role set's one segment shape, with an accent tint on the chosen one; and the explorer's clear control moves from 22px in `--text-faint` to the role's 24px in `--text-muted`, because `--text-faint` on a control measures 2.3:1 on white. Obsidian's own dialog buttons — the ones `Setting.addButton` makes — are untouched: those are the host's chrome, not ours.

### Fixed
- **The task tally on a file row said the opposite of what it meant, and was too faint to read.** `7 / 7` was *seven still open*, but `x / y` is read as progress by anyone who has seen a progress figure, so a note with seven untouched tasks announced itself as finished. The numbers now lead with done — `0/7` for that same note, `9/9` only when a note really is finished — which is what the form already implied. It is drawn at the row's own size and family instead of a smaller one, so the tally is part of that line of type rather than a footnote under it, and it has moved off `--text-faint`, which measures 2.3:1 on white. Done leads in `--text-normal` at weight 500 and the total stays muted behind it; a note with nothing left open goes quiet altogether, so the rows that still want work are the only ones carrying weight in the column. Large tallies keep their full width and the name ellipses instead — a name is recognisable from its first characters and a half-drawn number is not. Behind the figures sits a soft accent tint, so the column can be found without being read; a note with nothing open has no tint, which is what makes the tint mean “there is work here”. The tint is accent rather than a neutral on purpose: a row's own hover and active fills are translucent neutral washes, and a neutral tint would be the same colour arriving twice and would vanish under the pointer. Measured in Obsidian, the tint stands 22 out of 255 clear of the row on a hovered row and on the active one alike.

- **A blank line inside a suggestion no longer gets a stub of highlight.** The diff marks are drawn with `box-decoration-break: clone` so the stroke lands and lifts on every line of a multi-line change. A blank line got a fragment of its own too — no text, but the mark's side padding on each end, painted as a small green tab floating between two paragraphs. A line with nothing on it has nothing to mark, so it is no longer marked. Measured in Obsidian: 81 painted pixels on the blank line before, 0 after, with both text lines unchanged. A lone space between two changed words keeps its mark — that one really is part of the change, and dropping it would break the stroke between them.
- **The Explorer's clear ✕ went back to being a picture.** Giving it a role also gave it the role's font, and a role's font out-ranks the bundled icon font's own rule — so the glyph was drawn from a monospace fallback that has nothing at that code point, and the control rendered as a blank box at the wrong size. The icon font and the 14px size are claimed back where the button is itself a glyph.
- **The icon picker's phone rule pointed at nothing.** The rule that stops Obsidian stretching a button inside a modal's setting row named a class that sits on the dialog's content box, not on the dialog, so it could never match. Found by looking for it in a running Obsidian rather than in the stylesheet.

- **The review panel's glyphs each mean one thing.** Two were doing two jobs: `x` was both *Abbrechen* (stop the whole run) and *Verwerfen* (dismiss one suggestion), and *Alle übernehmen* wore a double tick against the single tick on each card — a three-pixel difference at the size these actually paint. Stop is now a stop sign, *Alle übernehmen* a checklist, *Anzeigen* a locate pin rather than a rifle reticle, *Korrektur lesen* a text scan rather than a magic wand, and *Glossar prüfen* a lettered book. *Korrektur lesen* deliberately does not take the panel's own tab icon: that mark means "the proofreading panel", and the same mark on a button inside it would mean two things at once.
- The panel's buttons may now be built without a glyph at all. They all have one today, because this panel is a queue — accept, reject and show repeat once per suggestion card, so the eye lands on the glyph and the word only confirms. That is what earns them; a button whose icon does no work the word cannot should be able to say so.

### Removed

- **A dead rule that set the label glyphs to 14px.** `.schreibstube-review-icon svg` is (0,1,1) and the role base's `:is(…) .sb svg` is (0,2,1), so it never applied: the stylesheet read 14px and Obsidian painted 12px for as long as the rule existed. 12px is also the right pairing with an 11.375px label, so it is gone rather than made to win.
- **`kit/button.css`, and the test that held this stylesheet identical to it.** The role set arrived here as a file copied from another project, with a test that failed when the two drifted. That made this plugin's buttons unchangeable without a red build somewhere else, which is the opposite of what a separate plugin should be. The rules are unchanged and are now this stylesheet's own; the reasoning that was in the copied file is in the comment above them. What remains is `src/services/button-roles.test.ts` (the base claims what Obsidian sets; every hand-built button names a role) and `src/services/obsidian-cascade.test.ts` — both testing this plugin against its host, neither naming another project.

## 1.36.1 - 2026-09-19

Nine fixes, six of them for bugs 1.36.0 put in front of people. Two of those
six were costing someone their words rather than merely annoying them: an
accepted update from a source could land inside a line, and a title typed
into the editor could be overwritten by the source's. The others were quiet
— a note that stopped syncing without saying so, a panel that emptied itself
when you clicked inside it, a button that did nothing at all.

Mobile checklist: not run. This release touches the review panel, the
Explorer filter and how a marked run of text is drawn, which is three things
a phone would have had an opinion about. What was checked instead is what a
desktop can check: the filter's cost, measured directly — a two-thousand-word
paste against twenty thousand files went from forty-three seconds and more
memory than a phone has, to under a fifth of a second — and the panel and
anchor changes, which are decided in tested modules. None of that is a phone,
and the release notes should not pretend otherwise.

Bridge 2.4.0 is unchanged and still pairs with this release.

### Changed

- **A marked run of text is drawn with the family's pen.** The diff marks were flat slabs from `--background-modifier-error` and `--background-modifier-success` — tokens a theme picks for a toast or a form field, not for a run of prose. Measured in Obsidian, they painted 312 (insert) and 277 (delete) from the page in Euclidean RGB against the theme's own highlight at 70: the loudest marks in the family by a factor of four, and theme-dependent on top, since a theme sets that token's saturation for a UI affordance. They now carry the stroke Klartext defines in its `kit/highlight.css` — a feathered landing and lift, square ends, no halo, and one stroke per line, which is where a long diff run shows it. Copied at the file level, not shared at runtime: Obsidian loads every plugin's CSS globally, so a shared class name would couple the plugins through whichever loaded last. The ink stays semantic (green for an insertion, red for a deletion and a flag) and the strikethrough stays; only the shape and the strength change, to 79 and 70, inside the family's 60–140 band. The glossary's wavy underline is untouched — it is a different signal, not a highlight.

### Fixed

- **Related notes follows the note in front of you again.** Opened from the palette the panel was supposed to follow along, and opened from a note's menu to stay on that note — which is what the README has always said. Both openings asked for the same thing, so the panel was pinned however it was opened and never moved again, not even after a restart: the flag that says which was wanted was written as "pinned" in the one place both go through. The palette now says it is starting the reader off, the menu says the reader named the note, and the panel behaves as documented. The view's second way of pinning itself, which nothing had ever called, is gone.
- **A correction offered at the start of a paragraph can be accepted.** Found reviewing the fix below: a card is anchored to the text recorded before it, and for an insertion at the very start of a paragraph that text was looked for inside the paragraph, where there is none. Such a card was unplaceable against the very note it had just been read from — it looked ordinary and Accept did nothing. The text before it is now read from the note rather than from the paragraph, and an insertion at the very start of a note, where there is genuinely nothing before it, is placed at the start, which is the one offset no edit can move.
- **An accepted update lands where it belongs.** A source that gained a block made a card with no text of its own, and the check for "is this still where I left it" reads the text at the recorded offsets — which for such a card is the empty string, and every offset in every document holds that. So the card never went stale, however far the note had moved under it: accept another card above it first and the new block landed inside a line. A card like this now remembers the text it was recorded behind, travels with it when the note moves, and goes stale when that text is gone — which costs a re-run of the check, where the old behaviour cost the note.
- **A title you just typed is no longer overwritten by the source's.** Properties are written into the open editor rather than to disk, precisely so a check on a timer cannot land behind what you are typing. The writer had two ways of saying it had made no edit — "the note already says this" and "one line cannot express this" — and said both the same way, so the first fell through to the disk writer, which puts the source's title over yours without asking. The two are now different answers.
- **A note whose check interval is not a number is now refused.** YAML reads `.inf` and `.nan` as numbers, and both slipped past the "at least one minute" check to become an interval no note is ever due on again — silently, while the panel reported the schedule as understood.
- **Switching a glossary on or off no longer empties the panel.** The panel asked Obsidian which note was open in order to redraw itself, and clicking something in the panel can leave Obsidian with no open note at all. Asked that way it answered by clearing the glossary, the matcher and the source row for the note it was still holding a queue for. It now redraws for the note it is speaking for.
- **One note's check no longer blocks every other note's.** A source can take twenty seconds to answer, and for the whole of it any note opened meanwhile had its check-on-open dropped. A check in flight is now held against the note it belongs to.
- **Check source says something when sync is off.** The button and the command returned in silence, which reads as a broken control; they now say what is switched off and where to switch it on, as the vault-wide check already did.
- **A pasted filter no longer freezes the app.** The Explorer's filter scored every word of a query against every file, holding one number per file per word — fine for the word or three anybody types, and hundreds of megabytes for a paragraph pasted into the box by accident. Against twenty thousand files a two-thousand-word paste took forty-three seconds and the memory it asked for is more than a phone has. A query is now read up to its first dozen words, which no typed filter reaches: the same paste is answered in under a fifth of a second, with the answer the first dozen words would have given.

## 1.36.0 - 2026-09-19

Mobile checklist: not run. The one thing in this release a phone would have
told us is how the divider behaves under a thumb, and that was checked in a
browser instead — against the real stylesheet, driven by the browser's own
touch input rather than by synthetic events: a touch on the divider drags it,
and a touch anywhere else on the picture leaves it alone, so the note still
scrolls past. That is a good check and it is not a phone.

Bridge 2.4.0 is unchanged and still pairs with this release.

### Added

- **A before/after slider in a slideshow block.** `layout: compare` lays the block's first two images in one frame, the first over the second, under a divider that is dragged across them — a renovation, a retouch, a room before and after the furniture. Press anywhere on the picture to send the divider there, or use the arrow keys, with Home and End for an edge. Both pictures are cropped to the frame, which takes the proportions of the first picture the vault has, because a wipe only reads as one thing changing while the two sides line up exactly. The alt texts label the sides instead of the header, since both pictures are on screen at once and neither is the one a header would be naming. The expand control opens the usual fullscreen view, where the two step back and forth at full size.

## 1.35.2 - 2026-09-18

Mobile checklist: not run. The result list was checked in a browser at 240, 320
and 420 pixels wide against the real stylesheet, which is the width a sidebar
actually gets, but not on a device.

Bridge 2.4.0 is unchanged and still pairs with this release.

### Fixed

- **The filter's results no longer overlap each other.** 1.35.1 drew the folder as a second line inside the result's row, and every row in the pane is one line by construction — so the folder did not make the row taller, it spilled onto the row below, and the list came out as overlapping text. The row and its folder are now two elements rather than one, so the row stays the row the tree draws and the folder sits beneath it.
- **A long file name keeps its icon.** With the row made to wrap, a name longer than the sidebar took a line of its own and left the icon stranded above it — which is every file name in a real vault. The name now stays beside its icon and is cut with an ellipsis, and the folder under it is cut the same way rather than wrapping into a paragraph.
- **Pressing the folder line opens the file** its row names, instead of doing nothing.

## 1.35.1 - 2026-09-18

What 1.35.0 was supposed to deliver. The ranking it added was real and the pane
drawing it threw the order away, so the release was invisible on a first look;
reading how a file's fields are gathered then found three ways hand-written
frontmatter emptied them. A patch rather than a feature, because nothing here is
new — it is the previous release doing what its entry claimed.

Mobile checklist: not run for this release. Not yet tried on a phone: the result
list, which is new layout, and a narrow sidebar is its hardest case.

Bridge 2.4.0 is unchanged and still pairs with this release.

### Changed

- **A filter draws its matches as a list, best first, instead of filtering the tree.** The ranking added in 1.35.0 was thrown away by the pane that drew it: results came back in folder order, so the best match sat wherever the alphabet had put its folder and a search that worked looked exactly like one that did not. While the box has text the tree steps aside for a flat list in rank order, each row carrying the folder it came from — a tree is the right shape for browsing and the wrong one for searching. The rows are the same rows: the same icons, marks, menu and open state. Clearing the box brings the tree back as it was.
- **A filter that matches nothing now says so** rather than leaving an empty section with no explanation.

### Fixed

- **Frontmatter a person wrote by hand can no longer quietly empty a note's search fields.** `aliases` written as a bare string was ignored, where Obsidian accepts it; a list holding a number or a null threw its usable entries away with the rubbish; and a `title` that was neither text nor a number reached the tokenizer as `[object Object]`, putting the word *object* into the index of every note whose frontmatter was shaped wrongly. Each shape is now read for what it holds and has a test.

## 1.35.0 - 2026-09-18

Mobile checklist: not run for this release. Everything in it was checked by the
test suite and the build's own guards, not on a device. New and not yet tried on
a phone: the Explorer's filter, which now ranks rather than matches and so does
more work between keystrokes, and the related-notes sidebar.

Bridge 2.4.0 is unchanged and still pairs with this release.

### Added

- **The Explorer's filter searches what a file is called, in every sense.** It matched the file name as a piece of text and nothing else, so a note called `Objekt 12.md` whose `title` reads *Villa Seeblick* could not be found by its title, and *Vertrag* never offered *Mietvertrag* — a German compound is searched for by the word at its end. The filter now reads a file's name, its `title`, its aliases, its tags and the folders above it, each weighted by how much of a claim a hit there is, and weighs every word typed by how rare it is in the vault: a word every file shares barely moves a result, a word one file holds decides it. Typing `tag:`, `pfad:` or `name:` (and their English spellings) narrows to that one dimension. It is still not a content search — Obsidian's own search reads note bodies and has the operators for it.
- **A capped result list keeps the best matches rather than the first two hundred.** The list stopped at two hundred rows in tree order, so what survived depended on where in the alphabet a folder sat. It now ranks first and cuts second, and a pinned row or a note in Latest that matched is shown whether or not the tree had room for it.
- **Related notes.** A sidebar listing the notes that belong with the one that is open: those it links or is linked by, those pointing at the same third note, those the same note lists, those sharing its tags, and — only as a tiebreak — those in its folder. Every shared thing is weighted by how rare it is, so an index note linking to four hundred others does not make all four hundred related to each other. Each card says why it is there. Open it with **Related notes** in the palette or from a note's menu in the Explorer; from the palette it follows whatever note is open, from the menu it stays on the note it was asked about. Nothing is downloaded, nothing is sent anywhere, and it works the same on a phone: the link graph is the one Obsidian has already resolved, so asking costs no file reads.

## 1.34.1 - 2026-09-18

Mobile checklist: not run for this release. The feature layout was measured in
a browser at desktop and phone width with the plugin's own stylesheet; the
slideshow fixes have not been tried on a device.

Bridge 2.4.0 is unchanged and still pairs with this release.

### Fixed

- **The feature slideshow keeps its details beside the scene.** The two pictures beside the large one were sized by their own proportions, so a tall one stretched the row far below the main picture and pushed the second detail out of the scene. The column is now exactly as tall as the main picture, and the details share it. A feature now uses the block's first three images and leaves any further ones out, rather than rotating a fourth into the scene.
- **Images whose path is written with `%20` are shown.** A Markdown link spells a space as `%20` (`![](my%20photo.png)`), and the slideshow looked the path up as written, so the file was not found. It now also tries the decoded path, and a path in angle brackets (`![](<my photo.png>)`).
- **The slideshow's controls no longer sit under Obsidian's "edit this block" button.** In live preview Obsidian shows its own `</>` in the top-right corner of a rendered block when the pointer is over it, which covered the "next" arrow. The header now leaves that corner free in live preview; the reading view is unchanged.

## 1.34.0 - 2026-09-18

Mobile checklist: not run for this release. Everything in it was checked by the
test suite and the build's own guards, not on a device. New and not yet tried on
a phone: the file pane following the open note and its new icons and short
names, the five slideshow layouts, the property menu's two entries, and both
ways of turning a selection into a table.

Bridge 2.4.0 is unchanged and still pairs with this release.

### Added

- **The explorer follows the open note.** Opening a note by any route — a link, the quick switcher, a search — opens the folders above it in Schreibstube Explorer and brings its row into view, scrolling only when it is off screen. A collapsed sidebar stays collapsed and the row is in view the next time it opens.
- **PDFs, Excalidraw drawings and bases get their own icons** in Schreibstube Explorer, where they were a blank sheet or a text note. An icon chosen for a file still wins.
- **SVG pictures, Excalidraw drawings and bases are shown without their extension** in Schreibstube Explorer, as notes are: `Plan.excalidraw.md`, `Plan.excalidraw.svg` and `Plan.base` all read **Plan**, told apart by their icons. Renaming edits the visible name and keeps the suffix.
- **Table from the selection.** Selected lines become a Markdown table, from the editor's context menu (**In Tabelle umwandeln**) or the palette (**Einfügen: Tabelle aus der Auswahl**). Tab-, semicolon- and comma-separated lines and `Schlüssel: Wert` lists are converted locally; colour lists get separate RGB and Hex columns.
- **An icon per property.** A property's menu in live preview (click its icon) has **Icon wählen …**, which replaces the type icon for that key in every note — in live preview, the reading view and the properties sidebar.
- **Today's date in properties.** **Heute eintragen** in the same menu sets the property to today: ISO for date properties, one more entry for lists, the configured **Datumsformat** for text. **Einfügen: heutiges Datum** puts the date at the cursor, in a property field or in the note, and can be given a hotkey.
- **Slideshow layouts.** A ```` ```schreibstube-slideshow``` ```` block takes a `layout:` line. `filmstrip` puts every image as a thumbnail under the stage, to jump straight to one. `feature` sets one image large with the next two beside it as tiles that come forward when pressed. `strip` sets every image at once in a row of equal tiles, wrapping to rows of three past four. `masonry` shows every image at once at its own proportions, packed into columns. Without the line the block is the stage it has always been. In every layout the only text is an image's alt text in the header; in `strip` and `masonry` it names the image under the pointer or focus.
- **AI table from the selection.** For text without clear separators, **Mit KI in Tabelle umwandeln** / **Einfügen: KI-Tabelle aus der Auswahl** sends the selection to the shared AI model, validates the reply before anything in the note changes, and replaces nothing if the text was edited while the request ran.

### Changed

- **The slideshow's controls stand on the page without a chip behind them.** They were buttons, and in the reading view a button wears the theme's fill and shadow, so three grey boxes sat over every picture. They are now drawn the way the file pane draws its own: the plugin's icon font, no fill in any state, the icon darkening on hover and only where hovering is a thing that happens. The fullscreen view's arrows and its ✕ use the same glyphs, where they were typed characters.

## 1.33.0 - 2026-09-17

Mobile checklist: not run for this release. Everything in it was checked by the
test suite and the build's own guards, not on a device. The checklist now uses
the new command names. A click on the link-mode indicator in the status bar and
the two new buttons under Drucken and Veröffentlichen are new and have not been
tried on a phone.

Bridge 2.4.0 is unchanged and still pairs with this release.

### Changed

- **The command palette is shorter and sorts by what a command acts on.** Commands are named after their object, so related ones sit together: `Doc …` for the note in front of you (Neues Doc, Doc aktualisieren, Doc korrigieren, Doc drucken, Doc als Mail senden, Doc mit KI umbenennen, Antworten ins Doc holen), `Einfügen: …` for what goes into it (Aufgaben-Zusammenfassung, Diaschau, KI-Zusammenfassung der Auswahl), and `Fokus: …`, `Explorer: …` and `Links: …` for the view. The English names follow the same pattern ("Proof-read doc", "Insert: slideshow"). Thirty-two commands are twenty-three.
- **Commands that were one choice asked three ways are one command.** The two AI renames are **Doc mit KI umbenennen**, which renames a picture when a picture is open and a note otherwise. The three link modes are **Links: Seite wechseln**, which moves from normal to left to right and back, as a click on the status bar indicator now does too. The two comparisons with Reminders are **Erinnerungen abgleichen**, which asks about the open note when it has sent tasks and about the whole list otherwise. **Fokus: Satz** and **Fokus: Absatz** turn focus mode off when their mode is already on, which replaces "Fokus: aus".
- **What is done once is a button, not a command.** Adding a print template is **Vorlage anlegen** in the print settings, and opening the published site is **Website öffnen** in the publishing settings.

### Removed

- **"Check this note against the glossary"** as a command. The review sidebar's button does the same, and proof-reading a doc checks the glossary first anyway.
- **"Preview the publication"**. Publishing a folder already shows the plan and waits for confirmation before anything is uploaded.

Hotkeys follow a command's id. The merged rename and Reminders commands keep an old id (`rename-from-content`, `fetch-done-from-reminders`), and every renamed command keeps its own, so those hotkeys still work. A hotkey bound to the image rename, the note-only Reminders check, "Focus: off", any of the three link modes, the glossary check, the print template, the preview or the website has to be bound again; the link modes are now `switch-link-side`.

## 1.32.0 - 2026-09-17

Mobile checklist: not run for this release. Everything in it was checked by the
test suite and the build's own guards, not on a device. Nothing here changes the
file pane, the overlay or printing; the sync fix writes a note's properties
through its editor, which a phone does the same way a laptop does.

Bridge 2.4.0 is unchanged and still pairs with this release.

### Fixed

- **Focus mode's sentence dimming is now visible on a light page, and follows the dim strength setting.** Sentence mode cannot dim with opacity — the focused sentence sits inside the dimmed line, and opacity on an ancestor is a ceiling its children cannot rise above — so it dimmed by colour, to a fixed `--text-muted`. That ignored the dim strength setting entirely, which only ever reached paragraph mode. It also read very differently by page mode: measured in Obsidian, the contrast ratios barely differ (12.6:1 to 7.23:1 on a light page, 11.7:1 to 7.11:1 on a dark one) and neither does the lightness step, but the luminance change the eye judges — taken against whichever of the text or the page is brighter — was 6.2% on white against 42.2% on black. On a light page the page is the bright reference, so two dark greys on it hardly separate. The dimmed text now mixes toward the page by the setting's own fraction, which is exactly the colour paragraph mode composites to: one setting drives both modes, and the change becomes 38.5% on light and 80.6% on dark. Obsidian's own light theme showed the same shape, so this was never one theme's palette.

- **The plugin's icon no longer reads darker than the icons beside it.** In a sidebar tab row it carried a heavier stroke than Obsidian's own: the registered icon pinned its stroke width, where a Lucide icon has none and inherits the one Obsidian sets for the context — thinner in a tab, thicker in the ribbon. The pin also sat in the wrong units, since the icon's group scales its stroke along with its geometry, so it drew at 8.33% of the icon's width against every neighbour's 7.29%. The attribute is gone and the icon now follows Obsidian at every size. The colour was never different. `assets/logo.svg` is unchanged: a standalone file has no stylesheet to inherit from.
- **Accepting a first sync no longer leaves the note empty.** A check wrote the note's `title` and `updatedAt` to the file on disk and then offered the document as cards; accepting them filled the editor, and Obsidian, merging the file it had just been told about into the editor, could not place a whole document against frontmatter that had changed underneath it and kept the file's version without a word. The note ended up with its properties and nothing else, while the plugin recorded it as matching its source. A note that is open now gets its properties through its editor, before the cards are measured, so there is one copy of it and the editor saves it.
- **A manual check gives a note back the document it lost.** A note recorded as matching its source answered "unchanged" to every check while the source stood still, so the text that went missing above could not be fetched again. Checking by hand now fetches the whole document whenever the note no longer holds what the source last sent.
- **A README's logo is no longer part of its title.** The title is taken from the first heading, and a GitHub README often puts an `<img>` there; the tag was written into `title` as it stood. HTML is left out now, and a heading that is only a picture gives no title.

## 1.31.0 - 2026-09-16

Mobile checklist: not run for this release. Everything in it was checked by the
test suite and the build's own guards, not on a device. A pinned tag is new
on the file pane and adds a sidebar of note cards; step 7 of the checklist is
where a phone would show it, and a long press on a pinned tag should open its
menu the way it does on a pinned file.

Bridge 2.4.0 is unchanged and still pairs with this release.

### Added

- **A tag can be pinned, and its row counts the tasks of every note carrying it.** Pinned files are places to go; a pinned tag is a question kept on screen: how much is still open across everything tagged `#projekt`. The row shows open over total, added up across every note that carries the tag in its frontmatter or its text, nested tags included and case ignored, the way Obsidian's own tag search finds them. Each note counts once per row, and a note with two pinned tags counts in both, because it belongs to both. Pin a tag with **Explorer: pin a tag**, or from a note's menu with **Pin a tag of this note…** — Obsidian's tag list has no menu a plugin can add to, and a note's long press is the one gesture a phone has. Pressing the row lists the tagged notes as cards in the right sidebar, open work first, and a press on a card opens the note. The pin lives in `explorer.json` with the others, so it reaches every device and can be dragged into order among them.

### Fixed

- **A note unbound on one device is unbound on the others, record and all.** The binding already travelled with the note, but the sync record beside it stayed on every device that had checked it, and binding the note again later compared the new source against the old baseline — a note nobody had touched came back as edited locally. A record whose note no longer names its source, or names a different one, is now dropped the moment the note's frontmatter says so, and before every poll. Changing a note's source in the bind dialogue is covered by the same rule; it used to keep the old baseline too.
- **A note moved on another device keeps its sync record.** A sync client may deliver a rename as a delete and a create, and a device that was closed sees only a note at a new path, so the next check there was a first sync, with an `updatedAt` the document had not earned. A record now names the source it was made against and is kept for thirty days after its note disappears; a bound note with no record takes it over when it names the same source and still holds exactly the text the record was made against. A note written afresh is never handed someone else's baseline.

## 1.30.0 - 2026-09-16

Mobile checklist: not run for this release. The one change is the plugin's
icon, which the ribbon, the pane's tab and the command draw from the same
registered SVG on every platform; the test suite pins its geometry and its
rules. Step 7 of the checklist, the file pane's icons drawing, is the one a
phone would show.

Bridge 2.4.0 is unchanged and still pairs with this release.

### Changed

- **The plugin has a new icon.** A speech bubble holding a small branch graph, drawn to the same rules as Obsidian's own icons, so it reads as one of them in the ribbon, the tab and the command palette. It replaces the house with a quill on the ribbon button, on the file pane's tab and, new, on the "Open file pane" command. Registered under a new name, so a workspace restored from before this release draws the new icon on the pane's tab as soon as the plugin loads. The same mark ships as `assets/logo.svg`.

## 1.29.0 - 2026-09-14

Mobile checklist: not run for this release. Everything in it was checked by the
test suite and the build's own guards, not on a device. Three things here are
the ones a phone would show first: a pinned row now opens its menu on a long
press, where it answered only a click before; a slideshow no longer turns the
page when a scrolling thumb drifts sideways; and the file pane's folder menu
no longer reads the whole vault to open. Steps 3, 5 and 7 of the checklist
cover them.

Bridge 2.4.0 accompanies this release. The protocol is unchanged, so an older
bridge still serves this plugin, but the byte bounds and the validated search
body are worth deploying.

### Fixed

- **A private repository now syncs from the link GitHub's Raw button gives you.** That button has written `raw.githubusercontent.com/owner/repo/refs/heads/main/…` for some time, and the bind dialogue's placeholder invites exactly that link. Without a token the raw host resolved it and the note synced; with a token the fetch goes through GitHub's contents API instead, and the plugin read `refs` as the branch and `heads/main/…` as the file, so the API answered 404 for every check. The `refs/heads/` and `refs/tags/` forms are now read as the ref they name, on raw and page links alike.
- **A private repository now syncs a file whose name has a space or an umlaut in it.** The URL spells `Mein Dokument/Über.md` as `Mein%20Dokument/%C3%9Cber.md`, and the contents API request encoded that spelling a second time, asking GitHub for a file no repository has. The raw host, which serves a public repository, was handed the URL unchanged and found the file. The API is now asked for the name as the repository has it.
- **A check that fails says why.** A check from the file pane counted a failure and reported "The source cannot be fetched", and nothing anywhere said what the source had answered. A note bound to a private repository whose token was not granted that repository therefore looked, from the notice, like a note that was fine. The notice for a single note now carries the reason, every failed note is named in the console, and a GitHub 404 with a token says the token may not be able to see the repository, since GitHub answers a token without access exactly as it answers no token at all.
- **A token pasted with a stray newline is sent as the token.** It was sent with the newline, which the platform refuses as a header value, and the refusal named nothing.
- **A check that threw before it began no longer wedges every later one.** The token was looked up after the "check running" flag was set and before the guard that clears it, so a lookup that threw left the plugin answering "a check is already running" until Obsidian restarted.
- **A poll that could not run is no longer recorded as having run.** A scheduled poll that met a check already in progress, or one that fired with sync switched off, still stamped the clock, so the catch-up on the next start saw nothing owed and that round never happened.
- **A check that a note could not be read no longer throws away every other note's result.** One note taken away by a sync client between the listing and the read rejected the whole poll, and every record already computed — validators, timestamps, counts — was discarded with it.
- **Two checks of the same note can no longer run at once.** The guard was set after the note was read, so the check on open and a press of the button in the same moment both fetched, and the second wrote a record built before either had landed.
- **The glossary of the note you left no longer arrives for the note you opened.** Two notes opened in quick succession loaded their glossaries side by side, and whichever finished last was applied — under the other note's name.
- **A summary no longer replaces the wrong words.** The range was taken before the request and written afterwards without looking: an edit above the selection moved the text out from under it. The text is checked before it is replaced, and left alone with a notice when it has moved.
- **A picture that vanished mid-rename says so.** The read of its bytes sat outside every guard, so it failed past all of them and left "renaming…" as the last word on screen.
- **A failed rename no longer always blames a name collision.** Any failure said a file of that name may exist, including one that had just been moved or deleted, which sent people looking for a file that was not there.
- **The heading overlay no longer comes back after the plugin is switched off.** A scroll queues a frame, and disabling the plugin does not cancel it: the frame arrived after the teardown and drew a fresh overlay into a live note, with nothing left to take it down.
- **A reading view stops reporting to a plugin that is gone.** Obsidian takes back the post-processor on unload but not the listeners it attached, so every reading view still open kept watching its scroll position for a controller that no longer existed.
- **A pinned row answers a long press.** It was wired to a click and a right click only, which on a phone is no way to its menu at all — the same row one section below has had one for months.
- **A slideshow no longer turns the page when you scroll past it.** The swipe was measured on width alone, so a thumb scrolling the note with a little sideways drift counted as a swipe.
- **A typesetter that failed to start no longer leaves its thread behind.** Each retry started another and let go of the last, worker and blob URL both.
- **A glossary can name its language without taking the review down.** The language comes out of frontmatter and was looked up on a plain object, so `constructor` resolved to a function and the run ended in "suffixes.map is not a function".
- **A glossary linked with an alias or a heading resolves.** `[[Glossar|G]]` was read as a file called "Glossar|G" — offered by the picker, reported missing by the note.
- **A second table in a glossary note is no longer read as terms.** Every line starting with a pipe was, fenced blocks included, so a changelog below the terms became broken rows to complain about. A skipped row now names the line it is on, rather than a row number that counted the separator.
- **Bold italic no longer refuses to print.** `***so***` emitted one closing bracket where Typst wanted two, and Typst rejects the whole document for it.
- **A link in angle brackets prints as a link.** It starts with a letter, so the rule that drops HTML swallowed every one of them and reported them as HTML that had been dropped.
- **A URL in prose no longer takes the rest of its line off the page.** `//` opens a comment in Typst, and nothing was escaping it.
- **`%%` inside a code block stays on the page.** Comments were stripped before fences were known, so two markers in a SQL sample deleted the code between them.
- **A list indented with a tab nests.** A tab counted as one column where two are needed, so every level of an Obsidian-indented list came out flat.
- **An underscore inside a word stays inside the word.** Only the closing side was checked, so `my_var` opened emphasis and ran to the next underscore in the sentence.
- **A four-backtick fence holds the code in it back from the review.** The proof-read segmenter kept its own fence rule, which ended at the first inner fence and sent the rest to the model as prose.
- **Two prices are no longer read as a formula.** "$5 bis $10" masked the words between them out of the review entirely.
- **A shell comment is no longer printed as the document's title.** The first `#` in the note was taken, fenced blocks included.
- **A Markdown image embed in an email is escaped, as the wikilink form already was.** They do the same thing: `![](Privat/Gehalt.png)` renders the vault file it names, and a remote one reports when the note is read.
- **A rename limit that cannot be satisfied is no longer saved.** A minimum above the maximum refused every note for being too short and truncated the rest below that same floor; the two are now bounded and kept in order, and the fields say so.
- **A nulled key in the data file no longer reads as the number zero.** `proofreadConcurrency: null` became one request in flight and `summarizeMaxTokens: ""` became sixty-four tokens, from a file that said neither.
- **The bridge answers a malformed search as the caller's mistake.** A wrongly typed field reached the IMAP call, threw there, and came back as a bad gateway quoting the bridge's own source.
- **A publish no longer orphans pages when the manifest cannot be read.** A permission error or a dropped connection read as "no manifest", and the commit then wrote a fresh one naming only that build — every page an earlier publish had put up became a file nothing knew about.
- **An SFTP failure no longer tells the vault where the web root is.** The summary the code promised was never applied; the detail now goes to the bridge's log with the request id, where it belongs.
- **The bridge refuses to boot on a variable it cannot read.** `PORT=808O` and `AUTH_FAILURE_LIMIT=0` were silently replaced by defaults, and `TRUST_PROXY=flase` read as true — in a module whose whole promise is that a misconfigured deployment does not start.

### Changed

- **A folder's menu no longer reads the whole vault.** Asking whether a folder holds a bound note listed every Markdown file in the vault and filtered by path; it now walks the folder and stops at the first one.
- **A Reminders report no longer reads every note to find one task.** The note each sent task came from was already remembered and never consulted.
- **An image upload is held to the image limit before its bytes are in memory,** rather than to the video limit it shares a route with and the image one afterwards.
- **A mailbox search bounds what it downloads.** Fifty messages with attachments were pulled down and parsed in full before anything trimmed them.
- **The throttle forgets addresses whose failures have aged out,** instead of remembering every address that ever failed for as long as the process runs.
- **The release workflow reads its version from the environment,** rather than expanding a person's typing into a shell line and an `awk` program before any check has run.
- **The bundle guard measures bytes and knows every Node built-in,** where it counted UTF-16 units and looked only for the `node:` prefix.
- **One rule for where a fenced block starts and stops,** now used by the segmenter, the glossary parser, the Typst converter and the title reader, each of which had its own.
- **One wording for what a check of several notes found,** where the vault command, the folder menu and the note menu each had their own and had already drifted.
- **One decision for whether a source is due and which validator to send,** shared by the poll and the panel, which had answered it separately and disagreed about what to keep.

## 1.28.0 - 2026-09-14

### Added

- **An image slideshow you can drop into a note.** Write a ` ```schreibstube-slideshow ` block with one Markdown image per line (`![caption](path.png)`), at least two, and the note shows them one at a time with a caption, prev/next buttons, arrow keys, swipe on mobile, and a fullscreen view (the expand button, dismissed with ✕, Escape, or a swipe). Blank lines and `//` comments inside the block are ignored. **Slideshow: insert an image slideshow** in the command palette drops an empty block at the cursor. Moved here from Vizardry, where it was the `type: carousel` canvas.

## 1.27.0 - 2026-09-14

Mobile checklist: not run for this release. Everything in it was checked by
the test suite and the build's own guards, not on a device. Three things in
this release are the ones a phone would show first: the file pane's rows with
the menu button gone, so a long press has to be the way to the menu; the
filter field's lighter fill and its hairline; and the redrawn icon in the
drawer's tab strip. Step 7 of the checklist covers all three.

### Added

- **A note's task count in the file pane.** With **Task counts** on under Settings → Schreibstube → Schreibstube Explorer, a note that holds tasks shows `1 / 7` after its name — open over total — at the row's right edge, in the tree, on the pinned strip and in the latest lists. A note without tasks shows nothing. Read from Obsidian's metadata, so a thousand rows cost no file reads. Off until switched on.

### Changed

- **The menu button on a row is gone.** Every row carried a three-dot button, shown on hover and always on a phone, that opened the same menu a right-click or a long press opens. It was one more thing lighting up on the pane for nothing the pointer could not already do, and its place at the right edge is where the task count now sits.
- **The file pane's filter field says it is a field.** A hairline now runs round it, so a bare tint on a tinted pane no longer has to carry the whole meaning of "type here". On a phone the tint steps back to half strength: at full strength it was a grey block on a pane that is itself grey.
- **The plugin's icon is drawn to the rules of the icons beside it.** It sits in a row of Lucide icons in the sidebar's tab strip, and was scaled to a folder's width with a heavier stroke, which made it a stranger among the three beside it and put it closer to the window's edge than they stand. It is now Lucide's own house outline, on Lucide's grid, stroke and margins, with the quill in the doorway.

### Fixed

- **The plugin now speaks the language Obsidian speaks, even when nobody chose one.** Obsidian records an explicit language choice and otherwise follows the system. The plugin read only the recorded choice, so on a Mac set to German where the Obsidian language was never touched, Obsidian's palette was German and every Schreibstube command was named in English: typing "Aufgaben" found nothing, and the file pane's headers read PINNED and LATEST. The plugin now falls back to the system language the way Obsidian does. An explicit choice under Settings → Schreibstube → Language still wins.

## 1.26.0 - 2026-09-14

Mobile checklist: not run for this release. Everything in it was checked by
the test suite and the build's own guards, not on a device. Four things in
this release are the ones a phone would tell you about first: a ticked task
folding its body away, the Reminders mark at the end of a sent task, the
hand-off to Shortcuts when a task is sent and when the note is checked, and
the file pane's section headers after a switch between light and dark. Step 7
of the checklist covers the pane; the rest are new and not on the list yet.

### Added

- **A blank note in a window of its own, in front of everything.** **Focus: new note in its own window** makes a new empty note where Obsidian's default location says, named Untitled, Untitled 1 and so on as Obsidian would name it, opens it in a new window that takes the focus whatever else is open, and puts the cursor in the editor. A pop-out has no sidebars, so the screen holds the note and nothing else; a phone has no windows, so there the note opens in a new tab and both drawers close. Three moves became one; the vault sees nothing it would not see from a note made by hand.
- **A note with checkboxes can carry a progress line.** **Tasks: insert the summary ribbon** puts a ```` ```schreibstube-tasks ```` block wherever the cursor is, and the block renders as one line — "20 open of 21" — counting every task in the note. It updates the moment a checkbox is toggled, in Live Preview and in Reading view, and it reads the editor's buffer rather than the saved file so an unsaved tick counts too.
- **A ticked task folds its body away.** A task can carry more than its first line — a paragraph typed with Shift+Enter, a note under it, sub-items — and while the task is open that text is the work. Tick it and the body folds, leaving the first line; untick it and the body returns. The fold is an ordinary editor fold, attached to the same edit as the tick so the two undo together, and the fold indicator opens a done task by hand for as long as its state stays the same. Tasks already done when a note opens start folded. Reading view has no folds, so there the body is hidden. Works in every note, with or without the ribbon.
- **A task can be sent to Apple's Erinnerungen.** On macOS and iOS, **Tasks: send to Erinnerungen** — also in the editor's context menu — hands the task under the cursor to a Shortcut you build once, which creates the reminder: the task's line as the title, tags and all, the text indented under it as the note. The command puts an `obsidian://schreibstube?task=…` link into the reminder's note and the same link onto the task's line, where Obsidian draws it as a small Reminders-style mark, so the note shows what was sent and the reminder opens the note at the task whatever the note is called by then. Off until switched on under Settings → Schreibstube → Erinnerungen. Reminders' own tags cannot be set from outside, so a `#tag` arrives as text.
- **A reminder completed on the phone ticks its task in the note.** A second Shortcut reports which reminders are done. **Tasks: check this note against Erinnerungen** asks about the open note's sent tasks, **Tasks: fetch done tasks from Erinnerungen** about the whole list; either way the answer comes back into the plugin through a callback and every open task it names is ticked, wherever it lives. For notes that stay current on their own, the same Shortcut can write its report into a file in the vault from an automation, and the plugin reads that file whenever it changes.
- **While the ribbon is there, every heading says how much is left beneath it.** A muted "3 of 3 open" after the heading, in the theme's body font and small, counting only the tasks directly under it up to the next heading of any level: a sub-heading's tasks are the sub-heading's. The badge is painted as an attribute on the heading's line rather than as a widget, which is what keeps it visible when the heading is folded. Only `[ ]` counts as open; every other marker counts as done, and a task inside a code fence is not a task.

### Fixed

- **A section header in the file pane no longer keeps the light it was measured in.** The header paints the colour found behind the pane so rows slide under it cleanly, and that colour was read once, when the pane opened, and again only when Obsidian announced a CSS change. Switching between light and dark does not always announce itself, so a pane opened in the light kept pale headers, with a pale line under each, on a dark ground. The pane now watches the body's theme class and reads the colour again a frame after any change, and when a theme paints its sidebar as a translucent tint the layers are composited into the colour the eye sees rather than the tint painted solid.

### Changed

- **A diagram with no heading over it can be captioned by the drawing itself.** A canvas usually has a title, and a fence with no heading above it had nothing under the picture. The note still wins: a heading is what the person writing chose to call it, in the words of the document; the drawing's own name is better than nothing and worse than that. Neither, and the picture stands unlabelled rather than carrying a caption nobody wrote.
- **A canvas from a pop-out window is no longer refused.** Obsidian can put a note in a window of its own, and an element from there fails `instanceof` against the main window while being a perfectly good element. The check now asks what it can do rather than which document made it, matching the plugin on the other side of the contract.

## 1.25.0 - 2026-09-13

Mobile checklist: steps 1 to 7 confirmed on a phone for 1.24.0 and untouched
since. Steps 8 and 9 — printing itself and a diagram from another plugin — have
still not been run on a device, and this release changes printing, so they are
the two to run before relying on it.

### Added

- **A template is found wherever you keep it.** Only the configured folder was searched, so a template kept beside the notes that use it was invisible and printing said there were none. What makes a folder a template is the flag in its descriptor, which somebody set on purpose; the setting now says where a new one is suggested, not where one is allowed to be.
- **A template can be added from inside the app.** Until now the only way to get one was to copy a folder out of the repository, which is a drag on a laptop and not possible at all on a phone — the platform the whole feature was built for. **Drucken: Vorlage anlegen** asks which of the two examples you want and which folder to put it in, writes it, and opens its descriptor so the instructions are the first thing you read. Any folder in the vault is offered, not only the templates folder, because keeping a template beside the notes that use it is not wrong.

### Changed

- **Printing is off until you switch it on, and switching it on is what downloads the typesetter.** It is 28 MB, and nobody should spend that on a feature they have not asked for, least of all over mobile data. The settings now show whether the typesetter is on this device, with a button to fetch it in advance so a first print is not also a download, or to remove it again and take the space back. Running the print command while printing is off explains this and offers to turn it on, rather than the command quietly not being there.
- **Printing says plainly when a device cannot run it.** It needs WebAssembly, a worker and a digest, which every platform Obsidian supports has. Asked as three questions rather than as "which device is this", because a browser engine moves and a platform test goes stale.

### Documentation

- **The README explains printing properly, including how to write a template.** What a template is, the layout function and what it is given, the four helpers a template may override, where each word on the page comes from, what carries over from the note and what does not, and what happens to a diagram. It had a summary; a feature this size needs the walkthrough.

## 1.24.0 - 2026-09-13

Mobile checklist: steps 1 to 7 confirmed on a phone. Steps 8 and 9 — printing
itself — were not, and they are the two that matter for this release: the first
fetch of the 28 MB typesetter, and a diagram drawn by another plugin coming out
light and complete. So the rest of the plugin is checked on a device and
printing is not.

### Added

- **A note can be printed as a PDF, through a template you keep in the vault.** Not Obsidian's print, which gives you whatever the screen had: a template is a folder with a layout, its fonts and a descriptor, and the page comes out set rather than screenshotted. It works the same on a phone as on a laptop and needs nothing running anywhere — Typst is compiled to WebAssembly and typesets on the device, so a letter written on a train becomes a PDF on that train. The typesetter is 28 MB and is fetched once per device from this plugin's own release, checked against a hash committed in the source, and kept beside the plugin; everything after that is offline.

  What goes on the page that is not prose — a sender, a recipient, a subject, a date — is frontmatter. The template says what is always the same and the note says what is not, so an address is typed once and a recipient once. A note that names its template prints without being asked anything; one that does not is asked which.

  Diagrams are the one thing a typesetter cannot do: Mermaid and the canvas plugins draw into a document, not onto a page. Each is drawn off-screen in a light theme and captured as a picture — paper is white whatever the vault is set to — and one that cannot be drawn prints as its own source with a warning, because a diagram that silently vanished is a page that lies about what the note says. A fence that drew several and captured only some keeps what it got and says how many are missing, for the same reason. A plugin that offers its own export is asked to do the drawing rather than guessed at from outside, and asked for every canvas in the fence rather than the first — a carousel shows one panel at a time and a page has no carousel, so all of them print. It is also told the drawing is for paper, which asks it not to go to the network for anything: a print stays offline however it is made.

  Two templates to copy are in `examples/print/`: a German business letter and a CV. Neither ships a typeface, since fonts are licensed; put your own in the template's `fonts/` folder. `PRINTING.md` is the whole contract.

## 1.23.0 - 2026-09-13

Mobile checklist: not run for this release. The file pane's view was split
into modules with every function moved verbatim, which is a claim about the
code; ten minutes on a phone before relying on it is still worth having.

### Changed

- **One Node everywhere.** The bridge's image, CI, the release workflow and both `engines` fields say Node 24, the current long-term-support line; `.nvmrc` at the root says it once for everyone's machine. The bridge had claimed 20, run 22 and been tested on both.
- **The bridge's image is a tenth of its size.** Mermaid is one prebuilt file the bridge copies into a published site and never runs, and the package brought 205 MB of parser dependencies for it. The image now keeps the one file and drops the tree; CI checks that both halves of that happened. `imapflow` is on 2.x, whose only breaking change is the Node floor the image already had.
- **The file pane's view is four modules and a decision.** Its 2,100 lines held the drag gesture, the long-press menu, where a drag may land, how a section header is drawn, what the pane remembers, and which icon a file gets, each entangled with the rest. Those are their own modules now, the icon decision is a service with tests, and the view draws. Nothing a person can see or do changed.
- **`main.js` is a fifth of its size.** The production bundle carried its own source map inline — 1.6 MB parsed by Obsidian on every start, on every phone, so that a stack trace would name a TypeScript line. The map now travels with the GitHub release instead, where it is used to read a reported trace, and the file every vault loads is 277 KB. The build refuses to ship anything over 400 KB.
- **The plugin's one-line description says what it is.** It still called itself a heading overlay.

### Security

- **Releases carry a provenance attestation, and actions are pinned by commit.** A vault owner can check that the `main.js` on a release was built by this repository's workflow from the tagged commit, and a tag moved on an action's repository no longer changes what CI runs. Dependabot keeps the pins current.
- **The bridge can tell callers apart behind a proxy.** Hosted behind a platform's TLS proxy, every request arrived from the proxy's own address, and the throttle that slows repeated bad tokens keyed on exactly that: five wrong guesses from a stranger locked the plugin's owner out for a minute. With `TRUST_PROXY=true` the bridge reads the address the proxy appended, which a client cannot forge. Off by default, since without a proxy the header is the client's to choose.
- **Both dependency trees audit clean.** Vitest 5 and esbuild 0.28 in the plugin's tooling, a patched `lodash-es` under Mermaid in the bridge; CI audits the bridge's runtime tree on every change and Dependabot keeps both moving. The bridge now requires Node 22.12, which is what its image has always run.

### Fixed

- **The bridge README named a variable that has not existed since 2.0.** `BRIDGE_TOKEN` is `MAIL_TOKEN` and `PUBLISH_TOKEN`, and the SSH key and password are secrets too.

## 1.22.0 - 2026-09-13

### Changed

- **The pinned block's chevron moved to the end of its band, and only appears when it has something to show.** It sat on the left in the slot every icon in the pane lines up on, which is where a chevron that opens and closes a list belongs — and this one does not do that. Three pinned rows are on screen whatever it says; what it controls is whether the rest of the shortlist comes out past them. So it sits at the far end now, where the tree's own control is, and it points the way the list will move: down to bring the rest out, up to put them away again. With three pins or fewer there is nothing behind it and it is not drawn at all. The band itself still opens and closes the block wherever it is pressed, because a finger should not have to find a chevron, and the count on the pin icon still says how many there are in total while the block is closed.

### Fixed

- **The filter field says it has focus on the inside.** It sits at the very top of a pane that clips what leaves it, and the ring a focused input draws around itself lost its upper edge to that clip — half a rectangle, which reads as something rendering wrongly rather than as focus. The line is drawn within the field now: the same box, nothing to crop, and a field that stays where it was instead of growing a border when a cursor lands in it.
- **The mark on "Zuletzt" is a dot, and the headline takes the press.** A character in a badge was answering a question nobody asked of a mark that size; a dot in the interface's own accent says the one thing it has to say, and the list under the header says which notes. Taking it down no longer means finding it: the whole headline is the target, the chevron excepted, which goes on opening and closing the section. The dot can still be tabbed to and pressed, for anyone not using a finger.
- **A note whose source never moved is no longer reported as updated.** The plugin started keeping a hash of each source in 1.20.0, to tell a document that changed from a check that merely ran. Every note bound before that has a record with no hash in it — and no hash was being read as "this source has never been seen", which is the case that counts as a change. So the first check after updating stamped every mirrored note in the vault with today's date, put them all at the top of "Zuletzt" under "Extern aktualisiert", and raised the mark on the section saying something had come in when nothing had. A missing hash is a fact about the bookkeeping, not about the document: it is adopted quietly now, and the check after it has a baseline to compare against. A source genuinely fetched for the first time still counts, as it did. Notes already stamped keep the date they were given — nothing can now recover what it should have been — but they will not be stamped again, and the mark comes down for good the next time it is tapped.
- **Every section header draws the same line.** "Dateien und Ordner" had a firmer one, meant to mark it as the break between the curated lists and the vault itself. Four lines down one pane at two weights is not a hierarchy — it is one line looking like a mistake, and the eye reads the difference well before it works out what it was for. The darker label and the space above it say the same thing quietly enough.
- **A long press on a section header selects nothing and highlights nothing.** A header stopped being a button in this release, and a div is prose as far as a phone is concerned: a long press on one raises the magnifier, the selection handles and the "Copy" callout, on a band whose press belongs to the section it opens. It is a control again in the way that matters — no selection, no callout, and none of the grey rectangle a mobile browser paints over whatever was last tapped. The same for the control at the end of it and the mark on "Zuletzt".
- **A section header stopped claiming to be a button, so the things standing on it can be read.** A button's children are not read out — that is what the role means — and a header calling itself one took the chevron beside it and the mark on its icon down with it, which is the same silence one level up. The chevron carries the role now, which is the thing on the band that says what the band does; a pointer still has the whole band, as it always had.
- **A pinned block under a filter is no longer a control that does nothing visible.** Its chevron is not drawn while a filter is set — the filter opens the block for as long as it lasts — but the band went on answering a press, storing a collapse that only took effect once the filter was cleared, at which point the shortlist silently shrank to three. The band is a control exactly when its chevron is there to be seen.
- **Dragging a file onto "Dateien und Ordner" shows the drop target again.** Stating the header's background for every state it can be in outspecified the fill that says a dragged row would land there, and a pointer dragged across the band holds it in `:hover` the whole way. Only the outline was left. The drop target is named the way the rest of the pane's headers are, and wins again.
- **The control at the end of a header can be read by a screen reader again.** Drawing an icon marks what it is drawn on as decoration, and the icon was drawn straight onto the labelled, focusable control — so the one thing on that band with a name announced nothing at all. The icon sits in a child of the control now, decoration inside a control rather than instead of it.
- **A section that hides nothing is a label, not a button.** "Zuletzt" and "Dateien und Ordner" always have something behind them; a pinned block of three or fewer does not, and it was still offering a keyboard a stop to press with nothing to press. It no longer claims to be a control it is not.
- **A section header no longer keeps the grey it lit up with.** The headers were buttons, and a button wears whatever a theme thinks a button looks like: a fill under the pointer, and on a phone a fill that stays, because a finger that taps leaves the hover state behind it and nothing takes it away. "Dateien und Ordner" sat there afterwards as a grey band across the pane. A header is drawn by the pane now rather than being a button dressed down, and no state it can be in paints anything but the colour behind the pane — which it paints only because it is sticky and rows slide under it.
- **The control that opens and closes the tree shows its icon, and stands on nothing.** It had a hover fill of its own, which on a phone was the same one-way state: a grey chip at the end of the header with a faint glyph inside it that could not be read against it. The fill is gone in every state, the icon carries the tone a row's own chevron has, and if the bundled icon set were ever without the glyph, Obsidian's own is drawn instead — an empty box and a broken control look the same from the outside.

## 1.21.0 - 2026-09-13

### Added

- **A file can be named from what is inside it without leaving the pane.** The two AI renames were commands, which means they acted on whatever was open — and the file you want named is usually a row you are looking at in the tree, not the note in front of you. The context menu now carries one entry that follows the file: "Aus dem Text benennen …" on a note, "Aus dem Bild benennen …" on an image, and nothing at all on a file neither path can read, since an entry that answers a tap with a refusal is worse than one that was never there. From the menu the proposal is not applied outright: it opens the pane's own rename dialog with the suggested name in the field, to be read, corrected or cancelled. The commands stay as they are, hotkeys included.
- **A note can say how often its own source is worth asking about.** `schreibstubeSyncEvery` in a note's frontmatter replaces the vault-wide minimum interval for that one note: a press release and a contract are not worth the same traffic, and until now the poll had one schedule for every source in the vault. It is written in words, in German or English — `Alle 2 Tage`, `Every 2 days`, `jede Woche`, `weekly`, `täglich`, `every 6 hours` — and words mean *at most that often*, counted from the note's last check rather than from the clock: a phone that was asleep at the hour catches up at the next poll instead of waiting out another round, and two days stays two days across the end of a month, which a cron step on the day field does not. The review panel says the interval back as cron (`0 0 */2 * *`), so a phrase can be checked against what was understood. A five-field cron expression is taken as itself, for the schedules words cannot reach — `0 9 * * 1-5` — and such a note is due once a minute it named has gone by unchecked. A value that cannot be read is reported rather than guessed at, and that note keeps the vault-wide interval until it is fixed.
- **"Zuletzt" says when a source changed while you were not looking.** A poll runs in the background and, until now, said so once in a notice that is gone by the time you come back to the vault. The section's clock icon now wears a mark — where a closed folder wears its count, and a mark rather than a figure, because how many sources moved is not what a corner of an icon is for; the list underneath says exactly which. It comes down when you tap it, and at no other time: a pane left open on a desk all day must not clear its own news. The tap opens the section with it, so one press both answers the mark and shows what it was about. Which changes count as seen is remembered per device, since having looked is a fact about a person at a screen: a change noticed on the laptop is still news on the phone.
- **One control opens or closes the whole tree, on the tree's own header.** "Files and folders" carries it at the far end of its band, where the row menus line up. It is one button and not two: while any folder is open it offers to close them all, and only a tree that is shut all the way offers to open — so pressing it twice puts the tree back where it was. Opening everything opens the section too, since folders opened inside a closed section are a button that visibly does nothing, and while a filter is set the control is not drawn at all, because the filter already opens every folder holding a match. The pane's title bar keeps its own collapse-all; this one sits on the list it acts on, and opens as well as closes.

### Changed

- **Every command says which part of the plugin it belongs to.** Two dozen entries had grown into one flat alphabetical list where "Notiz korrigieren", "Veröffentlichen" and "Postfach durchsuchen" sat side by side with nothing to say they came from different halves of the plugin. Each is now prefixed with its area — `Fokus:`, `KI:`, `Explorer:`, `Korrektur:`, `Sync:`, `Mail:`, `Veröffentlichen:`, `Links:` — so typing the area into the palette narrows the list to three. Hotkeys are unaffected: they are bound to a command's id, and no id changed.
- **A command that cannot do anything is not offered.** The palette listed everything always: renaming an image with no picture open, checking the source of a note bound to nothing, summarizing with nothing selected, closing the folders of a pane that is not open. Seven commands now appear only where they apply, which is roughly half the list gone on an ordinary note. Only what can be seen on screen hides anything — a command that needs a setting filled in stays listed and says what it needs when it is run, because a command missing for a reason three tabs away reads as a plugin that broke rather than as a plugin being tidy.
- **Each settings section lists the commands its feature brings.** The palette is alphabetical and knows nothing about which entries belong together; the settings tab already groups the plugin by what it does. Switching something on and finding out what to type is now one page rather than two.
- **"Aus der Quelle aktualisiert" is now "Extern aktualisiert"** — "Updated externally" in English. Shorter, and it says the thing that matters about those notes: the change came from outside the vault.

## 1.20.0 - 2026-09-13

### Security

- **A fetched reply cannot write Markdown of its own into your note.** Everything an email brings is written by whoever sent it, and the body was quoted so that a line beginning with `#` could not become a heading. Quoting does not stop an embed: `![[…]]` renders inside a quote as happily as anywhere else, and it renders whatever it names — a private note, a scan, a contract. Merge such a reply and publish that note, which are two things this plugin is for, and a stranger has chosen a file from your vault to put on your website. The sequences that make a link or an embed are now escaped wherever mail text is written, subject, sender and body alike, so what the sender wrote is shown rather than obeyed. A subject is also kept to one line: one with newlines in it used to carry the rest of the note's structure away with it.

### Changed

- **A source fetched for the first time counts as a change.** Not stamping one was a reading of "after the first change" that left a mirrored note with no `updatedAt` at all until its source happened to move, which for a document that is finished may be never. A document arriving is the version the note starts from, and that is worth a date.

### Fixed

- **A deleted file leaves the list at once.** It went when it was deleted; the row did not. The pane draws what the vault says it holds, and the vault says a file is gone when its own watcher has noticed — which on a phone, behind a sync client, is seconds after the file went, and seconds of a row sitting there is a delete that looks as though it failed. The row is now taken away the moment the trash call returns, and the vault's event, when it arrives, only confirms it. If no event ever arrives the row comes back within ten seconds rather than a file being hidden by a plugin that was only guessing, and a path written again is visible again immediately, whatever was trashed there before.
- **Binding a note to a source no longer fails on the spot.** The check that runs the moment a URL is confirmed asked Obsidian's metadata cache what source the note names — and that cache is updated after a write, not during one, so it answered that the note names none. The check reported the source as unfetchable, seconds after the binding it had just written, and the note was only ever fetched by asking again later. The binding is now read from the note itself when the cache has nothing to say, which is exactly the moment this happens.
- **A note checked from the review panel gets its properties and its place in "Zuletzt".** There are two ways a source is fetched — a poll across the vault, and a check on the note in front of you — and only the first wrote the note's `title` and `updatedAt` or recorded what the source's text was. Checking from the panel, which is what a person does with a note they have just bound, wrote none of it: no properties, and nothing to put the note in the pane's list of what a source has changed. Both ways now leave the same record behind, written in one place instead of two.
- **The context menu stays open again, so a file can be deleted.** 1.19.0 let a finger drag a row, and the press that arms that drag is the same press that opens the menu. What it inherited was the mouse's idea of when a press becomes a drag: four pixels. A finger resting on glass moves further than that, and rolls further still as it lifts — so the menu opened and was taken away again by the drag starting, before anything on it could be tapped. Deleting, renaming, moving and every other action behind that menu became unreachable on a phone. A finger now has to travel sixteen pixels, more than half a row, before the drag takes over: a hand on its way somewhere rather than a hand staying put. A mouse is unchanged at four.
- **A redraw held back by a drag cannot be held for ever.** Redraws wait for a drag to finish so the row being carried is not thrown away mid-gesture. If the flag that says a drag is in progress were ever left standing, every later redraw waited on it and the pane stopped answering. It is now held for at most five seconds — longer than any gesture, shorter than anything worth calling a freeze.
- **A deleted note leaves "Zuletzt" and the folder counts with it.** The tree stopped drawing it at once and the lists two sections above did not, which is the same lag in a second place. Every list the pane draws now agrees about a file that has just gone, the badge on a closed folder included.
- **A fetched reply lands in the right place in a note that contains code.** The section a reply is appended to ended at the next `##`, including one inside a fenced code block — so the reply was written into the middle of somebody's code sample. Fences are now followed, by the same rule the heading stack uses, which is now one rule in one place rather than two.
- **An AI rename works on a GIF.** The canvas was asked to encode one and cannot: it quietly writes PNG for any type it does not know, so the picture went to the model declared as a GIF, and the request was refused for a mismatch that had nothing to do with the picture. What comes back is now declared as what it is — re-encoded as PNG, and called PNG.
- **The review cards speak the set language.** The two lines a sync card carries — that a note was edited locally, and that this is its first comparison with a source — were German in the code, the last of them to be.

## 1.19.0 - 2026-09-13

### Added

- **A row in the tree can be dragged with a finger.** Dragging to move was mouse-only, because the tree's long press already belonged to the context menu — which meant that on the device the pane was built for, the one gesture everybody tries did nothing at all. The same press now serves both: it arms the drag and opens the menu at half a second, so holding still and letting go gives you the menu, holding and then moving gives you the drag, and the menu steps aside the moment the row starts moving. The list scrolls while a drag rests near its top or bottom edge, so a folder off screen is still reachable — on a mouse as well, where it was just as unreachable. **Move to…** stays on the menu for a target nowhere near the row.
- **A mirrored note keeps its own `title` and `updatedAt` in its frontmatter.** The two things a synced document has — what it is called and when it last changed — now sit in the note's own properties, where Obsidian's search, a Base and anything else can read them, and where they stay if the plugin ever goes. The title is taken from the document's first level-one heading, read through the same index the heading stack uses, so a `#` inside a code fence is not mistaken for one and the markup around a real one is stripped. It is written once and never again: a title already in the file belongs to whoever put it there, and a check on a timer must not undo somebody renaming their own note. `updatedAt` is the opposite — it follows the source rather than an opinion, so it is stamped whenever the document at the other end has actually changed, and not on a check that found it unchanged, nor on the first fetch, since arriving is not changing. Whether the source moved is decided against a hash of what the last check received, because once changes are waiting the fetch is unconditional and the validator would call every poll a change. This is the first time a check writes to a note at all; it writes properties only, never the body, and the frontmatter is not part of the diff, so it cannot turn into a change the next check reports.
- **"Zuletzt" leads with what a source changed.** A third list sits above the other two: the notes whose source moved most recently, newest first, as many rows as the other lists show. It is the most specific thing that can be said about why a note is recent, so it says it first and claims those notes outright — a note in it is not repeated under "Erstellt" or "Geändert", the way "Erstellt" already suppresses "Geändert". What counts is the source having changed, not the note having been checked and not the changes having been accepted, so a note appears here the moment a check finds its source different. Each row carries the same sync mark the tree does, which is how the list doubles as what still needs looking at: how many changes are waiting, or none because they are already in the note. The list fills as sources change; nothing mirrored before this version appears in it until its source next moves.
- **A closed folder says how much it is holding.** A folder that is shut is a name and an arrow: whether it holds two notes or two hundred was only ever learned by opening it. Its icon now carries a small figure counting every file underneath it, subfolders included — the folders themselves are not counted, since a folder is not a thing the vault holds but where it holds things. It is drawn only while the folder is closed, because once it is open the answer is on screen; an empty folder carries nothing, a nought being something a folder opening on nothing already says; and past ninety-nine it says `99+` rather than shrinking the digits until they cannot be read on a phone. The counting walks the vault once per draw however many folders ask, because a folder's count is its children's counts.

### Changed

- **Closing the pinned block keeps its first three rows.** Closing it used to take the whole thing away, which made the chevron an all-or-nothing switch on the one section that is a shortlist — and a shortlist with nothing showing is not one. The three rows that sit on the sticky strip stay whatever the chevron says, because they are on screen anyway, and what the chevron now holds is the rest: the rows that continue into the scrolling list below. While closed, the section's own icon carries the number of pins there are — the same badge a closed folder carries, in the same place, because it answers the same question: how much of this is not on screen. The three on the strip are not the block, and the total says how much is behind the chevron without anyone doing arithmetic. With three pins or fewer there is no chevron and no number at all. A filter opens the block for as long as it is set, so a row that matches what was typed is never the row being held back. **The block now opens closed**, which on this device is three pinned rows and then the vault — applied once, after which the chevron is yours; a pane you had already arranged keeps the arrangement.
- **An open pinned block keeps every row it can on the strip.** Three rows were sticky and everything past them scrolled away with the vault, which made the block two different things depending on how far down it went. Opened, the strip now holds as many pinned rows as fit — up to half the pane, so there is always as much vault as shortlist — and only what will not fit continues in the scrolling list below, as before. The share is measured against the pane rather than fixed as a count, and measured again when the workspace resizes, so a phone turned on its side or a sidebar dragged wider answers for itself.

## 1.18.0 - 2026-09-13

### Added

- **A pinned note is drawn by the `title` in its frontmatter.** A filename is a handle — short, unique, often a slug — and renaming a file to read well moves it and rewrites every link into it. The pinned block is a shortlist built by hand, where a row is there to be recognised rather than located, so it now draws the note's own `title` when the note names one and the filename when it does not. Nothing is written: the file keeps its name, the tree below keeps showing it, and the row's tooltip still carries the full path. The filter matches both, so typing what is on screen cannot hide the row showing it. A title that wrapped across lines in the frontmatter is folded onto one; a `title` that YAML turned into a list, a date or a boolean is not a title and the filename is drawn instead.

### Changed

- **A pin and the top of a folder are now two separate marks.** One flag meant both: marking a file as the one that matters inside its folder also put a row in the **Pinned** block above the tree, whether or not it belonged there — and a vault where a dozen folders each have a first file ended up with a pinned block naming all twelve. **Keep at top of folder** is now its own entry on the context menu and is the mark the tree draws, because it is the one that explains why a row sits where it does. **Add to Pinned** stays what it always was: wherever I am, I want this row. A file can carry both, either, or neither, and removing one leaves the other alone. Everything pinned before this version keeps both, which is what a pin did when it was set, so nothing moves on upgrade.

### Fixed

- **A bound note keeps its sync actions while document sync is switched off.** The menu decided what to offer from the sync mark, and that mark is deliberately hidden while sync is off — so a note that had just been bound was offered "Bind source" again and nothing else: no way to check it by hand, no way to unbind it. Which is exactly the state anyone is in the first time they bind a note, since document sync is off by default. The menu now goes by the binding in the note's own frontmatter. The mark stays hidden while sync is off, because a mark for something that is not running would say nothing true.
- **A check that never ran says so, instead of blaming the note.** With document sync off, checking a source returned an empty result, and an empty result reads as "this note is bound to no source" — the one thing that was certainly not true, said immediately after binding it. The summary now carries why nothing was checked, and the notice names the setting to turn on. The same answer is given for a folder check and for "Check all sources".
- **The notice for waiting changes says where to apply them.** It reported that notes have updates from their source and left it there, although a check never writes to a note: changes wait in the review panel until they are accepted. It now says so.
- **"Never show these" now excludes a folder, not only a file named outright.** It compared whole paths, so naming a folder — which is what anyone types into a field asking which paths to never show — excluded nothing at all, and said nothing about it. The one setting whose failure leaves a private note on screen was the one that failed silently. A folder now stands for everything under it, a separator is required so `Familie` cannot take `Familienrecht` with it, case is ignored as it is by the filesystems this runs on, and a stray leading or trailing slash is forgiven.
- **Filtering no longer rebuilds the whole vault on every keystroke.** Three things compounded: a filter counts every folder as open, so the draw walked the entire tree rather than the part you had opened; each folder then asked whether anything under it matched, and that question walked the folder's whole subtree, so a subtree was walked again for every folder above it; and the answer was redrawn per character, with every row of it rebuilt from nothing — thirteen event listeners apiece. The matches are now worked out in one pass over the vault, once per draw; the draw waits for a pause in the typing rather than following each letter; and a filter that matches most of a vault stops at two hundred rows and says how many more it is holding back, which is a narrower filter's job to reveal.
- **One image filename no longer stops the whole publish.** Every Markdown image target was run through `decodeURI`, which refuses a percent that escapes nothing — and `100%-Finanzierung.png` is a file somebody has. The refusal was thrown out of the plan being built for the entire publish, so one such name meant nothing was published at all, with no mention of which file was at fault. A target that cannot be decoded is now taken as written, and a valid escape is still resolved.
- **The heading stack no longer reads code comments as headings.** Every line starting with a `#` was indexed, fenced blocks included, so a shell block's `# Abhängigkeiten installieren` became a level-one heading and the stack above the note claimed it as the section being read — for the rest of the note. Fences are now followed: backticks or tildes, closing only on the same character and at least as many of them, and an unclosed fence stays open to the end rather than guessing where it stopped.
- **Sentence focus holds the sentence you are writing.** The caret at the end of a line — where it is while a line is being written — matched no sentence at all, so focus quietly widened to the whole line and snapped back when the caret moved left. It now belongs to the sentence it is finishing, as does the caret resting on a full stop, and the gap between two sentences belongs to the one about to be written. Every column of a line now belongs to exactly one sentence.
- **A full stop that ends no sentence no longer splits one.** "Das gilt z. B. für Objekte" was three sentences, and focus fell on the last fragment of it. A stop followed by a lowercase word continues the sentence, and so does one after a single letter, a bare number — every ordinal date — or a short list of German abbreviations.
- **An AI rename no longer produces `Bericht.md.md`.** "Filename only" is in the prompt and a model answers "Quartalsbericht.md" regardless, on top of which the plugin added the extension itself — and for an image, a guessed `.jpeg` became `foto.jpeg.png`. An extension of the same kind as the one the file is getting is now dropped, while an ending that is part of the name, such as `Version-1.2`, is left alone. Cutting an over-long name to length also counts characters rather than the units a string is stored in, so it can no longer leave half an emoji behind — which a filesystem refuses for reasons it does not explain, and which arrived as "a file with that name may already exist".
- **The review panel speaks the language the rest of the plugin does.** Nineteen of its lines were written straight into the code in German: the buttons that start a correction, check the glossary and fetch a source, and every status line the panel shows while doing it — what was applied, what could no longer be placed, whether the note still matches its source. Everything around them was translated, so an English install asked a person to accept changes to their own writing using buttons they could not read. The strings now sit in the same place as the rest, in both languages.
- **The schedule and the source refusals speak the set language too.** The cron field names, both validation messages and the four schedule examples in the sync settings were German in the code, as was every reason a source URL can be refused — the lines that tell you why a binding was not accepted. They now sit with the rest of the translations. One thing fell out of it: the month field was recognised by comparing its display name against "Monat", so translating that name would have turned `jan` into month zero; it goes by a key now.

## 1.17.0 - 2026-09-13

### Added

- **"Move to…" on the context menu.** Dragging a row onto a folder needs a mouse, and on a phone the long press belongs to the menu, so until now nothing in the vault could be moved from this pane at all on the device the pane was built for. The entry offers the folders the item may actually go into — the vault root first, then the rest in order — and leaves out the folder it already sits in, its own subtree, and anything already holding a file of that name, so a choice is never answered with a refusal. The move goes through Obsidian's own rename, so links follow it.

### Fixed

- **A folder takes a drop anywhere in its block, not only on the row naming it.** Aiming at a file inside a folder is how a person says "in there", and until now it was the one aim that did nothing at all: a file is not a destination, so the drop was discarded without a word. A file row now answers with the folder holding it, and a file at the vault root with the root. The mark stays on the folder that will actually receive the item — its own row, or the "Files and folders" header when that folder is the root — so what lights up is still the destination rather than whatever the pointer happens to be over. Only the tree counts: the pinned, bookmark and recent lists above it are not places in the vault.
- **A drag no longer dies when the pane redraws under it.** The pane redraws on any vault event, and a vault raises them throughout a drag — the note you are editing saving itself is enough. The redraw threw away the row the pointer was holding, the capture went with it, and the drop never arrived: the file simply stayed where it was, with nothing to say why. A redraw now waits for the button to come up. A release anywhere ends the drag, so a row that does go missing cannot leave the pane holding redraws back for ever.
- **A row no longer opens itself at the end of a drag.** The click that follows the release landed on the row the drag had just moved, so a file opened on arrival and a folder closed itself. The pinned strip had guarded against this since the drag was pinned-only; the tree never did.
- **A name can no longer be selected out of a row mid-drag.** Dragging across the list selected the text in it, which looks like a mistake and is one: a selection dragged across a page is a drag the browser thinks it owns, and it cancels the pointer that the move was riding on.
- **The context menu a long press opens can now be used.** The menu appeared while the finger was still down, and the lift that ended the press raised a click on the row underneath it — so the browser opened the file, Obsidian closed the menu over it as a press outside, and on a phone opening a file closes the sidebar as well. The menu was gone before an item could be tapped, which made every action behind it, deleting above all, look as if it did nothing. The row that owns the gesture now swallows what its own lift raises: the press it answered ends there instead of reaching the file.
- **A long press survives a finger that is not perfectly still.** Any movement at all cancelled it, down to a single pixel of tremor, so the menu often never appeared and the press read as a tap. A press now tolerates ten pixels, past which the list is being scrolled and the press is not a long one.
- **A delete that fails says so.** It was written to the console and nowhere else, so a refused delete was indistinguishable from a pane that had missed the change: the dialogue closed, the row stayed, and nothing explained why. Moving to the system trash is the case that can fail on a phone, where there is no system trash to move to.

## 1.16.0 - 2026-09-12

### Added

- **Opening the pane shows the file you are editing.** A note is usually reached some other way — the quick switcher, a link, a search hit — and the pane would open on whatever folders happened to be left open, with no sign of the note in front of you. It now opens the folders above that file and scrolls to it, both when the pane is first opened and when an already open one is brought forward. What a reveal opens is held apart from what you opened by hand and never written to storage, so being shown where a file lives does not quietly rearrange the pane for every session to come. Clicking such a folder closes it, as it would any other.
- **Collapse all, on the pane's own header.** The same button Obsidian's explorer carries, in the same place and with the same icon. It could not simply follow Obsidian's: that one is a header button and nothing else, raising no event and registering no command, so there is nothing for a plugin to hear. This one is also a command, so unlike Obsidian's it can take a hotkey. It closes what you opened by hand and what a reveal opened for you, and leaves the sections alone, since a section is not a folder.
- **The filter field can be emptied with one click.** A small cross appears inside the field once there is something in it, and clearing puts the cursor back in the field, since the reason to clear it is usually to type something else. It is not there while the field is empty, because there would be nothing for it to do.

### Fixed

- **Focus mode dims callouts, tables and embeds.** It dimmed by marking lines, and a rendered block is not a line: Obsidian replaces the source with a widget, so the mark had nothing to attach to and the block stayed at full strength while the prose around it faded — which is the opposite of what focus mode is for, since the brightest thing on screen was the thing not being written. Every rendered block is dimmed directly now, in both modes, except the one holding the cursor. A callout or a code preview un-renders when entered, but a table stays a widget while being edited, carrying its own editor inside, and dimming it would dim the cell being typed into with no way back.
- **A long press no longer opens the context menu twice.** A press on a touch screen asks for the menu twice over: once when the pane's own timer elapses at half a second, and again when the browser passes its own threshold and raises a context menu of its own. A short press only ever reached the first, which is why this showed up on a long one. Both mean the same press, so the row that owns the gesture turns the second away, whichever of the two arrives first. Nothing else is affected: a second right click on the same row opens again at once, because a right click is never the echo of anything.

## 1.15.1 - 2026-09-12

### Fixed

- **A section header no longer sits on a grey block.** Holding a header at the top of the list means it has to paint something, or rows show through where it sits, and 1.15.0 named a colour for that: Obsidian's sidebar tone in a sidebar, its main tone elsewhere. Which one is right depends on the theme as much as the placement, and a theme that paints its sidebar anything else left every header on a visible rectangle. The pane reads the colour actually behind it instead, off the first ancestor that paints at all, and re-reads it when the theme changes. The header can then only be the colour it is sitting on.

## 1.15.0 - 2026-09-12

### Changed

- **The pane is called Schreibstube Explorer everywhere, in both languages.** 1.13.0 renamed the tab and left the rest: the command, the ribbon's tooltip and the settings section still said "file pane", or "Dateibereich" in German, so the thing had two names depending on where you met it.
- **A section header holds the top of the list while you are inside that section.** Holding the pinned block permanently at the top had a cost that only showed once you scrolled: whatever came next sat directly under it with nothing to say which section it belonged to, so bookmarks and folders read as pinned. Each header below the strip now stays at the top of the list until the next one pushes it out, so the list always says where you are. The pinned block is unaffected and stays where it was.
- **A row fades into the background as it slides under a held header**, rather than meeting a rule. The fall is the pane's own ground, so the row dissolves into the page the way the bottom of Obsidian's own sidebar does. It is drawn only while something is actually scrolled underneath, so a header sitting in its natural place in the list casts nothing.
- **The pane states its own background.** A header that holds position has to paint something or rows show through it. The pane now names its ground, following the same sidebar-and-main-area split Obsidian uses for every other view, and the header borrows it — so at rest the header looks like nothing at all.

## 1.14.0 - 2026-09-12

### Added

- **A file or folder can be dragged onto a folder to move it.** Dropping on the "Files and folders" header moves the item to the vault root, which is the only way to drag something out of every folder it sits in. Whether a move is allowed is decided away from the pointer: a folder cannot be dropped into itself or into its own subtree, a name already taken is refused rather than overwritten, and a refusal says which it was. The move goes through Obsidian's own rename, so links follow. Mouse only — the tree's long press opens the context menu, and on a phone that is the only way to reach a row's actions, so it is not a gesture to take.

### Changed

- **The pinned strip stops looking like a panel.** It painted a background of its own and carried a permanent shadow, which made the top of the pane read as a separate box sitting on it. It paints nothing now: the list scrolls inside its own box below, so nothing ever passes under the strip and it needed no background in the first place. The rule under it appears only once something has actually scrolled past, which is the moment the strip starts holding rows back rather than simply being first, and is drawn as a shadow so its arrival costs no layout.

### Fixed

- **A press that ended outside its row left that row armed.** The pointer was captured only once a drag had begun, so a release delivered elsewhere never reached the row that started it. The next pointer merely passing over that row began a drag with nothing held down. The pointer is captured on the press now, and a mouse with no button held is treated as hovering.
- **A redraw during a drag left the pane unable to open anything.** The row being dragged was destroyed, its release never arrived, and the flag that suppresses the click after a drag stayed set, so every later click on a pinned row was swallowed. Losing the capture now ends the drag, and a redraw clears the flag.
- **Dragging a pinned row on a phone could not work.** The list took the gesture as a scroll and the browser cancelled the drag. The hold now takes the gesture from the scroller, and only after the hold, so an ordinary swipe still scrolls.

## 1.13.0 - 2026-09-12

### Added

- **The pinned block stays on screen.** The filter and the first three pinned rows now sit on a strip above the list rather than inside it, so what you pinned is there whatever you have scrolled to — which is the point of having pinned it. A fourth pin and beyond continue at the top of the scrolling list, directly beneath, so the strip reads as one block with them and can never grow to eat the pane.
- **A file open in another tab carries a faded accent.** The same bar as the row in front of you, at a little over a third of its strength, so the two read as one scale rather than two signals: this is open, that is the one you are looking at. It counts notes, images, PDFs and canvases alike, and a file open in a sidebar counts too, since it is on screen. The marks follow tabs opening and closing, not only the file you switch to.
- **Pinned rows can be dragged into any order.** A mouse starts the drag as soon as the pointer leaves the row it pressed. A finger has to hold first, because on a touch surface a short drag down a list is how a person scrolls, and taking that gesture would make the pane impossible to move. A line marks the edge the row would join rather than shuffling every other row under the finger, and nothing is written until the button or finger comes up.

### Changed

- **The accent bar means the open file, and nothing else.** 1.12.0 gave the active row a bar down its left edge without noticing the tree had used one since 1.9.0 to mark a pinned row. Two meanings, 2px against 2.5px, in two accent colours a theme usually makes identical: a vault with a few pins looked like several files were open at once. A pin is marked by its glyph, which is what the glyph is for.
- **The pane is called Schreibstube Explorer** in both languages. It was "Schreibstube files" and "Schreibstube-Dateien", which named the contents rather than the thing, and read as a folder on the tab and in a phone's pane switcher.
- **The strip is separated by a soft shadow rather than a rule**, so the list appears to pass beneath it instead of stopping at a border.

### Fixed

- **A drag in the Pinned section cannot drop onto a row in the tree.** Both carried the same marker, so a pinned row further down the vault counted as a place to drop and reordered the block against a row that was not part of it. Rows of the section now have a name of their own.

## 1.12.2 - 2026-09-12

### Changed

- **The pane owns its leaf's scrolling, not just its padding.** 1.12.1 took over the leaf's content padding so a rule could reach the edges, but left Obsidian's `overflow: auto` on it. In a side pane, which is where this one lives, that is a second scroller wrapped around the one the pane already runs. It now takes both, the way Obsidian's own markdown, pdf and sync views do, and carries the bottom safe-area inset on its scrolling list so the last row still clears a phone's home indicator.
- **A section header is now a label and a rule.** The rule runs from the label to the right edge, so a header reads as the start of a section rather than a word floating above one. The filled band that marked "Files and folders" is gone: it sets itself apart with a darker label and a firmer rule instead, which leaves the pane quiet and still says where the curated lists end and the vault begins.
- **The pin and the sync mark sit against the name.** The name stretched across the row, which pushed both marks to the far right where they read as belonging to the row rather than to the file they describe. They now follow the last character with a hair of space, and the menu button takes the slack instead.
- **The plugin's icon is drawn to the size the others are.** It covered 16 of its 24 units where Lucide, which every icon beside it in the ribbon comes from, covers about 20: Obsidian's own `folder` measures 91.7% of its box once the stroke counts, against 73.8% for the house. Among them it read as a smaller, lighter icon. The artwork is unchanged and the transform now carries the difference.
- **A picture or a recording is drawn as one.** Every attachment shared the blank-sheet icon, so a folder of screenshots was a column of identical rows. The common image, video and audio extensions get the photo icon; everything else keeps the sheet.
- **The Latest header shows a clock**, which is the icon the design names. It was drawing a history arrow.
- **Created and Modified sit over the lists they name.** Both labels started at the row inset, a chevron's width to the left of every filename under them, so neither read as belonging to its list. They now begin in the icon column.
- **The row's menu button lost its chip.** A filled background on a control that appears on hover is louder than the row it belongs to.

### Removed

- **The trash button on each row.** Delete stays on the context menu behind the same confirmation. A destructive action does not need to be one pixel from the name of every file in the vault.
- **The footer.** Obsidian already shows the vault name and a settings gear directly beneath the pane, so it said the same thing twice.

## 1.12.1 - 2026-09-12

### Fixed

- **The pane's own styling reaches the screen.** Almost none of 1.12.0's design was visible, because every control in the pane is a `<button>` and Obsidian styles those with `button:not(.clickable-icon)` — one class and one element, which outranks a rule carrying a single class of ours. Obsidian's chip background and shadow therefore won on all four section headers, on the row menu and trash buttons, and on both footer buttons, and `button { justify-content: center }` centred every section header's label in the middle of the pane. Every rule that dresses a button is now scoped under the pane so it outranks Obsidian's, and each states the properties that rule sets rather than assuming a default.
- **The band above the tree reaches both edges, and the footer sits on the floor.** Obsidian pads a leaf's content box by 12px at the sides and 32px at the foot. That inset held the "Files and folders" band away from the edges and stranded the footer above a gap. The view takes that padding over and spends it on its own grid instead.

## 1.12.0 - 2026-09-12

### Added

- **The plugin has an icon of its own** — a house with a quill, for "Stube" — registered by the plugin and used for the ribbon button and the pane's tab. It replaces a name borrowed from Obsidian's own set, and with it the fallback that existed because a borrowed name can be missing: an icon the plugin registers itself cannot be.
- **A trash button on every row**, next to the menu button, shown on hover and always on a phone. It opens the same confirmation the menu entry does. Delete was reachable only by opening a menu first, which is a lot of taps for the one action a file list is asked for most.
- **A footer** naming the vault, with help and the plugin's settings beside it.
- **Copy path for Schreibstube sits on the folder's own menu**, in the create block, rather than only on the menu Obsidian builds — where the pane's own rules put it behind "More actions", which is the opposite of what it is for.

### Changed

- **The pane is drawn on one grid.** Every row is a 12px chevron slot, a 7px gap and then its content, indented 15px per level from a 12px base, at a fixed 27px height. Rows without a chevron render the slot empty rather than swallowing it, so an icon at a given depth lines up with every other icon at that depth — across sections, not only inside the tree. Latest used to sit on a hardcoded inset of its own and the tree stepped 17px from a 4px base, so nothing quite lined up with anything.
- **"Files and folders" is drawn as a band** across the pane with a rule above and below. It is the one header that separates two kinds of thing, the curated lists above and the vault below, and it used to look like the other three.
- **An active row carries an accent bar** down its left edge rather than a background tint alone, which a theme whose hover and active colours are close together made nearly invisible.
- **The filter says what it filters.** Its placeholder named files; it has always searched all four sections.
- **Rows take their colours from Obsidian's navigation variables** rather than the generic background ones, so the pane matches the file explorer beside it in any theme.

## 1.11.0 - 2026-09-12

### Added

- **A Pinned section at the top of the pane.** Pinning moved an item to the top of its own folder and nowhere else, which is invisible from the rest of the tree: a note pinned four folders down sat at the top of a folder nobody had open, and the pin read as having done nothing. Everything pinned now has a place of its own, in the order it was pinned, drawn only when something is pinned. A pinned folder in that section reveals itself in the tree rather than opening a second copy of it.
- **A pinned row is marked in the tree**, so a pin is visible on a row that would have sorted near the top anyway.
- **A ribbon icon opens the file pane.** It was reachable only through the command palette, so enabling the plugin changed nothing anyone could see until they went looking for a command they had to already know about. The icon name is checked against the set Obsidian actually ships and steps down to a plain folder when it is missing, because an unknown name draws an empty button with no error anywhere to say so.

### Fixed

- **A one-line `$$x$$` no longer swallows the rest of the note.** It opened a maths block that only a later `$$` closed, so every paragraph after it was dropped from the proof-read pass, to the end of the note when no later one came.
- **A glossary card is identified by its span, not by a counter.** A re-scan renumbered from zero, so a card kept from the previous run could share an id with a new card somewhere else: Accept reached whichever came first and Reject took both.
- **`explorer.json` stops growing.** Its thirty-day pruning ran only at load, against data the very next write merged back in from the file, so nothing was ever actually collected. Pruning now happens where it reaches disk.
- **A failed chunk reports its progress**, so a run whose last chunk fails no longer leaves the review panel a chunk short.

## 1.10.1 - 2026-09-12

### Fixed

- **The tag, the repository and the published assets name the same version again.** 1.10.0 was released from a branch whose version bump had not yet reached `main`, so its tag sits on a tree that still says 1.9.0 while its assets say 1.10.0. No code changed between the two releases; this one exists so a checkout of the tag matches what was published under it.

## 1.10.0 - 2026-09-12

### Added

- **Bookmarks in the file pane.** A list of links above the tree for the places the tree cannot hold: a web page, an Obsidian URI, a vault folder, a note. Obsidian's own bookmarks cover the last two and have no room for the first two.
  - **A Markdown file is the whole store.** `bookmarks.md` by default, anywhere in the vault by setting, in the format Launchpad used — a heading is a folder, a second-level heading a subfolder, a list item a link, a `[[wikilink]]` a note. An existing file is read as it stands.
  - **The pane never writes it.** Links are added by editing the file, which is what keeps the list readable, versionable and mergeable, and what leaves exactly one writer per device: the person.
  - **Five schemes open, everything else is dropped while reading** — `https`, `http`, `obsidian://`, `vault://` and `note://` — so a `javascript:` line pasted into a synced file never becomes a row that can be tapped. A `vault://` bookmark reveals the folder in this pane, ancestors opened, rather than handing the job to Obsidian's explorer.
  - **Open bookmark**, a command that searches the list by name, folder or URL, offering what was opened most recently on that device first. Recents are stored per device and never written into the file.
  - **Copy path for Schreibstube** on any folder's context menu, which is how a `vault://` URL is obtained without typing a path out by hand.
- **Latest in the file pane.** The notes created most recently and those changed most recently, in two short lists. A note shown as created is not repeated as changed, only Markdown counts, and the bookmarks file is always excluded. The count and further exclusions are settings.
- **The pane has sections**, each collapsible: bookmarks, latest, files and folders.

### Changed

- **The pane remembers what was open.** Which folders and which sections, stored per device in Obsidian's local storage rather than in a synced file — what is open on a phone is not a thing a laptop should inherit, and it is not worth a sync conflict. Folder expansion was previously lost on every restart.

## 1.9.0 - 2026-09-12

### Added

- **A file pane of Schreibstube's own** (`Open file pane`), because three things cannot be done to Obsidian's explorer from a plugin without fighting it.
  - **An icon per file and per folder**, chosen from 172 icons in a searchable picker, grouped by what they are for. The set is a subsetted Tabler webfont carried inside the bundle — 24 KB of woff2 — so it works offline and on mobile with no request to a CDN. Icons are stored by name, so a font upgrade never scrambles a vault.
  - **A sync mark on notes bound to a source**: in sync, changes waiting, never checked, or a source that cannot be fetched. Derived from what the poller already records, so a mark costs no request. Shape carries the state, colour only reinforces it, and nothing is shown while document sync is off.
  - **Pinning to the top of a folder**, in the order things were pinned. Below the pinned block, Obsidian's own arrangement: folders first, then files, numeric-aware.
  - **One context menu instead of several.** The pane builds its own, in a fixed order, and every item other plugins contribute goes behind a single "More actions" entry at the end. The pane fires Obsidian's own `file-menu` event, so those plugins need to know nothing about it; a setting moves their items inline or removes them.
  - **Sync lives in that menu**: bind a note to a source with the URL validated before it is written, check one note now whether or not it is open, open the source, remove the binding, or refresh every bound note in a folder.
- **A per-note source check** (`SyncPoller.checkFile`) and a per-folder one, next to the existing whole-vault poll. The poll walked the vault or the open note and had nothing in between, which is exactly what a file list needs.

### Changed

- **Icons and pins live in their own file**, `explorer.json` in the plugin folder, rather than in `data.json`. That file is written by overwriting the whole settings object, so a device holding a stale copy in memory would clobber another device's changes along with mailbox and publishing state. The new file is merged per entry, newest wins, re-read before every write, and watched for writes delivered by iCloud, Obsidian Sync or Git while the pane is open. Writes are debounced, so pinning three notes is one write.
- **A file that moves keeps its icon.** Renames are followed, including every file under a renamed folder. A file that disappears keeps its entry for thirty days, so a move made outside Obsidian — which arrives as a delete and a create — can hand the icon back when the file turns up under the same name. An ambiguous match is left alone rather than guessed.

## 1.8.0 - 2026-09-12

### Added

- **The interface speaks German and English.** It was half of each; both are now first class. English is the reference catalogue and gives the message type, so a string added without a translation does not compile. The language follows Obsidian's own by default, with a setting for when it should not.
- **A linter, a formatter and an editorconfig**, with the rules deliberately few: formatting belongs to Prettier, and what is left are the mistakes nobody should have to catch by eye.
- **CI runs what it was not running**: both Node versions the bridge supports, the linter, the formatter, coverage against a floor, and an assertion that the built bundle reaches for no Node built-ins — the property that keeps the plugin working on mobile.
- **The publish controller has tests**, behind a stub of Obsidian and a fake vault. It was the largest untested file in the plugin, and it decides what the bridge writes and what it deletes.
- **One slug contract**, shared by both implementations. The rule existed twice, in two languages, and had to agree or a published page would stop being reachable.
- **Property tests for the path rules** and an awkward vault fixture — emoji in a filename, a note that is one long line, a dead wikilink, a missing date — with the rendered pages snapshotted, so a layout change shows up as a diff rather than as nothing.
- **Uploads retry** with backoff and jitter. They are addressed by the hash of their content, so a repeat is either a no-op or the same write again; one dropped connection used to fail a whole publish.
- **Each account shows what it last published**, generates the bridge's environment block, and picks its target from a list the bridge provides rather than a retyped name.
- **The plugin checks the bridge's protocol version** once per session, so a bridge that was not redeployed says so instead of answering a 404 that reads like a wrong URL.
- **Each publish leaves a trace**: the last fifty summaries are kept next to the manifest, so "when did that page change" has an answer.
- **Two per-target switches**: raw HTML inside a note, and diagrams. A page with a diagram loads five megabytes, now only when a diagram is about to be read.
- **`ARCHITECTURE.md`, `CONTRIBUTING.md`, a mobile checklist, a bridge compatibility table, an example publish folder, and a release script** that bumps the three files carrying a version together.
- **The publish frontmatter keys are configurable.** A vault that already names these fields its own way can map each role — published, title, date, description, slug, and the two written back after publishing — to the key it uses, under **Frontmatter-Felder** in the publish settings. The defaults are the plain names (`published`, `title`, `date`, …), since a collision with another plugin's property is what the mapping is there to resolve. A configured key replaces the default rather than adding to it; a blank field means "unchanged", and two roles cannot share a key, because the plugin would have no way to tell which meaning was intended.
- **Publishing: a vault folder becomes a website, from desktop and from mobile.** Three commands — **Veröffentlichen**, **Veröffentlichung prüfen** and **Website öffnen** — publish a folder as a static site over SFTP.
  - **Opt-in per note.** A note is published when its frontmatter carries `published: true`; removing the flag takes the page down on the next publish. Title, date, description and slug come from frontmatter, each with a sensible default. After publishing, the time and the address are written back into the note.
  - **The bridge renders the Markdown**, so the output is identical from a phone and a laptop, can be snapshot-tested, and can be rebuilt months later without the vault. Wikilinks between published notes become site links; a link to an unpublished note degrades to plain text rather than a dead link. Callouts, footnotes, tables, definition lists, task lists, highlights, maths and Mermaid diagrams all render, and comments never reach the page.
  - **Images and video** referenced by a published note are uploaded under a content-addressed name, so a changed picture cannot be served from a cache.
  - **A plan before anything moves.** The confirmation dialog lists what will be uploaded and, in full, what will be deleted.
  - **Only what changed travels.** Sources are addressed by content, so an unchanged note is never uploaded twice and a renamed one uploads nothing at all. Re-publishing an untouched folder writes nothing.
  - **Deletions are safe by construction.** The bridge keeps a manifest of every file it wrote; a file it has never heard of is never touched. The manifest is written last, so an interrupted publish costs repeated work rather than a lost file.
  - **The hosting credentials stay on the bridge.** The vault holds a target name and a token, and the publish token is separate from the mail token. The host key is checked against a configured fingerprint.
- **Publish settings section** — bridge URL (falling back to the mail bridge), publish token in Obsidian's secret storage, and one entry per account with a connection test that proves token, target, SSH login, host key and web root in one request.
- **The bridge has tests.** 295 of them, covering configuration, routing, authorisation, the throttle, deadlines, the mail paths, the path rules, the manifest, the renderer and the whole publish flow. They run under the repository's own `npm test`: the mail paths use a fake SMTP transport and a fake IMAP client, and the publish flow drives a real SSH connection into a real SFTP server, so nothing reaches the network.
- **A CI workflow** runs the test suite and the production build on every pull request.
- **The plugin explains the bridge's new statuses** — throttled, restarting and timed out — instead of echoing the status code.
- **Email commands, working on mobile as well as desktop.** Three new commands:
  - **Send note as email** — addressing comes from the note's frontmatter (`schreibstubeTo`, `schreibstubeCc`, `schreibstubeSubject`), the body is the note with its frontmatter stripped. A confirmation dialog shows recipients and subject before anything leaves the vault. On success the assigned `schreibstubeMessageId` and `schreibstubeSentAt` are written back to the note.
  - **Query mailbox** — search IMAP by sender, subject, full text and date, then insert the chosen message into the active note.
  - **Fetch replies into note** — find replies to the note's own `schreibstubeMessageId` and append the new ones under a configurable heading. Every merged message is recorded in `schreibstubeMergedIds`, so the command is idempotent and can be run as often as you like without duplicating content.
- **Mail bridge** (`bridge/`) — a small, stateless self-hosted service that speaks IMAP/SMTP on the plugin's behalf. Ships with a Dockerfile and Sliplane deployment instructions.
- **Email settings section** — bridge URL, bridge token (in Obsidian's secret storage), optional From override, mailbox, result limit, and merge heading.

### Changed

- **The settings tab is one module per area** rather than a 900-line class, and each control changes a setting through one call instead of repeating five lines.
- **Background polling moved out of the review controller**, which was holding three concerns because they happened to share a store.
- **Nodemailer moves to 10**, clearing its advisories. The findings that remain reach the bridge through Mermaid's parser; `bridge/README.md` says exactly what they are rather than silencing them.
- **The bridge can log JSON**, behind a flag, for a hosting dashboard that searches fields.
- **A JSON request body that is not an object is refused as one**, rather than falling through to a field check and being reported as a missing field.
- **The bridge is now capability-based** (`bridge/` 2.0.0), in preparation for publishing. Each capability brings its own token, credentials and limits; a capability whose variables are absent is not offered, and a deployment that offers nothing refuses to start. One capability's token never opens another's routes.
  - **`BRIDGE_TOKEN` is now `MAIL_TOKEN`.** Rename it in your deployment before updating the bridge. Nothing changes in the plugin: the token is still sent as `Authorization: Bearer`.
  - **Errors carry a stable `code` and a `requestId`** alongside the message, so a report can be tied to a log line. Every log line about a request carries the same id.
  - **`/health` reports the bridge version, the protocol version and the capabilities offered**, so a bridge that was not redeployed alongside the plugin can say so instead of failing on an unknown route.
  - **New `/diagnostics` endpoint** opens a real connection with the configured credentials and reports each protocol separately.
  - **The token is now checked before the path**, so an unauthorised caller cannot map the bridge by probing for routes.
  - **Repeated authentication failures from one address are throttled**, then answered with a 429 and a `Retry-After`. The health probe stays reachable.
  - **Every outbound operation has a deadline** and every request a budget, so a connection that neither answers nor closes can no longer hold a request open until the client gives up.
  - **Shutdown drains in-flight requests** instead of cutting them off, so a redeploy is not a crash.
- Run the bridge as a single instance. Shared state such as the throttle lives in memory.

### Fixed

- **Duplicate correspondence sections.** A merge heading configured with stray whitespace never matched the section it wrote last time, so every "Fetch replies" run appended a fresh `## Correspondence` block.
- **A send is no longer reported as failed after the mail has gone out.** Persisting `schreibstubeMessageId` is now separate from the send itself: if it fails, the notice says the mail was delivered and shows the ID to add by hand, instead of inviting a re-send that would deliver a duplicate.
- **"Fetch replies" reports its own failures.** It previously had no error handling, so a failed write surfaced only as an unhandled rejection — with `schreibstubeMergedIds` unwritten, making the next run duplicate the replies it had already merged.
- **Merging no longer races the editor.** Replies are appended with an atomic read-modify-write, so a pending editor flush can no longer discard either unsaved typing or the merged replies.
- **The in-flight guard now spans the whole reply merge**, not just the search, so two overlapping runs cannot append the same replies twice.
- **Bridge: oversized requests return a readable 413** instead of dropping the connection, and the size is rejected from the declared `Content-Length` before any body is read.
- **Bridge: the search limit is clamped from both ends.** A negative or non-numeric `limit` previously inverted the result window, returning the oldest matches and far more of them than configured — each one fully parsed.

### Notes

- The plugin gains no new dependencies and remains available on mobile. Obsidian's mobile runtime has no Node and no raw sockets, so IMAP/SMTP cannot be spoken from the plugin; all mail traffic goes to the bridge over HTTPS via `requestUrl`, the same transport the AI commands already use.
- The mailbox password lives in the bridge's environment, never in the vault. The plugin stores only the bridge token, which can be rotated independently.
- Fetched message bodies are quoted when merged into a note, so email content cannot inject headings or lists into the note's own structure.
- Frontmatter keys follow the plugin-wide `schreibstube` prefix rule, so nothing the mail commands read can collide with another plugin's properties.

## 1.7.0 - 2026-09-11

### Added

- **Background poll for bound notes.** Every note bound to a source can be checked on a schedule, not just the one you have open. Changes found while a note is closed are counted, so opening it later surfaces them immediately, and a single summary notice reports how many notes changed rather than one notice per note.
  - The schedule is a five-field cron expression in local time, with lists, ranges, steps, and month and weekday names. Cron's OR rule for the two day fields is implemented, so `0 9 1 * 1` fires on the first of the month and on Mondays.
  - The settings screen validates the expression as you type and shows the next fire time, since a schedule cannot be verified by waiting for it.
  - Obsidian has no scheduler, so a poll runs only while the app is open. A schedule that came due while it was closed is caught up once shortly after the next start, which is what makes a daily poll usable on a machine that is not always on.
  - Requests are capped and the per-note interval still applies, so one tick never becomes a burst. State for the whole poll is written in a single save rather than once per note.
  - A poll that found changes has already advanced the validator, so the next interactive check fetches unconditionally. Without that the conditional request would answer "unchanged" and the update would be lost.
  - New command **Check all bound notes for updates** runs the poll immediately, regardless of schedule.
- **Private GitHub repositories.** A token stored in Obsidian's secret storage makes sources in a private repository work, and raises GitHub's rate limit. Authenticated reads go through the contents API, which is the path that serves a private file.
  - The token is only ever sent to GitHub. A note's URL cannot cause it to be attached to any other host, and a raw GitHub URL is recognised as a GitHub source just as a page URL is.
  - Without a token a private source reports that a token is needed rather than claiming the file was deleted, since GitHub answers 404 in both cases.
  - A rate-limited response says so instead of reporting a generic failure, and a response that arrived as metadata rather than file content is refused rather than written into the note.

### Settings

- **Document sync** gains a GitHub token, a background poll toggle, and the cron schedule.

## 1.6.0 - 2026-09-11

### Added

- **Document sync.** A note can be bound to a remote Markdown file with a `schreibstubeSyncedFrom` frontmatter key, and mirrors it. The source is the single truth and nothing is ever pushed back; incoming changes arrive in the review sidebar as cards you accept one at a time. A bound note can live in any folder, because it is found by its key rather than its location.
  - Changes are hunk-level, so one card covers one coherent edit rather than scattering a rewritten paragraph across a dozen word changes.
  - The note's own frontmatter is never part of the diff, and the remote file's frontmatter is stripped before comparison. Without the second rule the first sync of any source with frontmatter would overwrite the binding and orphan the note.
  - Local edits are detected with a hash of the body as of the last sync, so an edited mirror is reported as diverged rather than having your own words presented back as a remote change. The baseline advances only once the note matches the source again.
  - A deleted or moved source is reported on the card and the note is left untouched. It is never emptied.
  - Only HTTPS sources with a Markdown path are fetched, with a size cap and a content-type check. GitHub page URLs are rewritten to their raw form. Checks are conditional, so an unchanged source costs no download.
  - New command **Check note source for updates**, plus an optional check when a bound note opens, rate-limited per note.

### Changed

- **Every frontmatter key the plugin reads is now `schreibstube`-prefixed camelCase, and the old spellings are gone.** Obsidian frontmatter is one flat namespace shared with other plugins and with the user's own properties, so a bare key is a collision waiting to happen. Existing glossary notes need their frontmatter updated.

  | Before | After |
  |---|---|
  | `schreibstube-glossary` | `schreibstubeGlossary` |
  | `language` | `schreibstubeLanguage` |
  | `default-severity` | `schreibstubeDefaultSeverity` |
  | `glossary` | `schreibstubeGlossaries` |

### Settings

- New **Document sync** section: enable the feature, check on open, and the minimum interval between automatic checks.

### Internal

- The word-level and line-level diffs now share one longest-common-subsequence implementation, so they cannot drift apart in how they decide what changed.

## 1.5.0 - 2026-09-11

### Added

- **Proof-read sidebar.** A side pane that reviews the active note and proposes changes one at a time, each as a word-level diff with accept, reject, and jump-to-place. Three commands drive it: **Open proof-read sidebar**, **Proof-read note**, and **Check note against glossary**. Accepting the whole queue applies it as a single undo step.
  - The model is asked for clean prose, never for diffs or line numbers; every change and its offsets are derived locally, so what a card shows is what the document says.
  - Frontmatter, fenced code, tables, and math blocks are excluded from a run. Inline code, wikilinks, link targets, tags, and bare URLs are masked before sending and restored afterwards; a response that lost one is discarded rather than applied.
  - Cards are re-anchored against the live note before they are applied, so editing while the queue is open marks cards stale instead of rewriting the wrong words.
  - Long notes are chunked, with suggestions appearing per chunk. A failing chunk no longer loses the chunks that succeeded, and a run can be cancelled.
- **Glossary support.** A glossary is an ordinary note carrying `schreibstube-glossary: true` and a term table. Checks run locally and need no API key; the selected terms are also passed to the correction pass as constraints so a rewrite cannot undo them.
  - The term model follows TBX-Basic (ISO 30042): concepts group terms, and each term is `preferred`, `admitted`, `deprecated`, or `superseded`. A forbidden term with no replacement is therefore an ordinary case, not a special one. TBX picklist identifiers and the `notRecommended` and `obsolete` spellings are accepted for pasted exports.
  - Rule shapes follow Vale's vocabulary: substitution, existence, and capitalization, with suggestion, warning, and error severities.
  - Matching is whole-word and Unicode-aware, tolerating German inflection endings, with `exact` and `prefix` modes per term. An inflected match is flagged for review rather than silently given a base-form ending.
  - Which glossary applies is resolved in one order with no merging: the note's own `glossary` property, then a folder rule, then the sidebar pick, then the vault default.
  - Optional live underline of error-severity terms in the editor, off by default.

### Settings

- New **Proofreading** section: prompt, maximum response tokens, characters per request, and parallel requests.
- New **Glossary** section: default glossaries, folder rules, and the editor underline toggle.

## 1.4.0 - 2026-09-04

### Added

- **Summarize selection** command — select text in a note and replace it with an LLM-generated summary. Built for turning raw text pasted from analytics and reporting tools into a running insight log. The summarize prompt is configurable (with an insight-log preset as the default) and a **Maximum response tokens** setting caps the summary length. The command uses the shared AI model configured under **AI models**.
- **Debug logging** setting (under a new **Diagnostics** section). Errors are always logged to the developer console; enabling this adds verbose tracing to help diagnose issues.

### Changed

- **Shared AI configuration.** Provider, model, custom model ID, and API key now live under a dedicated **AI models** settings section and are shared by both rename and summarize (previously grouped under rename). Existing configurations are migrated automatically.
- **Production builds now ship inline source maps**, so console stack traces from a release point at real source.

### Internal

- Extracted the link-open-mode feature and the LLM commands out of the main plugin class into dedicated controllers; isolated every access to undocumented Obsidian internals behind a single guarded adapter that degrades to a logged no-op if an internal changes.
- Focus-mode decorations are now built only for the visible range, and the reading-view lifecycle observer no longer watches the whole document subtree — both reduce work on large notes and large workspaces.
- AI commands now guard against overlapping runs, and summarize targets the originally selected range even if the cursor moves while the request is in flight.

## 1.3.0 - 2026-08-28

### Changed

- **The heading-stack overlay is now ancestor-only.** It shows the chain of headings above the current viewport so you can see where you are in the document, and clicking a row jumps to that heading. Sibling expansion — hovering or tapping an ancestor to browse and jump between headings at the same level — has been removed, along with the **Max visible rows** setting. The **Enable heading stack overlay** toggle and click-to-navigate remain.

## 1.2.0 - 2026-08-28

### Added

- **Interactive sibling expansion restored in the heading-stack overlay.** Hover (desktop) or tap (touch) an ancestor to expand its siblings and jump to any heading at that level, on top of the outline connector styling. This behaviour was documented in the README but had been dropped from the code in 1.1.7.
- **Max visible rows** setting (3–20, default 6) — caps the height of an expanded sibling list. Restored alongside the feature above.
- **Enable heading stack overlay** setting — turn the overlay off entirely.
- **Custom model ID** setting — override the model dropdown with a newer or unlisted model id for the selected provider.
- Request **timeout** (30 s) for rename calls, so a stalled provider no longer hangs the command.

### Changed

- **Rename calls now use Obsidian's `requestUrl`** instead of the browser `fetch`, bypassing the renderer CORS restrictions that could block direct Anthropic/OpenAI requests.
- **LLM provider integration refactored** into a single registry (`llm-providers.ts`) that is the one source of truth for endpoints, headers, request bodies, response parsing, and model lists.
- **Google/Gemini removed** as a provider; Anthropic and OpenAI remain.
- README now documents all four feature areas (heading stack, focus mode, rename, link modes) with settings tables.

### Fixed

- Rename **API errors** are now mapped to actionable messages (invalid key, rate limited, service error) instead of a raw JSON blob.
- Model responses that wrap the filename in a code fence, quotes, or a `Filename:` label are cleaned up before the name is applied.

## 1.1.13 - 2026-06-27

### Fixed

- **Outline indent beyond 3rd level** was broken: the connector span inherited `white-space: nowrap` from its parent, which collapses consecutive spaces. Added `white-space: pre` to the connector span so every indent level renders at the correct depth.

## 1.1.12 - 2026-06-27

### Fixed

- **Outline tree connectors** no longer show a redundant leading `│` on deeper levels. The path now renders as clean indented `└─` entries:
  ```
  Chapter
  └─ Section
     └─ Subsection
  ```

## 1.1.11 - 2026-06-27

### Improved

- **Document tree outline** strips Markdown formatting (bold, italic, inline code, links, wikilinks) from heading text so it renders cleanly in the overlay.
- **Tree connector indicators** replace hash prefixes in the outline overlay. Ancestor headings appear in muted colour with `│`/`└─` connectors; the current (innermost) heading is highlighted in accent colour, making your position in the document immediately visible.

## 1.1.10 - 2026-06-13

### Fixed

- **Rename file from content** command is now visible in reading mode, when a side panel has focus, and on mobile. It previously used `editorCallback` which only registers the command while an editor is focused; it now uses `callback` like the image rename command.

## 1.1.9 - 2026-06-12

### Fixed

- **Directional link-open now works in Live Preview (edit mode).** In Live Preview, CodeMirror renders links as span decorations and calls `workspace.openLinkText()` directly, bypassing the DOM click handler that covered Reading mode. The plugin now also patches `openLinkText` at load time so both view modes are intercepted correctly.

## 1.1.8 - 2026-06-12

### Added

- **Directional link-open commands** — three new commands for focused reading sessions:
  - **Open links to the left** — while active, every internal link you click opens in a vertical split to the left; focus returns to your reading pane automatically.
  - **Open links to the right** — same, but right.
  - **Open links normally** — restores Obsidian's default behaviour.
  - The side pane is reused for subsequent clicks (no pane accumulation). Links with heading or block subpaths (`[[Note#heading]]`, `[[Note^block]]`) scroll to the correct position.
  - A status-bar chip (`← links` / `links →`) shows which mode is active.

## 1.1.7 - 2026-06-12

### Fixed

- **API errors now show the actual provider message.** Previously, any 4xx/5xx response from Anthropic, OpenAI, or Google was surfaced as a generic "could not reach the LLM API" notice. The response body is now included so the real reason (wrong key, quota exhausted, unsupported model, etc.) is visible in Obsidian.

### Improved

- Removed dead code left over from the stack-only overlay refactor (1.0.1): unused interaction state interfaces, no-op collapse reducers, `isTouchDevice()`, the global `pointerdown` listener, and the `overlayMaxVisibleRows` setting that controlled sibling lists that no longer exist.

## 1.1.6 - 2026-06-12

### Added

- **Rename image from content** command — works the same as the existing text rename, but for images open in Obsidian. The image is resized to a configurable maximum dimension (default 768 px) before being sent to the LLM, keeping costs low. All vault links to the file are updated automatically.
- New **Max image size** setting (256–2048 px) under _Rename file from content_ in Settings.
- Supported formats: jpg, png, gif, webp. SVG and BMP are not supported by vision APIs and show a notice.

## 1.1.5 - 2026-06-12

### Fixed

- **Dim opacity setting had no effect.** The settings tab was missing the **Dim opacity** slider entirely, leaving `focusDimOpacity` stuck at its default (0.4) with no way to change it through the UI. The slider is now present under the overlay settings.

## 1.1.4 - 2026-06-09

### Fixed

- Focus mode commands (**Focus Mode: Sentence**, **Focus Mode: Paragraph**, **Focus Mode: Disable**) were missing from the command palette — restored after being dropped during the 1.1.1 merge rewrite.

## 1.1.3 - 2026-06-09

### Fixed

- API key is now configured using Obsidian's native `SecretComponent`. The settings field shows a proper secret picker — users select or create a named secret rather than pasting a raw key. The plugin stores only the secret name; the actual value is retrieved from `SecretStorage` at runtime and never exposed in the UI.
- `minAppVersion` bumped to `1.11.4` (minimum required for `SecretComponent`).

## 1.1.2 - 2026-06-09

### Improved

- API key settings UI overhauled: when a key is stored it shows a status indicator with **Replace** and **Clear** buttons — the actual key value is never displayed. When no key is stored a plain password input appears; saving happens on blur and the view refreshes automatically.
- Stale `feat/llm-rename-file` and `schreibstube-main` remote branches removed.

## 1.1.1 - 2026-06-09

### Fixed

- Paragraph focus mode no longer treats an entire Markdown list as one block. Each list item is now its own focus unit, so sibling items are dimmed correctly.

## 1.1.0 - 2026-06-09

### Added

- **Rename file from content** command: trigger via command palette or keyboard shortcut to have an LLM generate a filename from the active note's content and rename the file in-place.
- Supports Anthropic (Claude Haiku 4.5, Claude Sonnet 4.6), OpenAI (GPT-4o mini, GPT-4o), and Google (Gemini 1.5 Flash, Gemini 1.5 Pro) as LLM providers.
- API keys stored in Obsidian's native SecretStorage — never written to plugin data.
- Configurable minimum content length (default 50 chars), maximum content sent to LLM (default 4 000 chars), and maximum filename length (default 60 chars).
- All failure paths (no key, API error, empty result) surface a Notice.

### Improved

- Settings: number inputs now save on blur instead of on every keystroke.
- `focus-settings.test.ts` moved to `src/services/` to match co-location convention.
- Added 23 unit tests covering `sanitizeFilename` and `normalizeSettings`.
- README rewritten to document both plugin features with a settings reference table.
- `.gitignore` extended to cover `*.map`, `Thumbs.db`, and `.claude/`.

## 1.0.2 - 2026-06-02

### Fixed

- Paragraph focus mode no longer treats an entire Markdown list as one block. Each list item is now its own focus unit, so sibling items are dimmed correctly.

## 1.0.1 - 2026-06-02

### Changed

- Restored deterministic stack-only headline overlay behavior in Live Edit.
- Removed hover and sibling expansion behavior; click/tap now navigates directly.
- Aligned overlay host mounting with the original Headway implementation for reliable Live Edit rendering.
- Improved iOS behavior with safe-area notch padding for the top stack row.
- Updated local docs for current stack-only behavior and release flow.

### Fixes

- Fixed cases where no heading stack appeared in Live Edit after reopening/re-activating the plugin.
- Fixed iOS regressions causing stuck/flickering scroll behavior.

### Release

- BRAT-ready release artifacts: `main.js`, `manifest.json`, `styles.css`.

## 1.0.0 - 2026-06-02

### Changed

- Plugin identity renamed from Headway to Schreibstube.
- Focus mode naming aligned to sentence and paragraph semantics.
- iOS-focused behavior fixes and styling updates for overlay and focus visuals.
- Repository hardened for distribution with docs excluded from Git tracking.

### Release

- First stable public release for BRAT installation.

## 0.1.1 - 2026-06-01

### Added

- MIT license file (`LICENSE`).

### Changed

- Release metadata bumped from `0.1.0` to `0.1.1` in manifest and package metadata.
- Added `0.1.1` compatibility mapping in `versions.json`.

## 0.1.0 - 2026-06-01

### Added

- Initial Obsidian plugin scaffold with TypeScript + esbuild build pipeline.
- Sticky heading ancestor overlay for active Markdown notes.
- Edit mode and reading mode integration.
- Click/tap navigation to headings from overlay rows.
- Desktop hover expansion for ancestor levels.
- Touch interaction model:
  - first tap expands
  - second tap navigates
  - outside tap collapses
- Parent-scoped sibling resolution with configurable row cap.
- Theme-aware overlay styling.
- Settings tab with `overlayMaxVisibleRows` (3-20).

### Architecture

- Extracted runtime bootstrap registration, scheduler, overlay coordinator, reading navigator, and pure interaction reducers into dedicated services.
- Added architecture documentation in `docs/ARCHITECTURE.md`.

### Quality

- Added unit tests for heading parsing, ancestor/sibling resolution, interaction reducers, reading mapping/navigation, refresh scheduler, host/coordinator lifecycle, and settings normalization.
- Added QA checklist and fixture note for manual validation.
