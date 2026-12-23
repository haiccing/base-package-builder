// external/run, test/run <URI>, and the run's report (lib/run.js), on a
// stand-in package (stand-in.js) run as a package runs it: its bags in
// test/stand-in/, own passing, broken each of the failures, release
// skipped without a running mrepo. Its units each their own process, its
// report from the package on failure, from its bundle as told; every
// failure in it, a skipped test not one. Removed after.
import test, { hook } from 'brittle'
import { rmSync, readFileSync, readdirSync, existsSync, mkdirSync } from 'bare-fs'
import { join } from 'bare-path'
import { render } from '../../lib/report.js'
import { standIn, scripted, put, indexed, main, bare, answerOf, bundled } from '../stand-in.js'

const { top, pkg } = await standIn('test-run-')
scripted(pkg, 'stand-in/atomic/own/passes', "test('it passes', (t) => { t.pass() })")
scripted(pkg, 'stand-in/atomic/broken/fails', "test('it fails', (t) => { t.fail('as it must') })")
scripted(pkg, 'stand-in/atomic/broken/thrower', "test('it throws', () => { throw new Error('it threw') })")
scripted(pkg, 'stand-in/atomic/broken/unasserted', "test('it checks nothing', () => {})")
put(pkg, 'test/stand-in/atomic/broken/empty.json', { handler: 'pear-full-square/base-package-builder-test/script', input: { file: 'test/stand-in/atomic/broken/empty.test.js' } })
put(pkg, 'test/stand-in/atomic/broken/empty.test.js', '// no test here\n')
// the release test's bare-os by path from the package's modules/node_modules, as its brittle
const bareOs = ['..', '..', '..', '..', 'modules', 'node_modules', 'bare-os', 'index.js'].join('/')
scripted(pkg, 'stand-in/atomic/release/thing', `import os from '${bareOs}'\ntest('in the mrepo', { skip: !os.hasEnv('MREPO') }, (t) => { t.pass() })`)
indexed(pkg)

// A run's report in a folder, by its URI: its data, null when none; its text.
const at = (folder, uri) => join(folder, 'test-reports', uri, `${uri.split('/').at(-1)}`)
const dataOf = (folder, uri) => existsSync(`${at(folder, uri)}.json`) ? JSON.parse(readFileSync(`${at(folder, uri)}.json`, 'utf8')) : null
const textOf = (folder, uri) => existsSync(`${at(folder, uri)}.md`) ? readFileSync(`${at(folder, uri)}.md`, 'utf8') : null
const emptied = () => rmSync(join(pkg, 'test-reports'), { recursive: true, force: true })
const run = (uri, opts) => main(pkg, ['test/run', uri], opts)

test('test/run <URI>: a bag, each of its records a unit, its own process; a test by its record\'s path; its report attached, each unit by its record\'s path', async (t) => {
  let r = await run('stand-in/atomic/own')
  const a = answerOf(r)
  t.alike([r.code, a.ok, a.message], [0, true, 'Passed: test/run stand-in/atomic/own, 1 unit.'], 'a bag: passed, the outcome first')
  t.alike(a.attachments[0].value.units.map(u => [u.unit, u.ok, u.tests, u.asserts]), [['stand-in/atomic/own/passes', true, { passed: 1, total: 1 }, { passed: 1, total: 1 }]], 'its report attached, its unit by its record\'s path, its counts')
  t.ok(r.err.some(l => /^info test\.run\.unit: stand-in\/atomic\/own\/passes: passed\. \(\d+ ms\)$/.test(l)), 'each unit a step, at info, on standard error')
  r = await run('stand-in/atomic/broken/fails')
  t.alike([r.code, answerOf(r).attachments[0].value.units.map(u => u.unit)], [1, ['stand-in/atomic/broken/fails']], 'a test by its record\'s path: its unit alone, failed, exit 1')
})

test('its report from the package: a failing run writes test-reports/<URI>/, json and md, without content, md render of json; a passing one nothing, what was there removed', async (t) => {
  emptied()
  await run('stand-in/atomic/broken/fails')
  const data = dataOf(pkg, 'stand-in/atomic/broken/fails')
  t.alike([data?.package, data?.set, data?.ok, data?.units?.map(u => u.unit)], ['haiccing/stand-in', 'stand-in/atomic/broken/fails', false, ['stand-in/atomic/broken/fails']], 'written, its package named by its folder, its set the URI')
  t.is(data?.content, undefined, 'a development report: no content')
  t.is(textOf(pkg, 'stand-in/atomic/broken/fails'), data && render(data), 'its text render of its data')
  put(pkg, 'test-reports/stand-in/atomic/own/older.md', 'an older report\n')
  await run('stand-in/atomic/own')
  t.absent(existsSync(join(pkg, 'test-reports', 'stand-in', 'atomic', 'own')), 'a passing run: nothing written, its report there before removed')
  emptied()
})

test('every failure reported: a failing test, a thrown error, a unit where no test ran, a unit with no assert; a skipped test not a failure', async (t) => {
  emptied()
  let r = await run('stand-in/atomic/broken')
  const a = answerOf(r)
  t.alike([r.code, a.ok, a.message.split('\n')[0]], [1, false, 'Failed: test/run stand-in/atomic/broken, 4 of 4 units.'], 'not ok, exit 1, the outcome first')
  const units = Object.fromEntries(dataOf(pkg, 'stand-in/atomic/broken').units.map(u => [u.unit.split('/').at(-1), u]))
  t.ok(units.fails.failures.some(f => f.asserts.some(x => x.message === 'as it must')), 'a failing test: its assert')
  t.ok(units.thrower.failures.length, 'a thrown error: a failure')
  t.ok(units.empty.failures.some(f => f.test.startsWith('no test ran')), 'no test ran: a failure')
  t.ok(units.unasserted.failures.some(f => f.test.startsWith('no assert')), 'no assert: a failure')
  t.ok(a.message.includes('stand-in/atomic/broken/fails: it fails | as it must'), 'a failure a line of its message')
  r = await run('stand-in/atomic/release')
  t.alike([r.code, answerOf(r).attachments[0].value.units[0].asserts], [0, { passed: 0, total: 0 }], 'a skipped test, no running mrepo: not a failure')
  r = await run('stand-in/atomic/release', { env: { MREPO: top } })
  t.alike([r.code, answerOf(r).attachments[0].value.units[0].asserts], [0, { passed: 1, total: 1 }], 'MREPO told: its units inherit it, run')
  emptied()
})

test('a path that selects nothing refused, thrown, not ok; a dry run of it, no report written; a dry run its units, nothing run', async (t) => {
  for (const uri of ['stand-in/atomic/nope', 'stand-in/composite/both', 'stand-in/atomic/own/nope', '../x/atomic/y']) {
    const r = await run(uri)
    t.alike([r.code, answerOf(r).ok, answerOf(r).message.startsWith(`Refused: test/run ${uri}, no such bag or test`)], [1, false, true], `${uri}: refused`)
  }
  const refused = await main(pkg, ['test/run', 'nope', '--dry-run'])
  t.alike([refused.code, answerOf(refused).ok, existsSync(join(pkg, 'test-reports'))], [1, false, false], 'a dry run of a refused path that can name a folder: refused, no report written')
  const r = await main(pkg, ['test/run', 'stand-in/atomic/broken', '--dry-run'])
  t.alike(answerOf(r).attachments[0].value, ['stand-in/atomic/broken/empty', 'stand-in/atomic/broken/fails', 'stand-in/atomic/broken/thrower', 'stand-in/atomic/broken/unasserted'], 'a dry run: its units, in name order')
  t.absent(existsSync(join(pkg, 'test-reports')), 'nothing run, nothing written')
})

test('from the bundle: told HAICC_REPORT_FOLDER and HAICC_REPORT_CONTENT, a report always, with that content, cleared first; not told, nothing written, its report in its answer', async (t) => {
  const { entry, file } = await bundled(top, pkg, 'sources')
  const told = join(top, 'told')
  const env = { HAICC_REPORT_FOLDER: told, HAICC_REPORT_CONTENT: entry.content }
  put(told, 'test-reports/stand-in/atomic/own/older.md', 'an older report\n')
  let r = await bare([file, 'test/run', 'stand-in/atomic/own'], { env })
  t.is(r.code, 0, 'passed: exit 0')
  t.absent(existsSync(join(told, 'test-reports', 'stand-in', 'atomic', 'own', 'older.md')), 'cleared first')
  const data = dataOf(told, 'stand-in/atomic/own')
  t.alike([data?.ok, data?.content], [true, entry.content], 'passed: written in the folder told, with the content told')
  t.is(textOf(told, 'stand-in/atomic/own'), data && render(data), 'its text render of its data')
  r = await bare([file, 'test/run', 'stand-in/atomic/broken/fails'], { env })
  t.alike([r.code, dataOf(told, 'stand-in/atomic/broken/fails')?.ok], [1, false], 'failed: written')
  const untold = join(top, 'untold')
  mkdirSync(untold, { recursive: true })
  r = await bare([file, 'test/run', 'stand-in/atomic/broken/fails'], { cwd: untold })
  t.alike([r.code, answerOf(r).attachments[0]?.value?.ok], [1, false], 'not told: its report in its answer')
  t.alike([readdirSync(untold), existsSync(join(pkg, 'test-reports'))], [[], false], 'not told: nothing written, where it runs nor in the package')
})

hook('the scratch folder removed', () => { rmSync(top, { recursive: true, force: true }) })
