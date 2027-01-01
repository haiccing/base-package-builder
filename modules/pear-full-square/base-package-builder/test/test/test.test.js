// external/test, package/test: stand-in packages in a stand-in root
// (stand-in.js), pre-released into a sources folder of its own through the
// handler with a stand-in exec, in a process of its own (handler.js: the
// unit lines of the runs it starts kept off this test's output), the
// running platform the host:
// haiccing/ok, its full composite a bag of one test that passes;
// haiccing/fails, one that fails; haiccing/breaks, one that ends the run it
// is in when BREAKS is in the environment, the bundle it runs from kept
// first; haiccing/changes, its full its own test and its two modules' unit
// tests; haiccing/bad, an action's record malformed; each carrying the test module, the test protocol's folders
// as its base update gives them (stand-in.js). Its answer and steps, its
// report written then current, --force, a run not passed, one broken off, a
// changed run against a release, one without, a dry run, its boundary.
// Removed after.
import test, { hook } from 'brittle'
import { readFileSync, rmSync, existsSync, mkdirSync, symlinkSync } from 'bare-fs'
import Bundle from 'bare-bundle'
import { join, dirname } from 'bare-path'
import { fileURLToPath } from 'bare-url'
import { spawnSync } from 'bare-subprocess'
import os from 'bare-os'
import { standIn, put, platform, withDispatcher, withTestProtocol, TEST_MODULE } from '../stand-in.js'

const driver = fileURLToPath(new URL('handler.js', import.meta.url))
const { root } = standIn('test-')
const out = join(root, 'sources')
// each its own test, test/<family>/atomic/<bag>/<test>.json, a script
// record, its file beside it, brittle by path from the package's
// modules/node_modules; its full composite the bag
const brittle = ['..', '..', '..', '..', 'modules', 'node_modules', 'brittle', 'index.js'].join('/')
// a stand-in package carrying the test module, its dispatcher/ and the test protocol's folders
const standInPackage = name => {
  put(root, `haiccing/${name}/package.json`, { name, type: 'module', modules: [TEST_MODULE] })
  withTestProtocol(root, withDispatcher(join(root, 'haiccing', name)))
}
// the run a test is in ended, its parent, the bundle it runs from kept first
const BREAKS = `if (os.hasEnv('BREAKS')) { copyFileSync(os.getEnv('SOURCES') + '/haiccing/breaks.bundle', '${join(root, 'ran.bundle')}'); os.kill(os.ppid(), 'SIGKILL') } t.pass()`
for (const [name, assert] of [['ok', 't.pass()'], ['fails', "t.fail('it fails')"], ['breaks', BREAKS], ['changes', 't.pass()']]) {
  standInPackage(name)
  put(root, `haiccing/${name}/test/${name}/composite/full/members.json`, { bags: ['own'] })
  put(root, `haiccing/${name}/test/${name}/atomic/own/own.json`, { handler: `${TEST_MODULE}/script`, input: { file: `test/${name}/atomic/own/own.test.js` } })
  put(root, `haiccing/${name}/test/${name}/atomic/own/own.test.js`, `import test from '${brittle}'\n${name === 'breaks' ? `import os from '${brittle.replace('brittle', 'bare-os')}'\nimport { copyFileSync } from '${brittle.replace('brittle', 'bare-fs')}'\n` : ''}test('its own', (t) => { ${assert} })\n`)
}
// haiccing/changes: two modules of the root with unit tests, a unit each
const MODULES = ['pear-full-square/fixture-one', 'pear-full-square/fixture-two']
const moduleTest = (m, assert) => put(root, `${m}/test/own/own.test.js`, `import test from 'brittle'\ntest('its own', (t) => { ${assert} })\n`)
for (const m of MODULES) {
  put(root, `${m}/package.json`, { name: m.split('/')[1], type: 'module', main: 'index.js' })
  put(root, `${m}/index.js`, 'export const one = 1\n')
  moduleTest(m, 't.pass()')
}
const top = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
put(root, 'package.json', { ...top, workspaces: [...top.workspaces, ...MODULES] })
put(root, 'haiccing/changes/package.json', { name: 'changes', type: 'module', modules: [TEST_MODULE, ...MODULES] })
put(root, 'haiccing/changes/test/changes/atomic/modules-units/units.json', { handler: `${TEST_MODULE}/units`, input: {} })
put(root, 'haiccing/changes/test/changes/composite/full/members.json', { bags: ['own', 'modules-units'] })
put(root, 'tmp/README.md', '')
standInPackage('bad')
put(root, 'haiccing/bad/protocols/x/y/action.json', {})
const folder = name => join(root, 'haiccing', name)
const form = (args, flags = {}) => ({ protocol: 'package', action: 'test', uri: ['.'], args, flags: { root, out, hosts: platform, ...flags } })
// The handler run on a form, in its own process: { answer, entries }; what
// it threw, thrown here. env: added to its environment.
function preRelease (f, env = {}) {
  const r = spawnSync(os.execPath(), [driver, JSON.stringify(f)], { env: { ...Object.fromEntries(os.getEnvKeys().map(k => [k, os.getEnv(k)])), ...env }, stdio: ['ignore', 'pipe', 'pipe'] })
  const said = JSON.parse(r.stdout.toString().trim().split('\n').at(-1))
  if (said.error) throw new Error(said.error)
  return said
}
// a run to be broken off, what it leaves of its instance in the root
const broken = { BREAKS: '1', TMPDIR: join(root, 'tmp') }
const run = (names, flags, env) => preRelease(form(names.map(folder), flags), env)
const reportFile = (at, set) => join(at, 'test-reports', set, `${set}.json`)
const reportIn = (at, set = 'full') => JSON.parse(readFileSync(reportFile(at, set), 'utf8'))
const entryOf = name => JSON.parse(readFileSync(join(out, 'haiccing', 'manifest.json'), 'utf8')).packages[`haiccing/${name}`]

test('written: its full composite run from its bundle, its report passed, its content the manifest entry\'s; its steps', (t) => {
  const { answer, entries } = run(['ok'])
  t.alike(answer.split('\n'), ['Pre-released: 1 package, passed.', 'haiccing/ok: written, passed.'], 'the outcome first, a line a package')
  const report = JSON.parse(readFileSync(join(folder('ok'), 'test-reports', 'full', 'full.json'), 'utf8'))
  t.ok(report.ok, 'its report: passed')
  t.is(report.content, entryOf('ok').content, 'its content the manifest entry\'s')
  t.alike(entries.map(e => [e.level, e.event]), [['verbose', 'read'], ['verbose', 'package'], ['info', 'passed']], 'its steps, its outcome at info')
})

test('again: current, nothing run; --force: written again', (t) => {
  t.is(run(['ok']).answer.split('\n')[1], 'haiccing/ok: current, passed.', 'current')
  t.is(run(['ok'], { force: true }).answer.split('\n')[1], 'haiccing/ok: written, passed.', '--force: written')
})

test('a run not passed: not ok, exit 1, its answer message as it is, a line each named by the package, logged at error; written, not passed', (t) => {
  const { answer, entries } = run(['ok', 'fails'])
  t.is(answer.ok, false, 'not ok')
  const said = answer.message.split('\n')
  t.is(said[0], 'Pre-released: 2 packages, 1 not passed.', 'the outcome first')
  t.is(said[1], 'haiccing/ok: current, passed.', 'the one current')
  t.is(said[2], 'haiccing/fails: written, not passed.', 'the other written, not passed')
  t.is(said[3], 'haiccing/fails: test/run-bag full: Failed: test/run-bag full, 1 of 1 unit.', 'its answer message\'s first line')
  t.ok(said[4].startsWith('haiccing/fails: fails/atomic/own/own: its own'), 'its failure line')
  t.alike(entries.filter(e => e.level === 'error').map(e => e.line), said.slice(3), 'logged at error, the same lines')
  t.absent(JSON.parse(readFileSync(join(folder('fails'), 'test-reports', 'full', 'full.json'), 'utf8')).ok, 'its report: not passed')
  const r = spawnSync(os.execPath(), [join(dirname(driver), '..', '..', 'package-test.js'), folder('fails'), `--root=${root}`, `--out=${out}`, `--hosts=${platform}`], { stdio: ['ignore', 'pipe', 'pipe'] })
  t.alike([r.status, JSON.parse(r.stdout.toString()).ok], [1, false], 'its script: exit 1')
})

test('broken off: not ok, said; forced, no passed report left, in the package nor in its bundle', (t) => {
  const held = file => Bundle.from(readFileSync(file)).exists('/test-reports/full/full.json')
  const bundle = join(out, 'haiccing', 'breaks.bundle')
  t.is(run(['breaks']).answer.split('\n')[1], 'haiccing/breaks: written, passed.', 'passed first')
  t.ok(held(bundle), 'its report in its bundle')
  const { answer, entries } = run(['breaks'], { force: true }, broken)
  const why = 'haiccing/breaks: test/run-bag full: no answer: the run broke off'
  t.alike(answer, { ok: false, message: ['Pre-released: 1 package, 1 not passed.', 'haiccing/breaks: written, not passed.', why].join('\n') }, 'not ok, said')
  t.alike(entries.filter(e => e.level === 'error').map(e => e.line), [why], 'logged at error')
  t.alike([existsSync(reportFile(folder('breaks'), 'full')), held(bundle)], [false, false], 'none left')
  t.absent(held(join(root, 'ran.bundle')), 'nor in the bundle it ran from: removed before it was bundled')
})

test('a changed run: what the changes since the release call for run, its report in the sources folder naming the bundle\'s content, the package\'s own left as it was, what was left out named', (t) => {
  const release = join(root, 'release')
  const reports = join(out, 'reports', 'haiccing', 'changes')
  const UNITS = 'changes/atomic/modules-units/units'
  run(['changes'], { out: release })
  const own = readFileSync(reportFile(folder('changes'), 'full'), 'utf8')
  const changedRun = (flags, env) => run(['changes'], { changed: release, ...flags }, env).answer
  t.alike(changedRun().split('\n'), ['Pre-released: 1 package, passed.', 'haiccing/changes: current, passed.'], 'nothing changed, its full report current: nothing run')
  const script = spawnSync(os.execPath(), [join(dirname(driver), '..', '..', 'package-test.js'), folder('changes'), `--root=${root}`, `--out=${out}`, `--hosts=${platform}`, `--changed=${release}`], { stdio: ['ignore', 'pipe', 'pipe'] })
  const line = JSON.parse(script.stdout.toString())
  t.alike([script.status, line.set, line.report], [0, 'full', 'current'], 'its line: full, current')
  const LEFT = ['haiccing/changes: Left out: changes/atomic/modules-units/units/pear-full-square/fixture-two.']
  put(root, `${MODULES[0]}/index.js`, 'export const one = 2\n')
  t.alike(changedRun().split('\n'), ['Pre-released: 1 package, passed.', 'haiccing/changes: written, passed.', 'haiccing/changes: test/run-changed: Passed: test/run-changed, 2 units.', ...LEFT], 'passed, what was left out named')
  const report = reportIn(reports, 'changed')
  t.alike([report.package, report.set, report.ok, report.units.map(u => u.unit)], ['haiccing/changes', 'changed', true, ['changes/atomic/own/own', `${UNITS}/${MODULES[0]}`]], 'its report: its own test and the changed module\'s')
  t.is(report.content, entryOf('changes').content, 'the bundle\'s content')
  t.alike([readFileSync(reportFile(folder('changes'), 'full'), 'utf8') === own, existsSync(join(folder('changes'), 'test-reports', 'changed'))], [true, false], 'the package\'s own as it was, no other in it')
  t.is(changedRun().split('\n')[1], 'haiccing/changes: written, passed.', 'again: run again, no changed report current')
  changedRun({ force: true })
  t.is(readFileSync(reportFile(folder('changes'), 'full'), 'utf8'), own, 'forced: the package\'s own left too')
  moduleTest(MODULES[0], "t.fail('it fails')")
  const failed = changedRun()
  t.alike([failed.ok, failed.message.split('\n')[1], failed.message.includes(`haiccing/changes: ${UNITS}/${MODULES[0]}: its own | it fails`), reportIn(reports, 'changed').ok], [false, 'haiccing/changes: written, not passed.', true, false], 'one failing: not ok, its failure said, its report not passed')
  t.is(changedRun().ok, false, 'again: failing again')
  t.is(readFileSync(reportFile(folder('changes'), 'full'), 'utf8'), own, 'the package\'s own left')
})

test('a changed run broken off: not ok, said, no report of it left, the package\'s own left', (t) => {
  const release = join(root, 'release')
  run(['breaks'], { out: release })
  const own = reportIn(folder('breaks'))
  put(root, 'haiccing/breaks/notes.md', 'changed\n')
  const reports = join(out, 'reports', 'haiccing', 'breaks')
  t.is(run(['breaks'], { changed: release }).answer.split('\n')[1], 'haiccing/breaks: written, passed.', 'passed first')
  // its assembly refused, so the run never starts: its earlier report gone by then
  const record = join(folder('breaks'), 'protocols/x/y/action.json')
  for (const force of [false, true]) {
    t.ok(existsSync(reportFile(reports, 'changed')), 'an earlier report')
    put(root, 'haiccing/breaks/protocols/x/y/action.json', {})
    t.exception(() => run(['breaks'], { changed: release, force }), /the handler mapping refused/, 'refused before it is bundled')
    t.absent(existsSync(reportFile(reports, 'changed')), `${force ? 'forced' : 'not forced'}: removed before it was bundled`)
    rmSync(join(record, '..', '..'), { recursive: true })
    run(['breaks'], { changed: release })
  }
  const { answer } = run(['breaks'], { changed: release, force: true }, broken)
  t.alike([answer.ok, answer.message.split('\n').at(-1)], [false, 'haiccing/breaks: test/run-changed: no answer: the run broke off'], 'not ok, said')
  t.alike([existsSync(reportFile(reports, 'changed')), reportIn(folder('breaks'))], [false, own], 'none of it left, the package\'s own as it was')
})

test('a changed run without a release: run in full, said, its report in the package', (t) => {
  const none = join(root, 'empty')
  mkdirSync(none)
  put(root, 'haiccing/ok/notes.md', 'changed\n')
  t.alike(run(['ok'], { changed: none }).answer.split('\n'), ['Pre-released: 1 package, passed.', 'haiccing/ok: written, passed.', `haiccing/ok: not released in ${none}, in full.`], 'passed, said')
  t.alike([reportIn(folder('ok')).content, existsSync(join(out, 'reports', 'haiccing', 'ok'))], [entryOf('ok').content, false], 'its full report, in the package')
})

test('a dry run: what it would do, said, nothing written', (t) => {
  const dry = join(root, 'dry')
  put(root, 'dry/package.json', { name: 'dry', type: 'module', modules: [] })
  withDispatcher(dry)
  t.alike(preRelease(form([dry], { 'dry-run': true })).answer.split('\n'), [`Dry run: 1 package to assemble and bundle into ${out}, each full composite run from its bundle unless its report is current, nothing written.`, `Package: ${root.split('/').pop()}/dry`], 'said, its organisation its folder\'s')
  const release = join(root, 'empty')
  t.alike(preRelease(form([dry], { 'dry-run': true, changed: release })).answer.split('\n'), [`Dry run: 1 package to assemble and bundle into ${out}, what changed in each since its release in ${release} run from its bundle unless its report is current, nothing written.`, `Package: ${root.split('/').pop()}/dry`, `${root.split('/').pop()}/dry: not released in ${release}, in full.`], 'a changed run\'s: said, without a release too')
  t.absent(existsSync(join(dry, 'modules')) || existsSync(join(dry, 'main.js')), 'nothing written')
})

test('its boundary: not a package, not a root, none given, refused; a release folder not there, the one written to, or without the bundle it lists, refused; a mapping refused by its assembly, thrown, nothing written', (t) => {
  t.exception(() => run(['none']), /Refused: .*none, not a package\./, 'not a package')
  t.exception(() => preRelease(form([folder('ok')], { root: join(root, 'none') })), /Refused: .*none, not a root\./, 'not a root')
  t.exception(() => preRelease(form([])), /usage: test <package folder>\.\.\./, 'none given')
  t.exception(() => run(['ok'], { changed: true }), /usage: test <package folder>\.\.\./, '--changed without its folder')
  const against = (changed, more) => () => run(['breaks'], { changed, ...more })
  t.exception(against(join(root, 'none')), /Refused: .*none, no release folder there\./, 'a release folder not there')
  const before = entryOf('breaks')
  const written = /Refused: .*, the release folder is the one written to\./
  t.exception(against(out), written, 'the one written to')
  t.exception(against(`${root}/release/../sources`, { out: undefined }), written, 'the default one written to, by another path')
  symlinkSync(out, join(root, 'linked'))
  t.exception(against(join(root, 'linked')), written, 'by a link')
  t.alike(entryOf('breaks'), before, 'nothing bundled')
  rmSync(join(root, 'release/haiccing/breaks.bundle'))
  t.exception(against(join(root, 'release')), /Refused: .*release, it lists haiccing\/breaks, its bundle not there\./, 'without the bundle it lists')
  t.exception(() => run(['bad']), /^Error: the handler mapping refused: protocols\/x\/y\/action\.json: no input/, 'its mapping refused, an action\'s record named')
  t.absent(existsSync(join(folder('bad'), 'modules')), 'its modules/ not written')
})

hook('removed', () => rmSync(root, { recursive: true, force: true }))
