const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const path = require('node:path')
const file = path.resolve(__dirname, '../plugins/package-dev/.winc-bin/package-dev')
const body = JSON.stringify({
  jsonrpc: '2.0', method: 'winc/documentOpened',
  params: { document: 1, revision: 1, path: '/demo/package.json', text: '{"scripts":{"dev":"vite"}}' }
})
const input = 'Content-Length: ' + Buffer.byteLength(body) + '\r\n\r\n' + body
const reply = execFileSync(file, [], { input, encoding: 'utf8', timeout: 10000 })
assert.equal(JSON.parse(reply.split('\r\n\r\n')[1]).params.items[0].text, '▶ dev')
