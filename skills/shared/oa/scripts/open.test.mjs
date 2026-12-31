import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('./open.mjs', import.meta.url))
const editor = 'http://localhost:4800/a/art_demo'

test('restores a missing editor after an upgrade before returning the URL', (t) => {
  const project = fixture(t)
  const result = project.open()
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout.trim(), editor)
  assert.equal(project.version(), '0.43.1')
})

test('leaves a service with active sessions running', (t) => {
  const project = fixture(t, ['active'])
  const result = project.open()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /session/)
  assert.equal(project.version(), '0.42.0')
})

test('resolves a healthy registration without launching the CLI', (t) => {
  const project = fixture(t, [], '0.43.1')
  project.disableCli()
  const result = project.open('--cached')
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout.trim(), editor)
})

test('declines stale metadata when the plugin has updated', (t) => {
  const project = fixture(t)
  const result = project.open('--cached')
  assert.equal(result.status, 2)
  assert.equal(result.stdout, '')
  assert.equal(project.version(), '0.42.0')
})

function fixture(t, sessions = [], version = '0.42.0') {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'oa-')))
  t.after(() => {
    rmSync(root, {
      recursive: true,
    })
  })

  const cli = join(
    root,
    'plugins/cache/open-artifacts/open-artifacts/0.43.1',
    'skills/open-artifacts/scripts/open-artifacts.mjs',
  )
  const daemon = join(root, 'daemon.json')
  const folder = join(root, 'design/canvas')
  const marker = {
    id: 'art_demo',
    type: 'design',
  }

  function save(path, data) {
    mkdirSync(dirname(path), {
      recursive: true,
    })
    writeFileSync(path, JSON.stringify(data))
  }

  save(join(folder, 'project/canvas.json'), {})
  save(join(folder, '.artifact.json'), marker)
  save(join(root, 'artifacts/art_demo.json'), {
    ...marker,
    root: folder,
    view_url: editor,
  })
  save(daemon, {
    running: true,
    pid: process.pid,
    version,
    sessions,
    port: 4800,
  })
  save(
    join(dirname(cli), '../vendor/artifact-types/design/artifact-type.json'),
    {},
  )
  save(cli, null)
  writeFileSync(
    cli,
    `
    import { readFileSync, writeFileSync } from 'node:fs'
    const read = path => JSON.parse(readFileSync(path))
    const state = read('daemon.json')
    const [command, arg] = process.argv.slice(2)
    if (command === 'daemon' && arg === 'stop') {
      state.version = '0.43.1'
      writeFileSync('daemon.json', JSON.stringify(state))
      console.log(JSON.stringify({ stopped: state.pid }))
    } else if (command === 'daemon') {
      console.log(JSON.stringify(state))
    } else if (JSON.parse(arg).scope === 'types') {
      const types = state.version === '0.43.1' ? [{ id: 'design' }] : []
      console.log(JSON.stringify({ types }))
    } else {
      console.log(JSON.stringify({ artifacts: [read('artifacts/art_demo.json')], total: 1 }))
    }
  `,
  )

  return {
    open(...args) {
      return spawnSync(process.execPath, [script, ...args], {
        cwd: root,
        encoding: 'utf8',
        env: {
          ...process.env,
          CODEX_HOME: root,
          CLAUDE_CONFIG_DIR: root,
          OPEN_ARTIFACTS_HOME: root,
          GIT_CEILING_DIRECTORIES: dirname(root),
        },
      })
    },
    version: () => JSON.parse(readFileSync(daemon)).version,
    disableCli() {
      writeFileSync(cli, 'process.exit(1)')
    },
  }
}
