// Writes the list of files to keep offline, and a version made from their contents, into sw.js: npm run offline
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
const root = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, root))
const files = ['index.html', 'manifest.json', ...['src', 'data', 'vendor', 'icons'].flatMap(d => readdirSync(new URL(d, root)).filter(f => !f.startsWith('.')).sort().map(f => d + '/' + f))]
const h = createHash('sha1'); for (const f of files) h.update(f).update(read(f))
export const old = read('sw.js') + '', fresh = old.replace(/^const VERSION = .*$/m, `const VERSION = '${h.digest('hex').slice(0, 10)}', FILES = ${JSON.stringify(files.map(f => f === 'index.html' ? './' : f))}`)
if (process.argv[1]?.endsWith('offline.js')) writeFileSync(new URL('sw.js', root), fresh)
