import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, join } from 'node:path'

function projectRoot() {
  const git = spawnSync('git', ['rev-parse', '--show-toplevel'], {
    encoding: 'utf8',
  })

  return realpathSync(git.status === 0 ? git.stdout.trimEnd() : process.cwd())
}

function findCli() {
  const codex = process.env.CODEX_HOME || join(homedir(), '.codex')
  const claude = process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude')
  const homes = process.env.CLAUDECODE ? [claude, codex] : [codex, claude]

  for (const home of homes) {
    const cache = join(home, 'plugins/cache/open-artifacts/open-artifacts')

    if (!existsSync(cache)) {
      continue
    }

    const versions = readdirSync(cache).sort((a, b) =>
      b.localeCompare(a, 'en', {
        numeric: true,
      }),
    )

    for (const version of versions) {
      const cli = join(
        cache,
        version,
        'skills/open-artifacts/scripts/open-artifacts.mjs',
      )

      if (existsSync(cli)) {
        return [process.execPath, cli]
      }
    }
  }

  return ['open-artifacts']
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

function artifact(root, request) {
  const [command, ...args] = findCli()
  const result = spawnSync(
    command,
    [...args, 'artifact', JSON.stringify(request)],
    {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
      timeout: 30000,
    },
  )

  if (result.error) {
    throw result.error
  }

  const output = result.stdout.trim() || result.stderr.trim()

  if (!output.startsWith('{')) {
    throw new Error(output.split('\n')[0] || 'No response from Open Artifacts')
  }

  const data = JSON.parse(output)

  if (result.status !== 0 || data.error) {
    throw new Error(data.error?.message || 'Open Artifacts failed')
  }

  return data
}

function resolveCanvas(root, folder) {
  const manifest = join(folder, 'project/canvas.json')
  const marker = join(folder, '.artifact.json')

  if (!existsSync(manifest) || realpathSync(manifest) !== manifest) {
    throw new Error('Expected a local canvas at ' + manifest)
  }

  const { artifacts, total } = artifact(root, {
    action: 'list',
    scope: 'all',
    type: 'design',
  })
  const matches = artifacts.filter((item) => item.root === folder)

  if (matches.length > 1 || total > artifacts.length) {
    throw new Error('Cannot identify a unique registration for ' + folder)
  }

  if (matches.length === 1) {
    return matches[0]
  }

  if (existsSync(marker)) {
    throw new Error('Check the unrecognized registration at ' + marker)
  }

  const canvas = readJson(manifest)
  const hasBoards = canvas?.boards && typeof canvas.boards === 'object'

  if (!hasBoards || !Array.isArray(canvas.pages)) {
    throw new Error('Invalid design canvas at ' + manifest)
  }

  // An explicit folder and no files register the existing design in place.
  return artifact(root, {
    action: 'publish',
    type_url: 'open-artifacts://type/design',
    title: canvas.title?.trim() || basename(root),
    folder,
    open: 'never',
  })
}

try {
  const root = projectRoot()
  const folder = join(root, 'design/canvas')
  const result = resolveCanvas(root, folder)

  if (result.root !== folder) {
    throw new Error('Open Artifacts returned a different canvas')
  }

  const url = new URL(result.view_url)

  if (!['127.0.0.1', 'localhost'].includes(url.hostname)) {
    throw new Error('Expected a local Open Artifacts URL')
  }

  url.hostname = 'localhost'
  console.log(url.href)
} catch (error) {
  console.error('oa: ' + error.message)
  process.exitCode = 1
}
