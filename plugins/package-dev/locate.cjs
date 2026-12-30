// Decode keys but retain their source lines. The last duplicate key wins.
function scriptLines(text) {
  const found = new Map()
  let pkg
  try { pkg = JSON.parse(text) } catch { return found }
  if (!pkg?.scripts || typeof pkg.scripts !== 'object' || Array.isArray(pkg.scripts)) return found
  let depth = 0, scripts = false, line = 1
  const tokens = /"(?:\\.|[^"\\])*"|[{}\[\]\n]/g
  for (const token of text.matchAll(tokens)) {
    const value = token[0]
    if (value === '\n') line++
    else if (value === '{' || value === '[') depth++
    else if (value === '}' || value === ']') depth--
    else if (depth <= 2 && /^\s*:/.test(text.slice(token.index + value.length))) {
      const name = JSON.parse(value)
      if (depth === 1) {
        scripts = name === 'scripts'
        if (scripts) found.clear()
      } else if (scripts && name && !name.includes('\0') && typeof pkg.scripts[name] === 'string') {
        found.set(name, line)
      }
    }
  }
  return found
}
module.exports = scriptLines
