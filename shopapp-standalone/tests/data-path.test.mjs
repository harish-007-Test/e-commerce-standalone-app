import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const testDir = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(testDir, '..')
const dbSource = fs.readFileSync(path.join(projectRoot, 'server/lib/db.js'), 'utf8')

assert.match(
  dbSource,
  /fileURLToPath\(import\.meta\.url\)/,
  'server/lib/db.js should resolve store.json relative to its own file, not process.cwd()'
)

assert.doesNotMatch(
  dbSource,
  /path\.resolve\(['"]server\/data['"]\)/,
  'server/lib/db.js must not use process.cwd()-relative server/data path'
)
