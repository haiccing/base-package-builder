// The report's format and its reading: render and failureLine
// (lib/report.js, their one home) and summary (lib/run.js, the run's
// reading of brittle's output).
import test from 'brittle'
import { render, failureLine } from '../../lib/report.js'
import { summary } from '../../lib/run.js'

// A report of a name run, passed: with content (the pre-release's), or without
// (a development run's).
const reportFor = (name, content) => ({ package: 'org/pkg', ...(content ? { content } : {}), bare: 'v1.0.0', date: '2026-01-01T00:00:00.000Z', set: name, ok: true, units: [{ unit: `stand-in/atomic/${name}/one`, ok: true, tests: { passed: 1, total: 1 }, asserts: { passed: 1, total: 1 }, failures: [] }] })
const footer = text => text.split('\n').filter(Boolean).at(-1)

test('render\'s footer read from content: with it the pre-release\'s, naming <name>.json; without it a development run\'s', (t) => {
  const released = footer(render(reportFor('build', 'c')))
  t.ok(released.includes('build.json'), 'with content: it names build.json')
  t.ok(released.includes('pre-release'), 'with content: the pre-release wrote it')
  const developed = footer(render(reportFor('build')))
  t.ok(developed.includes('build.json'), 'without content: it names build.json')
  t.ok(developed.includes('development run'), 'without content: a development run wrote it')
  t.absent(developed.includes('pre-release'), 'without content: not the pre-release\'s')
})

test('render without content: no Content row', (t) => {
  t.ok(render(reportFor('full', 'c')).includes('| Content | `c` |'), 'with content: its row')
  t.absent(render(reportFor('full')).includes('| Content |'), 'without content: none')
})

test('render\'s known issues: a table by page, a | in one kept in its cell; none, or an older report without them, no section', (t) => {
  const text = render({ ...reportFor('full', 'c'), knownIssues: [{ page: 'package.json', issue: 'a | b.' }, { page: 'a/README.md', issue: 'dormant.' }] })
  t.ok(text.includes('\n## Known issues\n\n| Page | Issue |\n|---|---|\n| `package.json` | a \\| b. |\n| `a/README.md` | dormant. |\n'), 'a row each, in order, dormant as any other')
  t.ok(footer(text).startsWith('Written by'), 'who wrote it still last')
  t.absent(render({ ...reportFor('full'), knownIssues: [] }).includes('Known issues'), 'none: no section')
  t.absent(render(reportFor('full')).includes('Known issues'), 'an older report: no section')
})

test('render with no unit: passed, nothing run said; not passed, a name\'s that does not exist, not', (t) => {
  t.ok(render({ ...reportFor('release', 'c'), units: [] }).includes('The package passed its `release`: nothing was run.'), 'passed')
  t.ok(render({ ...reportFor('nope'), ok: false, units: [] }).includes('did not pass its `nope`: 0 of 0 units'), 'a name that does not exist')
})

const run = (...lines) => `TAP version 13\n\n${lines.join('\n')}\n`

test('summary: each failure a record, its test and its failed asserts with their actual and expected', (t) => {
  const s = summary(run(
    '# first', '    ok 1 - fine', 'ok 1 - first # time = 3ms', '',
    '# the boot: run again', '    ok 1 - a',
    '    not ok 2 - its runtime started', '      ---', '      actual: 0', '      expected: 1', '      operator: is', '      ...',
    '    not ok 3 - its lines: as they were; nothing committed', '      ---', '      actual:', '        - The sources', '        - The work folder', '      expected:', '        - The work folder', '      operator: alike', '      source: |', '        expected: not this one', '      ...',
    '    not ok 4 - its page # with a hash', '      ---', '      actual: |', '        line one', '        line two', '      expected: x', '      ...',
    'not ok 2 - the boot: run again # time = 9ms', '', '1..2', '# tests = 1/2 pass', '# asserts = 2/5 pass'))
  t.alike([s.tests, s.asserts], [{ passed: 1, total: 2 }, { passed: 2, total: 5 }], 'the counts')
  t.alike(s.failures, [{ test: 'the boot: run again', asserts: [
    { message: 'its runtime started', actual: '0', expected: '1' },
    { message: 'its lines: as they were; nothing committed', actual: '- The sources - The work folder', expected: '- The work folder' },
    { message: 'its page # with a hash', actual: 'line one line two', expected: 'x' }
  ] }], 'the test apart from its asserts, whatever their words; a value on the line, on the lines below, a text block; a key inside a value not taken')
  t.is(failureLine(s.failures[0]), 'the boot: run again | its runtime started (actual 0, expected 1) | its lines: as they were; nothing committed (actual - The sources - The work folder, expected - The work folder) | its page # with a hash (actual line one line two, expected x)', 'in a line')
})

test('summary: a test that died keeps its failed asserts; a passing test carries none on; a failed test with none of its own', (t) => {
  const s = summary(run(
    '# dies', '    not ok 1 - before it died', '      ---', '      actual: 1', '      expected: 2', '      ...',
    '# next', '    ok 1 - fine', 'ok 1 - next',
    '# fails', 'not ok 2 - fails', '# tests = 1/3 pass'))
  t.alike(s.failures, [
    { test: 'dies', asserts: [{ message: 'before it died', actual: '1', expected: '2' }], died: true },
    { test: 'fails', asserts: [] }
  ], 'died: said, its asserts kept, not given to the next test; a failure with no assert of its own: its name')
  t.alike(summary(run('# a', '    ok 1 - x', 'ok 1 - a', '1..1', '# tests = 1/1 pass', '# asserts = 1/1 pass')).failures, [], 'all passed: none')
})
