// A test run's report rendered to read, and a failure's line: the report's
// format, its one home (lib/README.md), imported by lib/run.js, the one
// writer of a name's report (test-reports/<name>/<name>.json and
// <name>.md, render's text from the JSON, never by hand).
//   { package, content, bare, date, set, ok, units, knownIssues }
//     content   the bundle's content it certifies, the pre-release's; a
//               development run has none
//     set       the name run: a composite, a bag or a test by its URI
//     units     each unit of the name run: its tests, its asserts, its failures
//     knownIssues  the known issues within the package, { page, issue }; an
//               older report has none

// A failure in a line: its test, then each failed assert with its values; a
// test that ended with no result said; an older report's text as it is.
export const failureLine = f => typeof f === 'string' ? f : [f.test, ...(f.died ? ['(ended with no result: a throw or a timeout)'] : []), ...(f.asserts ?? []).map(a => `${a.message}${a.actual != null || a.expected != null ? ` (actual ${a.actual ?? '-'}, expected ${a.expected ?? '-'})` : ''}`)].join(' | ')

// The report to read, from the report: Markdown, a sentence, an overview
// table, a table of the units, the failures and the known issues when there
// are any; passed with no unit, every bag dormant or without records, nothing
// run said; its last sentence names its <name>.json and who wrote it, read
// from content: the pre-release with it, a development run without.
export function render (r) {
  const units = r.units ?? []
  const sum = k => units.reduce((a, u) => [a[0] + (u[k]?.passed ?? 0), a[1] + (u[k]?.total ?? 0)], [0, 0])
  const [tp, tt] = sum('tests')
  const [ap, at] = sum('asserts')
  const passed = units.filter(u => u.ok).length
  const of = c => c ? `${c.passed} of ${c.total}` : 'none reported'
  const when = `${r.date.slice(0, 10)} ${r.date.slice(11, 16)} UTC`
  const failures = units.filter(u => !u.ok)
  const knownIssues = r.knownIssues ?? []
  // a cell's text: a | in it no cell's end
  const cell = text => text.replace(/\|/g, '\\|')
  const L = [
    `# Test report: ${r.package}`,
    '',
    !r.ok
      ? `The package did not pass its \`${r.set}\`: ${passed} of ${units.length} units passed, ${tp} of ${tt} tests and ${ap} of ${at} asserts.`
      : !units.length
        ? `The package passed its \`${r.set}\`: nothing was run.`
        : `The package passed its \`${r.set}\`: all ${units.length} units, ${tp} of ${tt} tests and ${ap} of ${at} asserts.`,
    '',
    '| | |',
    '|---|---|',
    `| Package | \`${r.package}\` |`,
    `| Name | \`${r.set}\` |`,
    `| Result | ${r.ok ? 'passed' : 'failed'} |`,
    `| Units | ${passed} of ${units.length} passed |`,
    `| Tests | ${tp} of ${tt} passed |`,
    `| Asserts | ${ap} of ${at} passed |`,
    `| Run | ${when} |`,
    `| Bare | ${r.bare} |`,
    ...(r.content ? [`| Content | \`${r.content}\` |`] : []),
    '',
    '## Units',
    '',
    '| Unit | Result | Tests | Asserts |',
    '|---|---|---|---|',
    ...units.map(u => `| \`${u.unit}\` | ${u.ok ? 'passed' : 'failed'} | ${of(u.tests)} | ${of(u.asserts)} |`)
  ]
  if (failures.length) {
    L.push('', '## Failures', '')
    for (const u of failures) for (const f of (u.failures?.length ? u.failures : ['failed, no test named'])) L.push(`- \`${u.unit}\`: ${failureLine(f)}`)
  }
  if (knownIssues.length) L.push('', '## Known issues', '', '| Page | Issue |', '|---|---|', ...knownIssues.map(k => `| \`${k.page}\` | ${cell(k.issue)} |`))
  L.push('', r.content
    ? `Written by the package's pre-release from \`${r.set}.json\`, beside it. The content is the hash of the bundle that was tested, its test reports left out.`
    : `Written by a development run from \`${r.set}.json\`, beside it: a run from the package, no bundle, so no content.`, '')
  return L.join('\n')
}
