const path = require('node:path')
const scriptLines = require('./locate.cjs')
const documents = new Map()
let nextId = 1

function send(method, params, id) {
  const body = JSON.stringify({ jsonrpc: '2.0', method, params, id })
  process.stdout.write('Content-Length: ' + Buffer.byteLength(body) + '\r\n\r\n' + body)
}

function offset(text, point) {
  let i = 0
  for (let row = 1; row < point.line; row++) {
    i = text.indexOf('\n', i) + 1
    if (!i) throw Error('Invalid line')
  }
  for (let col = 1; col < point.column; col++) {
    if (i >= text.length || text[i] === '\n') throw Error('Invalid column')
    i += text.codePointAt(i) > 65535 ? 2 : 1
  }
  return i
}

function render(doc) {
  const { document, revision, modified, text } = doc
  doc.actions = new Map()
  const items = []
  const rows = new Map()
  if (!modified) for (const [name, line] of scriptLines(text)) {
    if (!rows.has(line)) rows.set(line, [])
    rows.get(line).push(name)
  }
  for (const [line, names] of rows) {
    // Winc allows at most 32 choices per decoration.
    for (let start = 0; start < names.length; start += 32) {
      const group = names.slice(start, start + 32)
      const id = 'run-' + items.length
      const item = { line, id, color: 'accent' }
      const choices = new Map()
      if (group.length === 1) {
        item.text = '▶ ' + group[0]
        item.tooltip = 'npm run ' + group[0]
        choices.set(undefined, group[0])
      } else {
        item.text = '▶ 运行 (' + group.length + ')'
        item.menu = group.map((name, index) => {
          const key = 'script-' + index
          choices.set(key, name)
          return { id: key, title: name }
        })
      }
      doc.actions.set(id, { line, choices })
      items.push(item)
    }
  }
  send('winc/setDecorations', { document, revision, items })
}

function receive({ method, params: p, error }) {
  if (error) console.error(error.message)
  if (!p) return
  // Exit notifications belong to the plugin process, not an open document.
  if (method === 'winc/terminalExited') {
    if (Number.isSafeInteger(p.id) && p.id > 0) {
      send('winc/releaseTerminal', { id: p.id }, nextId++)
    }
    return
  }
  const doc = documents.get(p.document)
  if (method === 'winc/documentOpened') {
    if (p.remote) {
      const {host, path: file} = p.remote
      if (!/^wsl=[a-zA-Z0-9_][a-zA-Z0-9_.-]*$/.test(host) ||
          !file?.startsWith('/') || path.posix.basename(file) !== 'package.json') return
      p.distro = host.slice(4)
    } else if (!p.path || path.basename(p.path) !== 'package.json') return
    documents.set(p.document, p)
    render(p)
  } else if (!doc) return
  else if (method === 'winc/documentClosed') documents.delete(p.document)
  else if (method === 'winc/documentChanged') {
    if (typeof p.text === 'string') doc.text = p.text
    else if (p.baseRevision === doc.revision && doc.text != null) {
      for (const change of p.changes) {
        const start = offset(doc.text, change.start)
        const end = offset(doc.text, change.end)
        doc.text = doc.text.slice(0, start) + change.text + doc.text.slice(end)
      }
    } else doc.text = null
    doc.revision = p.revision
    doc.modified = p.modified && doc.saved !== p.revision
    render(doc)
  } else if (method === 'winc/documentSaved') {
    doc.saved = p.revision
    if (doc.revision === p.revision) {
      doc.modified = false
      render(doc)
    }
  } else if (method === 'winc/decorationClicked' && doc.revision === p.revision) {
    const action = doc.actions.get(p.id)
    if (!action || action.line !== p.line) return
    const name = action.choices.get(p.item ?? undefined)
    if (!name) return
    const now = Date.now()
    if (name === doc.lastName && now - doc.lastClick < 800) return
    doc.lastName = name
    doc.lastClick = now
    // Winc 0.4.0 requires a local terminal cwd. Pass the Linux directory to
    // wsl.exe as a separate argument, never as part of the shell command.
    const argv = doc.distro
      ? ['wsl.exe', '--distribution', doc.distro, '--cd', path.posix.dirname(doc.remote.path),
          '--exec', 'bash', '-ic', 'npm run -- "$1"', 'package-dev', name]
      : process.platform === 'win32'
      ? ['node', path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js'),
          'run', '--', name] : ['npm', 'run', '--', name]
    send('winc/openTerminal', {
      argv, cwd: { path: doc.distro ? __dirname : path.dirname(doc.path) },
      title: (doc.distro ? 'WSL · ' : '') + 'npm run ' + name, show: true
    }, nextId++)
  }
}

// Winc uses byte-counted JSON-RPC frames. A chunk may split a UTF-8 character.
let buffer = Buffer.alloc(0)
process.stdin.on('data', chunk => {
  buffer = Buffer.concat([buffer, chunk])
  while (true) {
    const split = buffer.indexOf('\r\n\r\n')
    if (split < 0) return
    const length = /^Content-Length:\s*(\d+)/im.exec(buffer.toString('ascii', 0, split))
    if (!length) throw Error('Missing Content-Length')
    const end = split + 4 + Number(length[1])
    if (buffer.length < end) return
    const body = buffer.toString('utf8', split + 4, end)
    buffer = buffer.subarray(end)
    try { receive(JSON.parse(body)) } catch (err) { console.error(err.message) }
  }
})
