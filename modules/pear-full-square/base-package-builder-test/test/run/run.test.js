// external/run, test/run <URI>, and the run's report (lib/run.js), on a
// stand-in package (stand-in.js) run as a package runs it: its bags in
// test/stand-in/, own passing, broken each of the failures, release
// skipped without a running mrepo, asleep marked dormant, above/ a family
// marked. Its units each their own process, its
// report from the package on failure, from its bundle as told; every
// failure in it, a skipped test not one. Removed after.
import test, { hook } from 'brittle'
import Bundle from 'bare-bundle'
import { rmSync, readFileSync, readdirSync, existsSync, mkdirSync } from 'bare-fs'
import { join } from 'bare-path'
import { render } from '../../lib/report.js'
import { standIn, scripted, composite, put, indexed, main, bare, answerOf, bundled, SCRIPT } from '../stand-in.js'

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
// the dormant: a page with a known issue, its bag's test failing
const page = (folder, issue) => put(pkg, `${folder}/README.md`, `# page\n\nA page.\n${issue ? `\n## Known issues\n\n- **Known issue**: ${issue}\n` : ''}`)
const FAILS = "test('it fails', (t) => { t.fail('as it must') })"
scripted(pkg, 'stand-in/atomic/asleep/fails', FAILS)
page('test/stand-in/atomic/asleep', 'dormant.')
scripted(pkg, 'above/atomic/below/fails', FAILS)
page('test/above', 'dormant.')
page('test/above/atomic/below')
composite(pkg, 'stand-in', 'mixed', ['own', 'asleep', 'below'])
composite(pkg, 'stand-in', 'sleeping', ['asleep', 'below'])
composite(pkg, 'stand-in', 'marked', ['broken'])
page('test/stand-in/composite/marked', 'dormant.')
page('docs', 'its docs a stub.')
// the dry runs: a module's units, a handler of another module with no dry
// run, leaving a file when called, a record its handler refuses
put(pkg, 'modules/fixture/held/index.js', `import { writeFileSync } from 'bare-fs'\nexport const leaves = () => { writeFileSync('${join(top, 'called')}', '') }\n`)
put(pkg, 'modules/fixture/held/test/own/own.test.js', "import test from 'brittle'\ntest('its own', (t) => { t.pass() })\n")
put(pkg, 'modules/fixture/other/test/own/own.test.js', "import test from 'brittle'\ntest('its own', (t) => { t.pass() })\n")
put(pkg, 'test/stand-in/atomic/dry/a-units.json', { handler: 'pear-full-square/base-package-builder-test/units', input: {} })
put(pkg, 'test/stand-in/atomic/dry/b-other.json', { handler: 'fixture/held/leaves', input: {} })
put(pkg, 'test/stand-in/atomic/dry/c-refused.json', { handler: SCRIPT, input: { file: 'nowhere.test.js' } })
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
  t.alike([r.code, a.ok, a.message.split('\n')[0]], [0, true, 'Passed: test/run stand-in/atomic/own, 1 unit.'], 'a bag: passed, the outcome first')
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

test('a path that selects nothing: no such bag or test, thrown, not ok; none given, refused; a dry run of it, no report written; a dry run its units, nothing run', async (t) => {
  for (const uri of ['stand-in/atomic/nope', 'stand-in/composite/both', 'stand-in/atomic/own/nope', '../x/atomic/y']) {
    const r = await run(uri)
    t.alike([r.code, answerOf(r).ok, answerOf(r).message], [1, false, `No such bag or test: ${uri} (usage: test/run <family>/atomic/<bag>[/<test>]).`], `${uri}: said, its form with it`)
  }
  const none = await main(pkg, ['test/run'])
  t.alike([none.code, answerOf(none).ok, answerOf(none).message], [1, false, 'Refused: test/run needs a bag\'s or a test\'s path (usage: test/run <family>/atomic/<bag>[/<test>]).'], 'none given: refused')
  const nope = await main(pkg, ['test/run', 'nope', '--dry-run'])
  t.alike([nope.code, answerOf(nope).ok, existsSync(join(pkg, 'test-reports'))], [1, false, false], 'a dry run of one that can name a folder: the same, no report written')
  const r = await main(pkg, ['test/run', 'stand-in/atomic/broken', '--dry-run'])
  t.alike(answerOf(r).attachments[0].value, ['stand-in/atomic/broken/empty', 'stand-in/atomic/broken/fails', 'stand-in/atomic/broken/thrower', 'stand-in/atomic/broken/unasserted'], 'a dry run: its units, in name order')
  t.absent(existsSync(join(pkg, 'test-reports')), 'nothing run, nothing written')
})

test('a dry run, beneath each record\'s units what its handler answers to one, once a record; another module\'s handler not called, said, a refusal its answer; from the bundle the same', async (t) => {
  const D = 'stand-in/atomic/dry'
  const lines = [
    `Dry run: test/run ${D}, 4 units, nothing run.`,
    `Unit: ${D}/a-units/fixture/held`, `Unit: ${D}/a-units/fixture/other`,
    '  Dry run: 2 units, a module each, nothing run.', `  Unit: ${D}/a-units/fixture/held`, `  Unit: ${D}/a-units/fixture/other`,
    `Unit: ${D}/b-other`, '  Not called: fixture/held/leaves, another module\'s, its dry run not known.',
    `Unit: ${D}/c-refused`,
    '  Refused: script, its input { file }, a file of the package: nowhere.test.js.'
  ]
  const r = await main(pkg, ['test/run', D, '--dry-run'])
  t.alike([r.code, answerOf(r).message.split('\n')], [0, lines], 'units\' once, beneath its last unit; another module\'s said as not called')
  t.absent(existsSync(join(top, 'called')), 'the handler without a dry run: not called')
  const { file } = await bundled(top, pkg, 'dry-sources')
  const b = await bare([file, 'test/run', 'stand-in/atomic/own', '--dry-run'])
  t.alike(answerOf(b).message.split('\n').slice(1), ['Unit: stand-in/atomic/own/passes', '  Dry run: test/stand-in/atomic/own/passes.test.js to run, nothing run.'], 'from the bundle: the same')
})

test('a pending not a list of texts: a run refused, package.json named, the report there kept; the answer for a name that does not exist kept, the file said after it', async (t) => {
  emptied()
  const file = join(pkg, 'package.json')
  const before = readFileSync(file, 'utf8')
  const REFUSED = 'Refused: package.json, its pending not a list of texts.'
  put(pkg, 'test-reports/stand-in/atomic/own/older.md', 'an older report\n')
  for (const pending of [null, 'to be renamed.', [1]]) {
    put(pkg, 'package.json', { ...JSON.parse(before), pending })
    let r = await run('stand-in/atomic/own')
    t.alike([r.code, answerOf(r).ok, answerOf(r).message], [1, false, REFUSED], `${JSON.stringify(pending)}: refused, the file named`)
    t.ok(existsSync(join(pkg, 'test-reports/stand-in/atomic/own/older.md')), 'its report before kept')
    r = await main(pkg, ['test/run-bag', 'nope'])
    t.ok(answerOf(r).message.startsWith('No such bag: nope (') && answerOf(r).message.endsWith(REFUSED), 'a name that does not exist: its answer, then the file')
  }
  put(pkg, 'package.json', before)
  emptied()
})

// An answer's outcome, its lines on the dormant, the units it ran.
const said = r => { const a = answerOf(r); const lines = a.message.split('\n'); return [r.code, a.ok, lines[0], lines.filter(l => l.startsWith('Dormant: ')), a.attachments[0].value.units.map(u => u.unit)] }
const ASLEEP = 'Dormant: stand-in/atomic/asleep, left out.'
const BELOW = 'Dormant: above/atomic/below, left out.'

test('dormant: a bag marked, or below a page marked, not run, by its path and by a test\'s, said, in no count; one with another known issue run; run again once the mark is gone; a dry run saying it left out', async (t) => {
  emptied()
  for (const uri of ['stand-in/atomic/asleep', 'stand-in/atomic/asleep/fails']) t.alike(said(await run(uri)), [0, true, `Passed: test/run ${uri}, nothing run.`, [ASLEEP], []], `marked: ${uri}`)
  t.alike(said(await run('above/atomic/below')), [0, true, 'Passed: test/run above/atomic/below, nothing run.', [BELOW], []], 'marked above')
  t.absent(existsSync(join(pkg, 'test-reports')), 'passed: no report written')
  const dry = answerOf(await main(pkg, ['test/run-bag', 'mixed', '--dry-run']))
  t.alike([dry.message.split('\n'), dry.attachments[0].value], [['Dry run: test/run-bag mixed, 1 unit, nothing run.', 'Unit: stand-in/atomic/own/passes', '  Dry run: test/stand-in/atomic/own/passes.test.js to run, nothing run.', ASLEEP, BELOW], ['stand-in/atomic/own/passes']], 'a dry run: said as left out, no known issue said')
  page('test/stand-in/atomic/asleep', 'its test out of date.')
  t.alike(said(await run('stand-in/atomic/asleep')), [1, false, 'Failed: test/run stand-in/atomic/asleep, 1 of 1 unit.', [], ['stand-in/atomic/asleep/fails']], 'unmarked, another known issue: run')
  page('test/above')
  t.alike(said(await run('above/atomic/below')), [1, false, 'Failed: test/run above/atomic/below, 1 of 1 unit.', [], ['above/atomic/below/fails']], 'the mark above gone: run again')
  page('test/stand-in/atomic/asleep', 'dormant.')
  page('test/above', 'dormant.')
  emptied()
})

test('dormant in a composite: the run passing with a dormant bag left out; all dormant, or the composite itself, passing with nothing run, said', async (t) => {
  const bag = name => main(pkg, ['test/run-bag', name])
  t.alike(said(await bag('mixed')), [0, true, 'Passed: test/run-bag mixed, 1 unit.', [ASLEEP, BELOW], ['stand-in/atomic/own/passes']], 'one bag left: run, the others said')
  t.alike(said(await bag('sleeping')), [0, true, 'Passed: test/run-bag sleeping, nothing run.', [ASLEEP, BELOW], []], 'all dormant')
  t.alike(said(await bag('marked')), [0, true, 'Passed: test/run-bag marked, nothing run.', ['Dormant: stand-in/composite/marked, left out.'], []], 'the composite itself: its failing member not run through it')
})

test('the known issues: in the report a failing run writes, json and md, not in its answer; in the answer of a run that writes none', async (t) => {
  emptied()
  put(pkg, 'package.json', { ...JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')), pending: ['to be renamed.'] })
  const some = [{ page: 'package.json', issue: 'to be renamed.' }, { page: 'docs/README.md', issue: 'its docs a stub.' }, { page: 'test/above/README.md', issue: 'dormant.' }, { page: 'test/stand-in/atomic/asleep/README.md', issue: 'dormant.' }]
  const known = r => answerOf(r).message.split('\n').filter(l => l.startsWith('Known issue: '))
  const failed = await run('stand-in/atomic/broken/fails')
  const data = dataOf(pkg, 'stand-in/atomic/broken/fails')
  const among = list => some.filter(s => list.some(k => k.page === s.page && k.issue === s.issue))
  t.alike([among(data.knownIssues), known(failed)], [some, []], 'failed: in its data, not in its answer')
  t.ok(textOf(pkg, 'stand-in/atomic/broken/fails').includes('| `test/above/README.md` | dormant. |'), 'in its text')
  const passed = known(await run('stand-in/atomic/own'))
  t.alike([passed.length, some.every(s => passed.includes(`Known issue: ${s.page}: ${s.issue}`))], [data.knownIssues.length, true], 'passed, none written: in its answer, a line each')
  emptied()
})

test('dormant from the bundle: the bundle carrying the pages the mark is read from, the bag left out there, the known issues in its report, an all dormant run\'s md saying nothing was run', async (t) => {
  const { entry, file } = await bundled(top, pkg, 'dormant-sources')
  const b = Bundle.from(readFileSync(file))
  t.ok(['/test/stand-in/atomic/asleep/README.md', '/test/above/README.md'].every(p => b.read(p)?.toString().includes('- **Known issue**: dormant.')), 'its pages, with the mark')
  const told = join(top, 'dormant-told')
  const bag = (name, env = { HAICC_REPORT_FOLDER: told, HAICC_REPORT_CONTENT: entry.content }) => bare([file, 'test/run-bag', name], { env })
  t.alike(said(await bag('mixed')), [0, true, 'Passed: test/run-bag mixed, 1 unit.', [ASLEEP, BELOW], ['stand-in/atomic/own/passes']], 'left out, said')
  const data = dataOf(told, 'mixed')
  t.alike([data.ok, data.units.length, data.knownIssues.filter(k => k.issue === 'dormant.').map(k => k.page)], [true, 1, ['test/above/README.md', 'test/stand-in/atomic/asleep/README.md', 'test/stand-in/composite/marked/README.md']], 'passed: its report, the dormant among its known issues, not among its units')
  t.alike(said(await bag('sleeping')).slice(0, 3), [0, true, 'Passed: test/run-bag sleeping, nothing run.'], 'all dormant')
  t.ok(textOf(told, 'sleeping').includes('nothing was run'), 'its text says so')
  t.ok(answerOf(await bag('sleeping', {})).message.includes('Known issue: test/above/README.md: dormant.'), 'not told, none written: in its answer')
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
