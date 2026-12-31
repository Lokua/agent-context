---
name: oa
description:
  Open the current project's local Open Artifacts design canvas on /oa or $oa.
  Register an existing canvas in place on first use. Leave /canvas to Claude.
---

# Open the project canvas

Keep the current project as the working directory. Resolve `<skill>` to the
directory containing this SKILL.md. Never create a copy.

1. Run `node <skill>/scripts/open.mjs --cached` in the sandbox. It reads local
   registration and version metadata only. Exit 2 means use step 3.
2. Open the returned URL immediately in a native editable view or visible in-app
   browser. Check only that browser's tabs. Reuse the matching tab and preserve
   its page selection. Verify the editor loaded. If the service is unreachable
   or the editor is missing, use step 3.
3. For recovery or first use, run `node <skill>/scripts/open.mjs` once with
   local service access (request normal execution permissions if sandboxed). It
   checks the editor, restarts an outdated service only if the editor is missing
   and no sessions are reported, and registers an existing canvas in place when
   needed. Open the returned URL as above, reloading a failed tab and preserving
   its page selection. Report unresolved errors and stop.

If only inline previews are available, call Open Artifacts' `ShowArtifact` with
`open-artifacts://artifact/<id>` using the ID from the URL's `/a/<id>` path. In
a terminal use the same ID with Open Artifacts' `Artifact` open action.

Return just the editor link. Mention any failure to open it. No briefing,
comment checks, cloud sync or design edits.
