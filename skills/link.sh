#!/usr/bin/env bash
# Symlink skills into each agent's global skills directory.
#
#   skills/shared/<name>/SKILL.md   linked into every agent
#   skills/<agent>/<name>/SKILL.md  linked into that agent only
#
# Each skill gets its own symlink, so files the agents manage themselves stay
# untouched. Links into this repo that no longer resolve are removed. Safe to
# rerun after adding, renaming or deleting a skill.
set -euo pipefail
shopt -s nullglob

root="$(cd "$(dirname "$0")" && pwd)"

# agent:global skills directory
targets=(
  "claude:$HOME/.claude/skills"
  "codex:$HOME/.codex/skills"
)

for target in "${targets[@]}"; do
  agent="${target%%:*}"
  dest="${target#*:}"
  mkdir -p "$dest"

  # Prune dangling links that point into this repo.
  for link in "$dest"/*; do
    if [[ -L "$link" && ! -e "$link" && "$(readlink "$link")" == "$root"/* ]]; then
      rm "$link"
      echo "$agent: removed $(basename "$link")"
    fi
  done

  for src in "$root/shared"/*/ "$root/$agent"/*/; do
    [[ -f "$src/SKILL.md" ]] || continue
    src="${src%/}"
    name="$(basename "$src")"
    link="$dest/$name"
    if [[ -e "$link" && ! -L "$link" ]]; then
      echo "$agent: skipped $name ($link exists and is not a symlink)" >&2
      continue
    fi
    ln -sfn "$src" "$link"
    echo "$agent: linked $name"
  done
done
