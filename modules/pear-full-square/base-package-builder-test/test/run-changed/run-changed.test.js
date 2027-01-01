// external/run-changed, test/run-changed <file>..., on a stand-in package
// (stand-in.js) run as a package runs it: its full a script test passing and
// one failing on demand, its carried modules' unit tests (fixture/a; b
// importing it, c importing b by a subpath; d none of them), a test of
// another module's handler, a rule judged by a stand-in claude, first on the
// PATH, always PASS, each page it is asked about kept, and a dormant bag.
// What each changed file calls for, its report, its dry run, its input
// refused. Removed after.
import test, { hook } from 'brittle'
import { rmSync, readFileSync, readdirSync, existsSync, mkdirSync, chmodSync, symlinkSync } from 'bare-fs'
import { join } from 'bare-path'
import os from 'bare-os'
import { standIn, scripted, composite, put, indexed, main, bare, answerOf, bundled } from '../stand-in.js'

const { top, pkg } = await standIn('test-run-changed-')
const UNITS = 'stand-in/atomic/modules-units/units'
const JUDGED = 'stand-in/atomic/judged-rules/rule'
const OTHER = 'stand-in/atomic/other/checks'
const ONE = 'stand-in/atomic/own/one'
const TWO = 'stand-in/atomic/own/two'
scripted(pkg, ONE, "test('it passes', (t) => { t.pass() })")
scripted(pkg, TWO, "test('it passes', (t) => { t.pass() })")
scripted(pkg, 'stand-in/atomic/asleep/fails', "test('it fails', (t) => { t.fail('as it must') })")
put(pkg, 'test/stand-in/atomic/asleep/README.md', '# asleep\n\nAsleep.\n\n## Known issues\n\n- **Known issue**: dormant.\n')
put(pkg, `test/${UNITS}.json`, { handler: 'pear-full-square/base-package-builder-test/units', input: {} })
put(pkg, `test/${JUDGED}.json`, { handler: 'pear-full-square/base-package-builder-test/byAgent', input: { request: 'Does it?', examples: 'examples' } })
put(pkg, 'test/stand-in/atomic/judged-rules/examples/good-1.md', '# good\n')
put(pkg, `test/${OTHER}.json`, { handler: 'fixture/handlers/checks', input: {} })
const module = (name, code) => {
  put(pkg, `modules/fixture/${name}/package.json`, { name: `fixture-${name}`, type: 'module' })
  put(pkg, `modules/fixture/${name}/index.js`, code)
  put(pkg, `modules/fixture/${name}/test/own/own.test.js`, "import test from 'brittle'\ntest('its own', (t) => { t.pass() })\n")
  // found by its name, as its assembly links it
  symlinkSync(join('..', 'fixture', name), join(pkg, 'modules/node_modules', `fixture-${name}`))
}
module('a', 'export const a = 1\n')
module('b', 'export const b = 1\n')
put(pkg, 'modules/fixture/b/lib/deep.js', "export { a } from 'fixture-a'\n")
module('c', "export const c = async () => (await import('fixture-b/lib/deep.js')).a\n")
module('d', "// not fixture-a, nor one of a longer name\nimport 'fixture-a-not'\n")
put(pkg, 'modules/node_modules/fixture-a-not/package.json', { name: 'fixture-a-not', main: 'index.js' })
put(pkg, 'modules/node_modules/fixture-a-not/index.js', '')
put(pkg, 'modules/fixture/handlers/index.js', "import test from 'brittle'\nexport const checks = () => { test('it checks', (t) => { t.pass() }) }\n")
composite(pkg, 'stand-in', 'full', ['own', 'modules-units', 'other', 'judged-rules', 'asleep'])
indexed(pkg)
put(pkg, 'README.md', '# stand-in\n\nA stand-in.\n\n## Links\n\n- [docs](docs/)\n- [asleep](asleep/)\n- [a](modules/fixture/a/)\n')
put(pkg, 'docs/README.md', '# docs\n\nIts docs.\n')
put(pkg, 'asleep/README.md', '# asleep\n\nAsleep.\n\n## Known issues\n\n- **Known issue**: dormant.\n')
put(pkg, 'modules/fixture/a/README.md', '# a\n\nA module.\n')
put(pkg, 'unreached/README.md', '# unreached\n\nNo menu reaches it.\n')

// The stand-in claude, each request's heading kept, a file each.
const asked = join(top, 'asked')
mkdirSync(asked)
put(top, 'bin/claude', `#!/bin/sh\nsed -n 's/^The page to judge/judged/p' > "${asked}/$$"\necho PASS\n`)
chmodSync(join(top, 'bin', 'claude'), 0o755)
const env = { PATH: `${join(top, 'bin')}:${os.getEnv('PATH')}` }
const askedOf = () => { const out = readdirSync(asked).map(n => readFileSync(join(asked, n), 'utf8').trim()).sort(); rmSync(asked, { recursive: true }); mkdirSync(asked); return out }

// What changed files call for: its exit code, its units, its lines on what
// is left out, what the agent was asked about.
async function changed (...files) {
  const r = await main(pkg, ['test/run-changed', ...files], { env })
  const a = answerOf(r)
  return { code: r.code, outcome: a.message.split('\n')[0], units: a.attachments[0].value.units.map(u => u.unit), counts: a.attachments[0].value.units.map(u => u.tests.total), left: a.message.split('\n').filter(l => /^(Left out|Pages left out|Dormant): /.test(l)), asked: askedOf() }
}
const of = (...names) => names.map(n => `${UNITS}/fixture/${n}`)
const left = (...units) => units.map(u => `Left out: ${u}.`)
const PAGES_LEFT = `Pages left out: ${JUDGED}: README.md, docs/README.md.`
const ASLEEP = 'Dormant: stand-in/atomic/asleep, left out.'
const ALWAYS = [ONE, TWO]

test('nothing changed: the script tests alone, one of another handler with them, the rest left out, said', async (t) => {
  const r = await changed()
  t.alike([r.code, r.outcome, r.units], [0, 'Passed: test/run-changed, 3 units.', [...ALWAYS, OTHER]], 'every script test, and another module\'s')
  t.alike(r.left, [...left(...of('a', 'b', 'c', 'd'), JUDGED), PAGES_LEFT, ASLEEP], 'each unit left out, the judged test\'s pages, the dormant bag, a line each')
  t.alike(r.asked, [], 'no agent asked')
})

test('a module: changed, its unit tests and those of the modules importing it, one through another among them, the rest left out, said', async (t) => {
  let r = await changed('modules/fixture/a/index.js')
  t.alike([r.code, r.units], [0, [...ALWAYS, ...of('a', 'b', 'c'), OTHER]], 'its own, b\'s importing it, c\'s through b')
  t.alike(r.left.slice(0, 1), left(...of('d')), 'd, naming a longer name, left out')
  r = await changed('modules/fixture/b/lib/deep.js')
  t.alike(r.units, [...ALWAYS, ...of('b', 'c'), OTHER], 'one imported by c alone, by a subpath: b and c')
  r = await changed('modules/fixture/c/index.js', 'modules/README.md', 'modules/third-party.json')
  t.alike(r.units, [...ALWAYS, ...of('c'), OTHER], 'one nothing imports: itself; a file of no module, none')
})

test('a page: changed, judged alone, the examples not; a page under modules/ or dormant not judged', async (t) => {
  let r = await changed('docs/README.md')
  t.alike([r.code, r.units, r.asked, r.counts.at(-1)], [0, [...ALWAYS, OTHER, JUDGED], ['judged, docs/README.md:'], 1], 'asked once, its one test')
  t.alike(r.left, [...left(...of('a', 'b', 'c', 'd')), `Pages left out: ${JUDGED}: README.md.`, ASLEEP], 'the page not judged, said')
  r = await changed('docs/README.md', 'README.md')
  t.alike([r.asked, r.left.some(l => l.startsWith('Pages left out'))], [['judged, README.md:', 'judged, docs/README.md:'], false], 'both changed: both, none left out')
  r = await changed('asleep/README.md', 'unreached/README.md', 'modules/fixture/a/README.md')
  t.alike([r.units.includes(JUDGED), r.asked, r.units.includes(of('a')[0])], [false, [], true], 'dormant, unreached, a module\'s: none judged; the module\'s unit tests run')
})

test('a judged test\'s record or example: changed, the whole test judged', async (t) => {
  for (const file of [`test/${JUDGED}.json`, 'test/stand-in/atomic/judged-rules/examples/good-1.md', 'test/stand-in/atomic/judged-rules/examples/bad-9.md']) {
    const r = await changed(file, 'docs/README.md')
    t.alike([r.code, r.asked], [0, ['judged, README.md:', 'judged, docs/README.md:', 'judged:']], `${file.split('/').at(-1)}: the example and every page`)
    t.absent(r.left.some(l => l.includes(JUDGED)), 'nothing of it left out')
  }
})

test('a test\'s file: changed or not, every script test run', async (t) => {
  const r = await changed(`test/${ONE}.test.js`)
  t.alike(r.units, [...ALWAYS, OTHER], 'the one changed and the other')
})

test('a file removed: a module\'s, its tests run; a page\'s, nothing judged for it', async (t) => {
  let r = await changed('modules/fixture/a/gone.js', 'gone/README.md')
  t.alike([r.code, r.units, r.asked], [0, [...ALWAYS, ...of('a', 'b', 'c'), OTHER], []], 'the module\'s and its users\'; no page asked')
  r = await changed('modules/fixture/fixture-a-not/index.js')
  t.alike(r.units, [...ALWAYS, ...of('d'), OTHER], 'a module gone whole, its name its folder\'s: those importing it')
})

test('its report: named changed, the units left out not in it', async (t) => {
  const { entry, file } = await bundled(top, pkg, 'sources')
  const told = join(top, 'told')
  const r = await bare([file, 'test/run-changed', 'modules/fixture/c/index.js', 'docs/README.md'], { env: { ...env, HAICC_REPORT_FOLDER: told, HAICC_REPORT_CONTENT: entry.content } })
  const data = JSON.parse(readFileSync(join(told, 'test-reports', 'changed', 'changed.json'), 'utf8'))
  t.alike([r.code, data.set, data.ok, data.content, data.units.map(u => u.unit)], [0, 'changed', true, entry.content, [...ALWAYS, ...of('c'), OTHER, JUDGED]], 'from the bundle, in the folder told, its content, what ran')
  t.alike(askedOf(), ['judged, docs/README.md:'], 'the page given to its unit from the bundle too')
  scripted(pkg, TWO, "test('it fails', (t) => { t.fail('as it must') })")
  const failed = await changed()
  t.alike([failed.code, failed.outcome, existsSync(join(pkg, 'test-reports', 'changed', 'changed.md'))], [1, 'Failed: test/run-changed, 1 of 3 units.', true], 'from the package, failing: not ok, written')
  scripted(pkg, TWO, "test('it passes', (t) => { t.pass() })")
  await changed()
  t.absent(existsSync(join(pkg, 'test-reports', 'changed')), 'passing: removed')
})

test('a dry run: what it would run and leave out, nothing run or written; its input refused', async (t) => {
  const r = await main(pkg, ['test/run-changed', 'docs/README.md', 'modules/fixture/c/index.js', '--dry-run'], { env })
  t.alike([r.code, answerOf(r).message.split('\n')], [0, [
    'Dry run: test/run-changed, 5 units, nothing run.',
    ...[...ALWAYS, ...of('c'), OTHER, JUDGED].map(u => `Unit: ${u}`), '  Page: docs/README.md',
    ...left(...of('a', 'b', 'd')), `Pages left out: ${JUDGED}: README.md.`, ASLEEP
  ]], 'its units, the page given, what is left out')
  t.alike([askedOf(), existsSync(join(pkg, 'test-reports', 'changed'))], [[], false], 'nothing asked, nothing written')
  for (const file of ['/docs/README.md', '../README.md', 'docs/']) {
    const w = await main(pkg, ['test/run-changed', file, '--dry-run'], { env })
    t.alike([w.code, answerOf(w).message], [1, `Refused: test/run-changed, not a path from the package's top: ${file}.`], `${file}: refused`)
  }
  rmSync(join(pkg, 'test/stand-in/composite/full'), { recursive: true })
  indexed(pkg)
  t.is(answerOf(await main(pkg, ['test/run-changed', '--dry-run'], { env })).message, 'Refused: test/run-changed, the package has no full.', 'a package without full: refused')
})

hook('the scratch folder removed', () => { rmSync(top, { recursive: true, force: true }) })
