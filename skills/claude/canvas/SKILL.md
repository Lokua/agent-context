---
name: canvas
description: >-
  Start or wrap up a design session on the current project's Claude Design
  canvas, configured in design/canvas/CANVAS.md. Opens the canvas, syncs it with
  the repo mirror in design/canvas/, loads the .dc.html format rules, and reads
  comments sent to Claude. Use at the start of any design task in a project with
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
to the canvas. Create it on the first publish if it does not exist.

## Start (default)

Do these in order, then report in two or three lines and wait for the task.

1. **Open** the canvas for the user: Artifact `open` with the canvas URL.
2. **Sync.** Artifact `read` the URL (no `path`; every publish needs it first in
   the session). Then Artifact `read` with `paths` = every `project/*` file from
   a `list` with `scope: "files"`, and `out_dir` set to a scratchpad folder
   (never into the repo). For each file, compare three `git hash-object` hashes:
   canvas (the scratch copy), repo (the mirror file) and published (its line in
   the published record).
   - **Canvas = repo:** in sync. Add the published line if it is missing.
   - **Canvas = published:** the canvas is behind. Publish the repo copy (see
     Working) without asking. Repo files missing from the canvas are published
     the same way.
   - **Repo = published:** the canvas has editor edits. Copy the scratch copy
     into the mirror and update the record without asking.
   - **No published line:** if the canvas hash is in the mirror file's git
     history (`git rev-parse <commit>:design/canvas/project/<file>` for each
     commit in `git log --format=%H -- design/canvas/project/<file>`), the
     canvas is behind: publish without asking. Otherwise treat it as all three
     differing.
   - **All three differ:** both sides changed. Publish nothing for that file.
     Run `git diff --no-index` between the mirror and the scratch copy, and in
     the report describe concretely what the canvas changed and what the repo
     changed, recommend one, and ask. Never ask without saying what differs.

   Canvas files missing from the repo are editor additions: copy them in.

3. **Rules.** Artifact `read` with `paths`: `SKILL.md` and
   `artifact-type/reference/format.md`. Follow them for every edit, including
   that a publish refused over someone's newer edit means re-read that file and
   redo the change.
4. **Comments.** Read comments sent to Claude with the ArtifactComments tool and
   list only open ones in the report. Never mention resolved threads.

## Working

- Edit files in the mirror, then publish only the changed files: Artifact
  publish with the canvas URL, `root: design/canvas`, `file_path` = one changed
  file's absolute path, `files` = the others by `project/...` path, and `null`
  for removed files. After every successful publish, set each sent file's line
  in the published record to its `git hash-object` hash (delete the line for a
  removed file). Changing a mirror file without publishing it is fine: the next
  Start publishes it.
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

1. **Sync** exactly as in Start, so editor edits land in the repo and the
   canvas, the mirror and the published record agree.
2. Show `git status --short design/canvas`. Commit only if the user asks.
3. **Port brief.** If the session changed any artboard or the canvas stylesheet,
   write a concise brief for a worker agent. It tells the worker to follow
   "Porting canvas designs" in `AGENTS.md`, names each changed artboard, and
   covers what the Port brief entry in `CANVAS.md` lists. Mark unknowns
   (behavior, copy, data, ranges) as "to confirm" instead of guessing, and list
   dropped ideas as out of scope. Put the whole brief in one fenced `markdown`
   code block, after all other text, with nothing else inside it.
