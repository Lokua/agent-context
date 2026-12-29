---
name: oa
description:
  Open the current project's local Open Artifacts design canvas on /oa or $oa.
  Register an existing canvas in place on first use. Leave /canvas to Claude.
---

# Open the project canvas

Run `node <skill>/scripts/open.mjs` from the current project. Resolve `<skill>`
to the directory containing this SKILL.md. Keep the project as the working
directory. The script prints only the editor URL. It needs access to the local
Open Artifacts service. If sandboxed, request normal execution permissions for
this command. Report any unresolved error and stop. Never create a copy.

Open the URL immediately in a native editable view or a visible in-app browser.
Reuse the matching tab and preserve its page selection. If only inline previews
are available, call Open Artifacts' `ShowArtifact` with
`open-artifacts://artifact/<id>` using the ID from the URL's `/a/<id>` path. In
a terminal use the same ID with Open Artifacts' `Artifact` open action.

Return just the editor link. Mention any failure to open it. No briefing,
comment checks, cloud sync or design edits.
