// external/script, a test's handler, on a stand-in package (stand-in.js):
// its record's file run in the unit's own process, bare main.js
// /test/<record path>, a file of its bag's and a carried module's; its
// input refused; a dry run. Removed after.
import test, { hook } from 'brittle'
import { rmSync } from 'bare-fs'
import { script } from '../../index.js'
import { standIn, scripted, put, indexed, main, standInExec, SCRIPT } from '../stand-in.js'

const { top, pkg } = await standIn('test-script-')
scripted(pkg, 'stand-in/atomic/own/local', "test('a local test', (t) => { t.pass('it holds') })\ntest('another', (t) => { t.pass() })")
put(pkg, 'modules/fixture/held/validate/held.test.js', "import test from 'brittle'\ntest('a carried module\\'s', (t) => { t.pass() })\n")
put(pkg, 'test/stand-in/atomic/own/carried.json', { handler: SCRIPT, input: { file: 'modules/fixture/held/validate/held.test.js' } })
put(pkg, 'test/stand-in/atomic/own/missing.json', { handler: SCRIPT, input: { file: 'test/stand-in/atomic/own/missing.test.js' } })
indexed(pkg)

test('its file run in the unit\'s own process: its tests run as it loads, brittle\'s report its result; a carried module\'s file alike', async (t) => {
  let r = await main(pkg, ['/test/stand-in/atomic/own/local'])
  t.is(r.code, 0, 'exit 0')
  t.ok(r.out.includes('# tests = 2/2 pass'), 'its tests, brittle\'s summary')
  r = await main(pkg, ['/test/stand-in/atomic/own/carried'])
  t.alike([r.code, r.out.includes('# tests = 1/1 pass')], [0, true], 'a carried module\'s file: run where the package has it')
})

test('its input refused: no file, a file the package has not; thrown, its unit failed', async (t) => {
  await t.exception(() => script(standInExec(), { input: {}, flags: {} }), /Refused: script, its input \{ file \}/, 'no file: refused')
  await t.exception(() => script(standInExec(), { input: { file: 'nowhere.test.js' }, flags: {} }), /Refused: script, .*nowhere\.test\.js/, 'not the package\'s: refused')
  const r = await main(pkg, ['test/run', 'stand-in/atomic/own/missing'])
  t.alike([r.code, r.out.length > 0 && JSON.parse(r.out.at(-1)).ok], [1, false], 'its unit: failed, no test ran')
})

test('a dry run: the file said, nothing run', async (t) => {
  const exec = standInExec()
  t.is(await script(exec, { input: { file: 'package.json' }, flags: { 'dry-run': true } }), 'Dry run: package.json to run, nothing run.', 'said')
  t.alike(exec.entries.map(e => [e.level, e.event]), [['info', 'dryRun']], 'logged, nothing loaded')
})

hook('the scratch folder removed', () => { rmSync(top, { recursive: true, force: true }) })
