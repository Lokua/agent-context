---
name: canvas
description: >-
  Start or wrap up a design session on the current project's Claude Design
  canvas, configured in design/canvas/CANVAS.md. Opens the canvas, syncs it with
  the repo mirror in design/canvas/ if either changed, and reads comments sent
  to Claude. Use at the start of any design task in a project with
  design/canvas/CANVAS.md, or with "wrap up" at the end.
---

# Design canvas session

This skill is one fixed workflow. Follow it exactly; do not invent extra files,
steps, or conventions.

The canvas lives on claude.ai and is what the user views, edits and comments on.
`design/canvas/project/` is its mirror in git. Agents edit the mirror and
**publish** (repo → canvas); edits the user makes in the canvas editor come back
by **pulling** (canvas → repo).

## Project

Everything project-specific is in `design/canvas/CANVAS.md`: read it first and
follow it alongside this file. If the two disagree, `CANVAS.md` wins. It holds:

- **Canvas:** the claude.ai artifact URL (and any alias URLs). Agents find and
  record this; the user does not know it.
- **Stylesheet:** the canvas stylesheet in the mirror and the application styles
  it copies, if the project has one.
- **Sections:** the canvas sections and pages, and where new explorations go.
- **Port brief:** what a port brief must cover for this project.
- Any other conventions that apply only to this canvas.

### Finding the canvas

When `CANVAS.md` is missing or has no canvas URL, find the canvas yourself:

1. List the user's artifacts of the **Design** type (Artifact `list`, or
   `list_artifacts` with the Design type) and get their titles.
2. Match titles against the project: the repo folder name, the README title, the
   package or crate name, and names in `design/canvas/project/` (artboards,
   `canvas.json`). If a mirror exists, a candidate whose files match it settles
   it.
3. - **One clear match:** use it, write its URL into `CANVAS.md` (creating the
     file with the entries listed above), and name the canvas you picked by
     title.
   - **Several plausible:** ask which, naming each by title and last-updated
     date. Never show URLs or ask the user for one.
   - **None:** say so and offer to create a new canvas for the project.

Never ask the user for a canvas URL.

The **published record**, `design/canvas/published.txt`, holds one
`<git hash-object hash>  project/<file>` line per file: what was last published
to the canvas. Its first line, `version <canvas version id>`, is the canvas
version those hashes describe. Create the record on the first publish if it does
not exist.

## Start (default)

Report in two or three lines, then wait for the task. Send calls that don't
depend on each other together, in one message. Don't read the format rules yet
(see Working).

1. **Check.** Together: read `CANVAS.md` and the published record, and compare
   each mirror file's `git hash-object` hash with its line in the record. With
   the canvas URL from `CANVAS.md`, then together: **open** the canvas for the
   user (see Opening the canvas), get its live version id (`get_artifact`, or
   Artifact `read` with no `path`), and read the comments sent to Claude.
2. **Sync**, by the live version id:
   - **Same as the record's version line:** the canvas matches the record. Do
     not list or download anything. If every mirror file matches too, the sync
     is done. Otherwise publish the files that differ or have no line, without
     asking.
   - **Different, no version line, or a recorded file is missing from the
     mirror:** do a full sync.
3. **Comments.** List only open ones in the report. Never mention resolved
   threads.

### Opening the canvas

The canvas opens in the app's Artifacts pane. Never load its URL with a browser
tool (`preview_start`, `navigate`, Claude in Chrome): the browser pane has its
own sign-in, so the user has to sign in again.

- **If the `Artifact` tool exists:** use its `open` action, during Check.
- **If only the `claude-artifacts` tools exist:** they have no `open`, and the
  Artifacts pane shows only what this session has published. So open it after
  Sync instead:
  1. If the sync published nothing, republish the smallest `.dc.html` mirror file
     unchanged: read it, call `list_files`, check that its `sha256` there equals
     the mirror file's, then `publish_files` with `mode: "patch"` and the live
     version as `base_version`. If the hashes differ or the publish is refused,
     do a full sync instead of forcing it.
  2. Set the record's version line to the version returned, under the same
     conditions as any other publish.
  3. Call `show_pane` with pane `artifact`.

If the canvas still doesn't open, say so and link it in the report.

### Full sync

List the canvas files (`list_files`, or Artifact `list` with `scope: "files"`)
and consider only `project/*`. Where the listing gives a `sha256` equal to the
mirror file's (`shasum -a 256`), the file is in sync: don't download it. Read
the rest in one call with `paths`, saved to a scratchpad folder, never into the
repo. For each, compare three `git hash-object` hashes: canvas (the scratch
copy), repo (the mirror file) and published (its line in the record).

- **Canvas = repo:** in sync. Set the published line if it is missing or old.
- **Canvas = published:** the canvas is behind. Publish the repo copy (see
  Working) without asking. Repo files missing from the canvas are published the
  same way.
- **Repo = published:** the canvas has editor edits. Copy the scratch copy into
  the mirror and update the record without asking.
- **No published line:** if the canvas hash is in the mirror file's git history
  (`git rev-parse <commit>:design/canvas/project/<file>` for each commit in
  `git log --format=%H -- design/canvas/project/<file>`), the canvas is behind:
  publish without asking. Otherwise treat it as all three differing.
- **All three differ:** both sides changed. Publish nothing for that file. Run
  `git diff --no-index` between the mirror and the scratch copy, and in the
  report describe concretely what the canvas changed and what the repo changed,
  recommend one, and ask. Never ask without saying what differs.

Canvas files missing from the repo are editor additions: copy them in.

Set the version line last, and only when every canvas file matches its line in
the record: to the version you listed, or the one your last publish returned. If
any file is unresolved, remove the version line so the next Start does a full
sync.

## Working

- **Rules.** Before the first canvas edit in the session, and not sooner, read
  the canvas's own `SKILL.md` and `artifact-type/reference/format.md` (Artifact
  `read` or `read_file` with `paths`). Follow them for every edit. Publishing
  mirror files unchanged during a sync doesn't need them.
- Before every publish outside a full sync, get the live version id. If it isn't
  the one on the record's version line, do a full sync first: someone else may
  have changed the canvas. If a publish is refused over a newer edit, do the
  same, then redo the change on the newer file.
- Edit files in the mirror, then publish only the changed files: Artifact
  publish with the canvas URL, `root: design/canvas`, `file_path` = one changed
  file's absolute path, `files` = the others by `project/...` path, and `null`
  for removed files. After every successful publish, set each sent file's line
  in the published record to its `git hash-object` hash (delete the line for a
  removed file). Outside a full sync, also set the version line to the version
  the publish returned. Changing a mirror file without publishing it is fine:
  the next Start publishes it.
- Before changing `canvas.json`, re-read it from the canvas (layouts move in the
  editor without changing other files).
- New explorations go where `CANVAS.md` says (usually a Staging section). Prefer
  low-fi artboards; full fidelity only for real candidates. When offering
  options, name every option in plain text, never only as buttons.
- Copy exact values from the application source; do not invent product data. Use
  bracketed placeholders for facts that are not known.
- Do not run Prettier on `.dc.html` files.
- Do not verify by rendering or measuring unless the user asks.
- Porting an approved artboard into the application follows "Porting canvas
  designs" in the project's `AGENTS.md`, not this skill.

## Wrap up (`/canvas wrap up`)

1. **Sync** as in Start steps 1 and 2, without reopening the canvas, so editor
   edits land in the repo and the canvas, the mirror and the published record
   agree.
2. Show `git status --short design/canvas`. Commit only if the user asks.
3. **Port brief.** If the session changed any artboard or the canvas stylesheet,
   write a concise brief for a worker agent. It tells the worker to follow
   "Porting canvas designs" in `AGENTS.md`, names each changed artboard, and
   covers what the Port brief entry in `CANVAS.md` lists. Mark unknowns
   (behavior, copy, data, ranges) as "to confirm" instead of guessing, and list
   dropped ideas as out of scope. Put the whole brief in one fenced `markdown`
   code block, after all other text, with nothing else inside it.
