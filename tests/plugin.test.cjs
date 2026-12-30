const test = require('node:test')
const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const path = require('node:path')
const main = require.resolve('../plugins/package-dev/main.cjs')
const locate = require('../plugins/package-dev/locate.cjs')
const file = path.resolve('demo space', 'package.json')
const names = ['serve', 'dev', 'dev:alt', 'build', 'preview', 'test & check']
const scripts = Object.fromEntries(names.map(name => [name, 'echo example']))
const text = JSON.stringify({ scripts }, null, 2)
const open = { path: file, text }

function replay(events) {
  const frames = events.map(([method, data]) => {
    const params = method === 'terminalExited' ? data : { document: 1, revision: 1, ...data }
    const body = JSON.stringify({ jsonrpc: '2.0', method: 'winc/' + method, params })
    return 'Content-Length: ' + Buffer.byteLength(body) + '\r\n\r\n' + body
  })
  const output = execFileSync(process.execPath, [main], { input: frames.join(''), encoding: 'utf8' })
  return output.split(/Content-Length: (\d+)\r\n\r\n/).slice(1).reduce((messages, part, i, parts) => {
    if (i % 2) {
      assert.equal(Buffer.byteLength(part), Number(parts[i - 1]))
      messages.push(JSON.parse(part))
    }
    return messages
  }, [])
}

test('only direct script keys count, including escaped and duplicate names', () => {
  assert.deepEqual([...locate('{"dev":1,"scripts":{"de\\u0076":"x",\r\n"dev":"y","nested":{"x":"y"}}}')], [['dev', 2]])
  for (const input of ['{', '{}', 'null', '{"scripts":[]}', '{"scripts":{"bad":42}}']) {
    assert.equal(locate(input).size, 0)
  }
})

for (const remote of [null, { host: 'wsl=Ubuntu', path: '/demo space/前端/package.json' }]) {
  test(remote ? 'WSL script names and working directory' : 'local script names and working directory', () => {
    const events = [['documentOpened', { text, remote, path: remote ? null : file }]]
    names.forEach((name, i) => events.push(['decorationClicked', { line: i + 3, id: 'run-' + i }]))
    const [labels, ...runs] = replay(events)
    assert.equal(labels.method, 'winc/setDecorations')
    assert.deepEqual(labels.params.items.map(item => item.text), names.map(name => '▶ ' + name))
    assert.equal(runs.length, names.length)
    runs.forEach(({ method, params }, i) => {
      assert.equal(method, 'winc/openTerminal')
      assert.equal(params.argv.at(-1), names[i])
      if (remote) {
        assert.deepEqual(params.argv.slice(0, 5), ['wsl.exe', '--distribution', 'Ubuntu', '--cd', '/demo space/前端'])
        assert.equal(params.argv.at(-3), 'npm run -- "$1"')
      } else {
        assert.equal(params.cwd.path, path.dirname(file))
        assert.deepEqual(params.argv.slice(-3), ['run', '--', names[i]])
      }
    })
  })
}

test('same-line menu selects one script and ignores invalid clicks', () => {
  const click = { line: 1, id: 'run-0', item: 'script-2' }
  const [label, run, ...extra] = replay([
    ['documentOpened', { path: file, text: JSON.stringify({ scripts }) }],
    ['decorationClicked', { ...click, revision: 0 }],
    ['decorationClicked', { ...click, line: 2 }],
    ['decorationClicked', { ...click, item: 'unknown' }],
    ['decorationClicked', click], ['decorationClicked', click],
    ['documentClosed', {}], ['decorationClicked', click]
  ])
  assert.deepEqual(label.params.items[0].menu.map(item => item.title), names)
  assert.equal(run.params.argv.at(-1), 'dev:alt')
  assert.equal(extra.length, 0)
})

test('hide unsaved labels and restore correct lines after saving', () => {
  const point = { line: 1, column: 1 }
  const [before, editing, saved] = replay([
    ['documentOpened', open],
    ['documentChanged', { baseRevision: 1, revision: 2, modified: true,
      changes: [{ start: point, end: point, text: '\n' }] }],
    ['documentSaved', { revision: 2 }]
  ])
  assert.equal(before.params.items[0].line, 3)
  assert.deepEqual(editing.params.items, [])
  assert.equal(saved.params.items[0].line, 4)
})

test('ignore unrelated names and SSH documents', () => {
  assert.deepEqual(replay([
    ['documentOpened', { text, path: 'other.json' }],
    ['documentOpened', { text, remote: { host: 'example', path: '/package.json' } }]
  ]), [])
})

test('release 40 exited terminals, even after the package document closes', () => {
  const events = [['documentOpened', open]]
  for (let i = 0; i < 40; i++) {
    const n = i % names.length
    events.push(['decorationClicked', { line: n + 3, id: 'run-' + n }])
    if (i === 39) events.push(['documentClosed', {}])
    events.push(['terminalExited', { id: 501 + i, code: i % 2 }])
  }
  const [, ...requests] = replay(events)
  assert.equal(requests.length, 80)
  assert.equal(new Set(requests.map(r => r.id)).size, 80)
  for (let i = 0; i < 40; i++) {
    assert.equal(requests[i * 2].method, 'winc/openTerminal')
    const release = requests[i * 2 + 1]
    assert.equal(release.method, 'winc/releaseTerminal')
    assert.deepEqual(release.params, { id: 501 + i })
  }
})
