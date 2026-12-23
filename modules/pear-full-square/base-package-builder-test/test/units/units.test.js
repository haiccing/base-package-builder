// external/units, a test's handler, on a stand-in package (stand-in.js):
// the modules it carries, a unit a module with unit tests, named <record's
// path>/<org>/<module>, each run in its own process, bare main.js
// /test/<unit>; its dry run; a module not carried, or without unit tests,
// refused. Removed after.
import test, { hook } from 'brittle'
import { rmSync } from 'bare-fs'
import { units } from '../../index.js'
import { standIn, put, indexed, main, answerOf, standInExec } from '../stand-in.js'

const { top, pkg } = await standIn('test-units-')
const brittle = "import test from 'brittle'\n"
put(pkg, 'modules/fixture/with-tests/test/own/own.test.js', `${brittle}test('its own', (t) => { t.pass() })\n`)
put(pkg, 'modules/fixture/with-tests/test/other/named-differently.test.js', `${brittle}test('named differently', (t) => { t.pass() })\n`)
put(pkg, 'modules/fixture/with-tests/test/flat.test.js', `${brittle}test('flat', (t) => { t.fail('flat in test/') })\n`)
put(pkg, 'modules/fixture/with-tests/test/other/deeper/deeper.test.js', `${brittle}test('deeper', (t) => { t.fail('deeper') })\n`)
put(pkg, 'modules/fixture/no-tests/index.js', 'export const x = 1\n')
put(pkg, 'test/stand-in/atomic/modules-units/units.json', { handler: 'pear-full-square/base-package-builder-test/units', input: {} })
indexed(pkg)
const UNITS = 'stand-in/atomic/modules-units/units'

test('a unit a carried module with unit tests, named <record\'s path>/<org>/<module>; its test/*/*.test.js, not flat in test/ nor deeper', async (t) => {
  const r = await main(pkg, ['test/run-bag', 'modules-units', '--dry-run'])
  t.alike(answerOf(r).attachments[0].value, [`${UNITS}/fixture/with-tests`], 'its units: the module with unit tests alone')
  const ran = await main(pkg, ['test/run-bag', 'modules-units'])
  const report = answerOf(ran).attachments[0].value
  t.alike([ran.code, report.units.map(u => [u.unit, u.ok, u.tests])], [0, [[`${UNITS}/fixture/with-tests`, true, { passed: 2, total: 2 }]]], 'run, its own process: its tests in folders, one named differently; flat and deeper ones not')
})

test('its dry run: the units it would run, said', async (t) => {
  const said = (await units(standInExec(), { uri: [UNITS], input: {}, args: [], flags: { 'dry-run': true } })).split('\n')
  t.ok(/^Dry run: \d+ units, a module each, nothing run\.$/.test(said[0]), 'the outcome first')
  t.ok(said.slice(1).every(l => l.startsWith(`Unit: ${UNITS}/`)), 'a unit a line, by its name')
})

test('refused: a module not carried, or without unit tests; its unit failed', async (t) => {
  await t.exception(() => units(standInExec(), { uri: [UNITS], input: {}, args: ['fixture/nowhere'], flags: {} }), /Refused: units, fixture\/nowhere: not a carried module with unit tests/, 'not carried: refused')
  const r = await main(pkg, [`/test/${UNITS}/fixture/no-tests`])
  t.not(r.code, 0, 'without unit tests: its unit failed')
  t.ok(r.err.some(l => l.includes('Refused: units, fixture/no-tests')), 'said')
})

hook('the scratch folder removed', () => { rmSync(top, { recursive: true, force: true }) })
