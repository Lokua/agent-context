# Changelog

## 2027-01-02

### Changed

- Made Title Case for headings a general practice and applied it across the
  agent-context guides.

## 2026-12-31

### Changed

- The shared `oa` skill opens registered canvases from local metadata and can
  recover a missing editor after a plugin update when the service is idle.

## 2026-12-30

### Added

- React components follow a folder hierarchy that matches the layout, with one
  component per file. Each starts as a single file and becomes a folder when it
  needs its own parts. Generic design system components live in
  `src/components/`.

### Changed

- Moved the React guidelines into `react.md` so agents load them only for
  React work.

## 2026-12-29

### Added

- The shared `oa` skill opens the current project's local Open Artifacts canvas
  in Claude Code and Codex. A shared script registers an existing
  `design/canvas/` in place on first use and returns only the editor URL to the
  agent.

### Fixed

- The Claude Canvas skill opens the canvas in the app's Artifacts pane again
  after a Claude Code update removed the tool it used. It never falls back to
  the embedded browser, which asked for a new sign-in.

## 2026-12-22

### Changed

- The Claude Canvas skill skips sync when the live canvas version and local
  files match the published record. During a full sync, it skips downloads for
  files whose hashes match the local copies. It loads the canvas format rules
  before the first edit in a session.
- Clarified when frontend callbacks should use implicit returns, block bodies,
  or direct function references.

## 2026-12-21

### Added

- Added setup instructions for using a local checkout with Codex, Claude Code,
  and Copilot, plus an `AGENTS.md` starter for new projects.

## 2026-12-20

### Added

- Added support for shared and agent-specific skills, with `skills/link.sh` to
  install them as symlinks.
- Added the Claude Canvas skill to sync a design canvas with its local project
  mirror and surface open comments.
- Added vertical whitespace conventions for code and nested CSS rules, plus
  naming conventions for callbacks passed to `useEffect` and `useCallback`.
- Adopted Conventional Commits and Keep a Changelog as defaults.

## 2026-12-19

### Added

- Added the initial agent context and guides for general development, frontend,
  CSS, and Rust. The general guide specifies US English and Git attribution
  preferences.
