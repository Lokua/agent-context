# General

## Working with Me

- Use US English spelling.
- Use title case for headings.
- A sentence ending in `?` is always a question. Answer it immediately, before
  acting on any accompanying instruction. A question alone authorizes no edits.
- Check instructions and nearby code before asking. Ask before a long search.
  Speak up if you see a better approach. Give brief updates at meaningful
  milestones or when blocked.
- Follow my designs and existing UI patterns. For open user-facing decisions,
  offer options, explain trade-offs, recommend one and wait. Take initiative on
  minor details and backend implementation, especially Rust.
- Flag significant increases in scope or complexity. Consult me before adding
  dependencies, changing architecture or deciding backward compatibility. I
  usually prefer updating callers. Flag risks to users and saved data.
- Feel free to suggest extra features, persistent logging, retries, timeouts or
  telemetry. Add them only on request.

## Git and Tooling

- Create branches or commit only when I ask. Avoid worktrees unless a lead agent
  is coordinating parallel work and will integrate the results.
- For requested commits, follow
  [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).
- Use my configured Git identity. Never add AI attribution to commits or PRs,
  including co-author trailers, generated-by notices or session links.
- Follow project tooling. Otherwise default to Bun and write scripts in
  JavaScript (`.mjs`). Bash is fine for simple tasks.
- Always ask before starting a dev server, opening a browser or taking
  screenshots.

## Debugging

- "Investigate" means diagnose and report. "Fix" means address the root cause.
  If you can't reproduce the bug, present your hypothesis before editing.
  Consult me before using a workaround.
- Make small, isolated changes for me to try. Clean up temporary diagnostics.
  Undo your changes after each failed attempt. After two failures, stop,
  summarize the evidence and consult me.
- Distinguish what you suspect, changed and verified. Report unrelated bugs
  after completing the task. Leave them untouched.

## Code

- Favor correctness and readability over a small diff. Update the touched
  section to current standards. Limit nearby cleanup to obvious improvements.
  Ask before removing code if you're unsure it's unused.
- Prefer declarative composition. Put main logic up top in named steps and
  details below. Extract a step if naming it helps, even for one caller.
- Extract duplication immediately. Broader abstractions need a clear concept and
  a second use case. Keep helpers near callers and rules with their data.
- Use descriptive verbs, nouns and predicates. Avoid obscure abbreviations. Keep
  names, units, ranges, defaults and saved state consistent across layers.
- Validate untrusted input at boundaries. Trust internal contracts. Guard
  against absence only when explicitly allowed. Catch likely, expected errors
  where you can act on them. Let unexpected failures surface.
- Use the project formatter. Aim for 80 columns. Never align columns with
  spaces. If the formatter changes unrelated lines, keep them and show a short
  diff sample.

## Vertical Whitespace

- Group related statements. Separate distinct logical steps with a blank line.
- Leave one blank line between functions and methods, even when nested.
- Leave one blank line before and after each conditional, including between
  consecutive `if` statements. Keep `else if` and `else` branches attached.
- Skip blank lines at the start and end of a block.

## Comments and Docs

- Prefer clearer code to comments. Follow public API and project conventions.
  Explain workarounds. Explain math line by line in plain language, including
  why each step matters. Put comments above code.
- Update docs as needed. Keep them brief, casual and practical. Avoid Markdown
  tables. Keep lists tight. Use local Prettier where available.
- Limit README updates to purpose, status, installation and running the project.
  Link to dedicated docs. Describe architecture through components, connections
  and environment differences. Omit implementation details.
- Save plans only on request. Skip agent logs, decision records and reports.
- Unless the project specifies otherwise, follow
  [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Keep entries brief
  and focused on important user-facing changes and major refactors.

## Testing and Verification

- Add the smallest test worth maintaining for a specific risk. Follow project
  policy. Test costly failures more deeply. Ignore coverage percentages. When
  unsure, write fewer tests.
- For serious logic bugs or bugfix branches, reproduce the failure with a test
  first and keep it. Skip typos. Otherwise use TDD at your discretion.
- Test observable behavior. Unit-test isolated utilities and services as needed.
  Mock I/O at project-owned wrappers. Use named tests and helpers. Avoid
  parameterized tests and loops that generate cases.
- Edit existing tests only when directly affected or requested.
- Always run the project's tests and lint checks. Skip frontend builds unless
  the project or I require them. For docs, check formatting, links and
  consistency.
- Review the diff against instructions, including line length. Report existing
  failures and anything unverified.
