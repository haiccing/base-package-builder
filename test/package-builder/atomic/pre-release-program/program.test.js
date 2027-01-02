// The package's own test of its pre-release: package/test run as a process,
// through the package's dispatcher, as a person runs it, over stand-in
// packages in a stand-in root made here (README.md beside it), into a
// sources folder of its own, the running platform the host.
import test, { hook } from '../../../../modules/node_modules/brittle/index.js'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync, symlinkSync } from '../../../../modules/node_modules/bare-fs/index.js'
import os from '../../../../modules/node_modules/bare-os/index.js'
import { join, dirname } from '../../../../modules/node_modules/bare-path/index.js'
import { fileURLToPath } from '../../../../modules/node_modules/bare-url/index.js'
import { spawn } from '../../../../modules/node_modules/bare-subprocess/index.js'
import { copy } from '../../../../modules/pear-full-square/base-package-builder/index.js'

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..')
const platform = `${os.platform()}-${os.arch()}`

// A stand-in root: its package.json, its one workspace the test module, the
// package's copy without its own tests (they import the builder's module,
// which the stand-ins do not carry), its assemble.platforms the running platform; its
// node_modules a link to the package's own; haiccing/ok, its full composite
// a bag of one test that passes, and haiccing/fails, one that fails; a
// sources folder. Each stand-in package carrying the test module, its
// dispatcher/ and the test protocol's action folders the package's, as its
// base update gives them.
const TEST_MODULE = 'pear-full-square/base-package-builder-test'
const root = mkdtempSync(join(os.tmpdir(), 'package-builder-pre-release-'))
const out = join(root, 'sources')
const put = (f, v) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), typeof v === 'string' ? v : JSON.stringify(v, null, 2) + '\n') }
put('package.json', { workspaces: [TEST_MODULE], assemble: { platforms: [platform] } })
symlinkSync(join(pkg, 'modules', 'node_modules'), join(root, 'node_modules'))
copy(join(pkg, 'modules', TEST_MODULE), join(root, TEST_MODULE), { skip: r => r === 'test' })
for (const [name, assert] of [['ok', 't.pass()'], ['fails', "t.fail('it fails')"]]) {
  put(`haiccing/${name}/test/${name}/composite/full/members.json`, { bags: ['own'] })
  put(`haiccing/${name}/test/${name}/atomic/own/own.json`, { handler: `${TEST_MODULE}/script`, input: { file: `test/${name}/atomic/own/own.test.js` } })
  put(`haiccing/${name}/test/${name}/atomic/own/own.test.js`, `import test from '../../../../modules/node_modules/brittle/index.js'\ntest('its own', (t) => { ${assert} })\n`)
}
// haiccing/no-full: no full composite, its test/run-bag full no such bag.
// haiccing/bad-record: an action's record with none of its fields.
put('haiccing/bad-record/protocols/bundle/x/action.json', {})
for (const name of ['ok', 'fails', 'no-full', 'bad-record']) {
  put(`haiccing/${name}/package.json`, { name, type: 'module', modules: [TEST_MODULE] })
  copy(join(pkg, 'dispatcher'), join(root, 'haiccing', name, 'dispatcher'))
  copy(join(pkg, 'protocols', 'test'), join(root, 'haiccing', name, 'protocols', 'test'))
}

// package/test through the package's dispatcher, a process: bare main.js
// package/test <package folder> <flag>...; what it printed, its answer last
// on standard output, what it said on standard error, its exit code.
function preRelease (name, ...more) {
  const args = [join(root, 'haiccing', name), `--root=${root}`, `--out=${out}`, `--hosts=${platform}`, ...more]
  return new Promise(resolve => {
    const child = spawn(os.execPath(), [join(pkg, 'main.js'), 'package/test', ...args], { cwd: os.tmpdir(), stdio: ['ignore', 'pipe', 'pipe'] })
    let o = ''
    let e = ''
    child.stdout.on('data', d => { o += d })
    child.stderr.on('data', d => { e += d })
    child.on('close', code => {
      const lines = o.split('\n').filter(Boolean)
      resolve({ code, lines, answer: JSON.parse(lines.at(-1) ?? 'null'), err: e })
    })
  })
}
// A package's full report, as data; whether an answer's message has a line;
// a package's manifest entry.
const reportOf = name => JSON.parse(readFileSync(join(root, 'haiccing', name, 'test-reports', 'full', 'full.json'), 'utf8'))
const says = (r, line) => r.answer.message.split('\n').includes(line)
const entryOf = name => JSON.parse(readFileSync(join(out, 'haiccing', 'manifest.json'), 'utf8')).packages[`haiccing/${name}`]

test('pre-release: built, its full composite run from its bundle, the report written and ok, its content the manifest entry\'s', async (t) => {
  const r = await preRelease('ok')
  t.is(r.code, 0, 'exit 0')
  t.is(r.lines.length, 1, 'one line, its answer')
  t.alike([r.answer.target, r.answer.ok], ['package/test', true], 'the answer: ok')
  t.ok(says(r, 'haiccing/ok: written, passed.'), 'written, passed')
  const report = reportOf('ok')
  t.ok(report.ok, 'the report: passed')
  t.alike(report.units.map(u => u.unit), ['ok/atomic/own/own'], 'its units, the composite\'s, each by its record\'s path')
  t.is(report.content, entryOf('ok').content, 'its content the manifest entry\'s')
  t.ok(existsSync(join(root, 'haiccing', 'ok', 'test-reports', 'full', 'full.md')), 'the report to read beside it')
})

test('pre-release again: current, nothing run; --force: run again', async (t) => {
  const again = await preRelease('ok')
  t.is(again.code, 0, 'exit 0')
  t.ok(says(again, 'haiccing/ok: current, passed.'), 'current, nothing run')
  const forced = await preRelease('ok', '--force')
  t.is(forced.code, 0, '--force: exit 0')
  t.ok(says(forced, 'haiccing/ok: written, passed.'), '--force: written')
})

test('a failing unit: the report written, not ok, the unit said, exit 1', async (t) => {
  const r = await preRelease('fails')
  t.is(r.code, 1, 'exit 1')
  t.is(r.answer.ok, false, 'the answer: not ok')
  t.ok(says(r, 'haiccing/fails: written, not passed.'), 'written, not passed')
  t.is(reportOf('fails').ok, false, 'the report: not passed')
  const unit = 'haiccing/fails: fails/atomic/own/own: its own'
  t.ok(r.answer.message.includes(unit) && r.err.includes(unit), 'the failing unit and its test, in the answer and on stderr')
})

test('no full composite: no such bag, the report written, not ok, the answer said, exit 1', async (t) => {
  const r = await preRelease('no-full')
  t.is(r.code, 1, 'exit 1')
  t.is(r.answer.ok, false, 'the answer: not ok')
  t.ok(says(r, 'haiccing/no-full: written, not passed.'), 'written, not passed')
  t.is(reportOf('no-full').ok, false, 'the report: not passed')
  const why = 'haiccing/no-full: test/run-bag full: No such bag: full (test/run-bag takes '
  t.ok(r.answer.message.includes(why) && r.err.includes(why), 'why, in the answer and on stderr')
})

test('a malformed record: refused by its assembly, named, no stack, nothing written, exit 1', async (t) => {
  const r = await preRelease('bad-record')
  t.is(r.code, 1, 'exit 1')
  t.is(r.lines.length, 1, 'one line, its answer')
  t.alike([r.answer.ok, r.answer.message], [false, 'the handler mapping refused: protocols/bundle/x/action.json: no input, output, handler, build, runtime'], 'the record and what is wrong, no stack')
  t.is(r.err.trim(), '', 'nothing on stderr')
  t.absent(existsSync(join(root, 'haiccing', 'bad-record', 'modules')), 'its modules/ not written')
})

hook('the stand-in root removed', () => { rmSync(root, { recursive: true, force: true }) })
