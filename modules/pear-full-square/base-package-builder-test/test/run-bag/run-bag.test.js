// external/run-bag, test/run-bag <name>, on a stand-in package
// (stand-in.js) run as a package runs it: two families, stand-in/ its own
// and package-builder/ its base's, a name in both, atomic and composite
// alike, composites naming composites; its bags' index, test/bags.json,
// its lookup. Its units, its report by its name, a name that does not
// exist. Removed after.
import test, { hook } from 'brittle'
import { rmSync, readFileSync, existsSync } from 'bare-fs'
import { join } from 'bare-path'
import { render } from '../../lib/report.js'
import { standIn, put, scripted, composite, indexed, main, answerOf } from '../stand-in.js'

const { top, pkg } = await standIn('test-run-bag-')
const passes = "test('it passes', (t) => { t.pass() })"
scripted(pkg, 'stand-in/atomic/code-rules/rules', passes)
scripted(pkg, 'stand-in/atomic/code-rules/more', passes)
scripted(pkg, 'package-builder/atomic/code-rules/base', passes)
scripted(pkg, 'package-builder/atomic/other-units/one', passes)
scripted(pkg, 'stand-in/atomic/broken-units/fails', "test('it fails', (t) => { t.fail('as it must') })")
composite(pkg, 'stand-in', 'build', ['code-rules'])
composite(pkg, 'package-builder', 'build', ['other-units', 'code-rules'])
composite(pkg, 'package-builder', 'full', ['build', 'full', 'broken-units'])
indexed(pkg)
const units = async name => answerOf(await main(pkg, ['test/run-bag', name, '--dry-run'])).attachments[0].value

test('a name across the families, atomic and composite alike, a composite resolved by name down to the atomic ones, each test once', async (t) => {
  t.alike(await units('code-rules'), ['package-builder/atomic/code-rules/base', 'stand-in/atomic/code-rules/more', 'stand-in/atomic/code-rules/rules'], 'an atomic name in two families: every bag of it')
  t.alike(await units('build'), ['package-builder/atomic/other-units/one', 'package-builder/atomic/code-rules/base', 'stand-in/atomic/code-rules/more', 'stand-in/atomic/code-rules/rules'], 'a composite name in two families: each its members by name, each test once')
  t.alike((await units('full')).length, 5, 'a composite naming a composite, itself among them: down to the atomic ones, each test once')
  const r = await main(pkg, ['test/run-bag', 'build'])
  t.alike([r.code, answerOf(r).message], [0, 'Passed: test/run-bag build, 4 units.'], 'run: passed, the outcome first')
})

test('a dry run: each unit, and beneath it its handler\'s answer to one, by-agent\'s the examples and the pages it would judge, nothing run', async (t) => {
  const J = 'stand-in/atomic/judged-rules/rule'
  put(pkg, `test/${J}.json`, { handler: 'pear-full-square/base-package-builder-test/byAgent', input: { request: 'r', examples: 'examples' } })
  put(pkg, 'test/stand-in/atomic/judged-rules/examples/good-1.md', '# good\n')
  put(pkg, 'test/stand-in/atomic/judged-rules/examples/bad-1.md', '# bad\n')
  put(pkg, 'README.md', '# stand-in\n\nA stand-in.\n\n## Links\n\n- [docs](docs/): Its docs.\n')
  put(pkg, 'docs/README.md', '# docs\n\nIts docs.\n')
  composite(pkg, 'stand-in', 'judged', ['judged-rules', 'broken-units'])
  indexed(pkg)
  const r = await main(pkg, ['test/run-bag', 'judged', '--dry-run'])
  t.alike([r.code, answerOf(r).message.split('\n')], [0, [
    'Dry run: test/run-bag judged, 2 units, nothing run.',
    `Unit: ${J}`, '  Dry run: rule, 2 examples and 2 pages to judge, nothing asked.', '  Example: good-1.md', '  Example: bad-1.md', '  Page: README.md', '  Page: docs/README.md',
    'Unit: stand-in/atomic/broken-units/fails', '  Dry run: test/stand-in/atomic/broken-units/fails.test.js to run, nothing run.'
  ]], 'a failing test not run, no agent asked')
  t.absent(existsSync(join(pkg, 'test-reports')), 'nothing written')
})

test('its report: test-reports/<name>/<name>.json and .md from the package on failure, its units by their records\' paths; a name that does not exist a failure with no units', async (t) => {
  let r = await main(pkg, ['test/run-bag', 'full'])
  t.alike([r.code, answerOf(r).ok], [1, false], 'failed: not ok, exit 1')
  const file = join(pkg, 'test-reports', 'full', 'full.json')
  const data = JSON.parse(readFileSync(file, 'utf8'))
  t.alike([data.set, data.ok, data.units.find(u => !u.ok)?.unit], ['full', false, 'stand-in/atomic/broken-units/fails'], 'written, its name, its failed unit by its record\'s path')
  t.is(readFileSync(join(pkg, 'test-reports', 'full', 'full.md'), 'utf8'), render(data), 'its text render of its data')
  r = await main(pkg, ['test/run-bag', 'nope'])
  const nope = JSON.parse(readFileSync(join(pkg, 'test-reports', 'nope', 'nope.json'), 'utf8'))
  t.alike([r.code, nope.ok, nope.units], [1, false, []], 'a name that does not exist: its report a failure with no units')
  rmSync(join(pkg, 'test-reports'), { recursive: true, force: true })
})

test('a name with no bag: no such bag, thrown, not ok, the names it takes said; none given, refused; a dry run of it, no report written', async (t) => {
  let r = await main(pkg, ['test/run-bag', 'nope'])
  const a = answerOf(r)
  t.alike([r.code, a.ok], [1, false], 'not ok, exit 1')
  const names = Object.keys(JSON.parse(readFileSync(join(pkg, 'test', 'bags.json'), 'utf8')))
  t.is(a.message, `No such bag: nope (test/run-bag takes ${names.join(', ')}).`, 'no such bag, the names said')
  r = await main(pkg, ['test/run-bag'])
  t.ok(answerOf(r).message.startsWith('Refused: test/run-bag needs a bag\'s name'), 'none given: refused')
  t.absent(existsSync(join(pkg, 'test-reports', 'undefined')), 'no report for none')
  rmSync(join(pkg, 'test-reports'), { recursive: true, force: true })
  r = await main(pkg, ['test/run-bag', 'nope', '--dry-run'])
  t.alike([r.code, answerOf(r).ok, existsSync(join(pkg, 'test-reports'))], [1, false, false], 'a dry run of a name that does not exist: the same, no report written')
  rmSync(join(pkg, 'test-reports'), { recursive: true, force: true })
})

hook('the scratch folder removed', () => { rmSync(top, { recursive: true, force: true }) })
