---
name: oa
description:
  Open the current project's existing local Open Artifacts design canvas
  immediately when the user types /oa or $oa. Leave /canvas to Claude's cloud
  workflow.
---

# Open the project canvas

Treat `/oa` alone as a request to display the canvas now. No setup questions,
design changes, sync, comment checks or session briefing.

1. Resolve `design/canvas/` from the current Git root (otherwise the current
   workspace). Read its `.artifact.json` and use the Open Artifacts tool
   `Artifact` with `action: "read"` and `url: "open-artifacts://artifact/<id>"`.
   Only use a design whose resolved root matches that exact directory. If the ID
   is missing or stale, use `action: "list", scope: "all", type: "design"` and
   match by directory. If no unique match exists, report the missing
   registration or ambiguity and stop. Never create or import a copy.
2. Show the editable canvas immediately. Prefer a native editable artifact view.
   Otherwise focus or open the returned `view_url` in a visible in-app browser.
   For loopback URLs prefer `localhost` over `127.0.0.1` in Codex to avoid stale
   offline pages. Keep the port, path and any page selection. If the host only
   offers inline previews, use Open Artifacts' `ShowArtifact` with the matched
   URL. In a terminal use `Artifact` with `action: "open"` and the matched URL
   to open the system browser.
3. Return just a short link to the editable canvas. If opening failed, say so
   and give the link if available. Leave further work to the next prompt.
