# agent-context

These are my personal defaults for working with coding agents. I keep them here
so I can change a convention once and use it across my projects. If you're
borrowing this setup, read [general.md](general.md) first. It includes my
preferences for everything from Git to how often an agent should ask me
questions.

## How I Set It Up

I keep a local checkout so agents can read the guides offline and pick up
uncommitted changes.

```sh
git clone https://github.com/Lokua/agent-context.git ~/code/agent-context
```

I append the [Shared Development Standards](#shared-development-standards) to
each tool's global instructions, leaving any existing instructions in place.

- Codex uses `~/.codex/AGENTS.md`.
- Claude Code uses `~/.claude/CLAUDE.md`.
- Copilot uses `~/.copilot/copilot-instructions.md`.

In Claude Code I also put `@~/code/agent-context/CONTEXT.md` on its own line in
my global file to load the local guide at startup.

## Copy into a Project

I use the same standards in a project's `AGENTS.md` so contributors can follow
the conventions without my dotfiles. Keep project requirements and commands in
the project itself. If the project uses `CONTEXT.md`, put the standards there
and have `AGENTS.md` point to it.

For a new project, copy the [AGENTS.md starter](templates/AGENTS.md) to the
repository root and add your project-specific instructions and commands.

<a name="shared-development-standards"></a>

```markdown
## Shared Development Standards

For development tasks, follow Lokua's agent-context defaults. Project
instructions always take precedence.

1. Reuse any agent-context guides already loaded for this task.
2. Check for a local agent-context checkout at any path already specified in
   your instructions, then at `~/code/agent-context/`. If one exists, use it
   exclusively. Never contact GitHub for these guides, even to check for updates
   or fill in missing files.
3. Only if there's no local checkout, use the `main` branch of
   `https://github.com/Lokua/agent-context` with existing access.
4. Follow `CONTEXT.md` at the root of that checkout or repository. Resolve its
   links from the same source. If unavailable, mention it once and continue with
   the project's instructions.
```

[CONTEXT.md](CONTEXT.md) selects guides by task. To choose them explicitly, add
a line like this under the block.

```markdown
For this project, follow `frontend.md` and `css.md` from agent-context.
Also follow `react.md` when the change involves React.
```
