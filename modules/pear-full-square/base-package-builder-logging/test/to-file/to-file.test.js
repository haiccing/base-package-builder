// toFile: entries in a file, whole and in time.
import test from 'brittle'
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'bare-fs'
import { join } from 'bare-path'
import { tmpdir } from 'bare-os'
import { spawn } from 'bare-subprocess'
import { fileURLToPath } from 'bare-url'
import { log, attach, toFile } from '../../index.js'

const writer = fileURLToPath(new URL('./writer.js', import.meta.url))

function folder (t) {
  const dir = mkdtempSync(join(tmpdir(), 'to-file-'))
  t.teardown(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}
const run = (path, who, count) => new Promise(resolve => {
  spawn(Bare.argv[0], [writer, path, who, String(count)], { stdio: ['ignore', 'inherit', 'inherit'] }).on('exit', resolve)
})
// Each line parsed: one broken throws.
const entries = path => readFileSync(path, 'utf8').trimEnd().split('\n').map(line => JSON.parse(line))
const numbers = count => Array.from({ length: count }, (_, i) => i)

test('toFile: a line an entry', (t) => {
  const path = join(folder(t), 'log.jsonl')
  writeFileSync(path, '{"there":true}\n')
  const write = toFile(path)
  write({ n: 1, text: 'two\nlines' })
  write({ n: 2 })
  t.is(readFileSync(path, 'utf8'), '{"there":true}\n{"n":1,"text":"two\\nlines"}\n{"n":2}\n')
})

test('toFile: a file that cannot be opened', (t) => {
  const path = join(folder(t), 'none', 'log.jsonl')
  const write = toFile(path)
  t.is(write({ n: 1 }), undefined, 'a processor that does nothing')
  attach('headline', write)
  t.is(log({ n: 1 }), undefined)
})

test('toFile: a process that exits at once', async (t) => {
  const path = join(folder(t), 'log.jsonl')
  t.is(await run(path, 'a', 200), 0)
  t.alike(entries(path).map(e => e.i), numbers(200), 'every entry there')
})

test('toFile: several processes on one file', async (t) => {
  const path = join(folder(t), 'log.jsonl')
  const all = ['a', 'b', 'c', 'd']
  t.alike(await Promise.all(all.map(who => run(path, who, 200))), [0, 0, 0, 0])
  const there = entries(path)
  t.is(there.length, 800, 'none lost')
  for (const who of all) t.alike(there.filter(e => e.who === who).map(e => e.i), numbers(200))
})
