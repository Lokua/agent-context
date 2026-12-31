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

function compareVersions(a, b) {
  return a.localeCompare(b, 'en', {
    numeric: true,
  })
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

    const versions = readdirSync(cache).sort(compareVersions).reverse()

    for (const version of versions) {
      const skill = join(cache, version, 'skills/open-artifacts')
      const cli = join(skill, 'scripts/open-artifacts.mjs')

      if (existsSync(cli)) {
        return {
          command: process.execPath,
          args: [cli],
          version,
          editor: join(
            skill,
            'vendor/artifact-types/design/artifact-type.json',
          ),
        }
      }
    }
  }

  return {
    command: 'open-artifacts',
    args: [],
  }
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

function run(root, ...operation) {
  const { command, args } = cli
  const result = spawnSync(command, [...args, ...operation], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
    timeout: 30000,
  })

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

function artifact(root, request) {
  return run(root, 'artifact', JSON.stringify(request))
}

function ensureEditor(root) {
  function hasEditor() {
    const { types } = artifact(root, {
      action: 'list',
      scope: 'types',
    })

    return types.some((type) => type.id === 'design')
  }

  if (hasEditor()) {
    return
  }

  // An update can remove the running service's bundled editors from disk.
  const status = run(root, 'daemon', 'status')
  const release = /^\d+\.\d+\.\d+$/
  const canUpgrade =
    status.running === true &&
    release.test(cli.version) &&
    release.test(status.version) &&
    compareVersions(cli.version, status.version) > 0 &&
    existsSync(cli.editor)

  if (!canUpgrade) {
    throw new Error('The local Open Artifacts canvas editor is unavailable')
  }

  if (!Array.isArray(status.sessions) || status.sessions.length > 0) {
    throw new Error(
      'Cannot safely restart Open Artifacts. Check active sessions.',
    )
  }

  run(root, 'daemon', 'stop')

  // Listing types starts the updated service and verifies the repair.
  if (!hasEditor()) {
    throw new Error('The canvas editor is still unavailable after restart')
  }
}

function cachedEditor(folder, marker) {
  const home =
    process.env.OPEN_ARTIFACTS_HOME ||
    process.env.OPEN_ARTIFACT_HOME ||
    join(homedir(), '.agents/open-artifacts')
  const { id, type } = readJson(marker)

  if (type !== 'design' || !/^art_[a-zA-Z0-9_-]+$/.test(id)) {
    return
  }

  const entry = readJson(join(home, 'artifacts', id + '.json'))
  const registered =
    entry.id === id && entry.type === type && entry.root === folder

  if (!registered) {
    return
  }

  const { version, port } = readJson(join(home, 'daemon.json'))
  const current =
    cli.version && cli.version === version && existsSync(cli.editor)
  const validPort = Number.isInteger(port) && port > 0 && port <= 65535

  if (current && validPort) {
    return 'http://localhost:' + port + '/a/' + id
  }
}

function resolveCanvas(root, folder) {
  const manifest = join(folder, 'project/canvas.json')
  const marker = join(folder, '.artifact.json')

  if (!existsSync(manifest) || realpathSync(manifest) !== manifest) {
    throw new Error('Expected a local canvas at ' + manifest)
  }

  if (cached) {
    return cachedEditor(folder, marker)
  }

  ensureEditor(root)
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
    return matches[0].view_url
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
  const result = artifact(root, {
    action: 'publish',
    type_url: 'open-artifacts://type/design',
    title: canvas.title?.trim() || basename(root),
    folder,
    open: 'never',
  })

  if (result.root !== folder) {
    throw new Error('Open Artifacts returned a different canvas')
  }

  return result.view_url
}

const cached = process.argv[2] === '--cached'
let cli

try {
  cli = findCli()
  const root = projectRoot()
  const folder = join(root, 'design/canvas')
  const result = resolveCanvas(root, folder)

  if (cached && !result) {
    process.exit(2)
  }

  const url = new URL(result)

  if (!['127.0.0.1', 'localhost'].includes(url.hostname)) {
    throw new Error('Expected a local Open Artifacts URL')
  }

  url.hostname = 'localhost'
  console.log(url.href)
} catch (error) {
  if (cached && (error.code === 'ENOENT' || error instanceof SyntaxError)) {
    process.exit(2)
  }

  console.error('oa: ' + error.message)
  process.exitCode = 1
}
