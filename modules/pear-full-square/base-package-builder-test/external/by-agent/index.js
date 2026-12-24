// byAgent: a test's handler, a rule put to an agent, a page at a time, its
// verdicts the result (README.md beside it). Run in the unit's own process:
// the rule's examples first, the good ones then the bad, then every page of
// the package its menus reach from its README.md, those under modules/ and
// the dormant (internal/pages/) apart, judged by the agent
// (internal/agent/), one call each, a brittle test each, its verdict its
// assert.
//   input      { request, examples, linked }: the rule's question, its
//              examples' folder in the bag (good-<n>.md, bad-<n>.md), and,
//              for a rule on links, linked true: each page its ## See also
//              leads to given after the page, under a line === <path>, a
//              page without one not judged
//   the rule   its record's name, the last segment of its path (form.uri)
//   a verdict  its answer's last line, PASS alone or FAIL: <why>; any
//              other none, a failure, that line said; the agent failing,
//              its last words
//   an example given the others and not itself, nor told its name; its
//              verdict other than its name's a failure
//   overridden a failure on a page with a - **Known issue**: line naming
//              the rule with its bag, <bag>/<rule>: a pass, said as
//              overridden
//   none left  no page to judge: one test, the rule's, a pass, said, nothing
//              asked
//   skipped    no claude on the PATH: one test, the rule's, skipped
// Its input checked once: refused, thrown. A dry run: the examples and the
// pages it would judge, said, nothing asked.
import test from 'brittle'
import { dirname } from 'bare-path'
import { filesOf } from '../../lib/run.js'
import { dormantAt, readPage, targetOf } from '../../internal/pages/index.js'
import { agentOf, ask } from '../../internal/agent/index.js'

// The pages its menus reach from its README.md, each its path from the
// package's top, those under modules/ apart.
function pagesOf (f) {
  const found = new Set()
  const visit = page => {
    if (found.has(page) || page.startsWith('modules/') || !f.has(page)) return
    found.add(page)
    for (const { to } of readPage(f.read(page)).links) visit(targetOf(page, to))
  }
  visit('README.md')
  return [...found]
}

// The pages a page's See also leads to, each once.
const linkedOf = (f, page) => [...new Set(readPage(f.read(page)).seeAlso.map(({ to }) => targetOf(page, to)))]
// A page's text, then each page its See also leads to, under its path; one
// not there said, the page check's to fail.
const withLinked = (f, page) => [f.read(page), ...linkedOf(f, page).map(p => `=== ${p}\n\n${f.has(p) ? f.read(p) : 'No page there.'}`)].join('\n')

// The rule's examples in their folder, the good ones then the bad, each in
// its number's order. -> [{ name, good, n, text }]
function examplesOf (f, folder) {
  return f.files(folder).flatMap(name => {
    const [, kind, n] = name.match(/^(good|bad)-(\d+)\.md$/) ?? []
    return kind ? [{ name, good: kind === 'good', n: Number(n), text: f.read(`${folder}/${name}`) }] : []
  }).sort((a, b) => b.good - a.good || a.n - b.n)
}

// The request put to the agent: the rule's question, the examples, what is
// to be judged, headed, and the answer asked for.
const requestOf = (request, examples, heading, text) => [
  request,
  '',
  ...examples.flatMap(e => [`Example, ${e.good ? 'holding to' : 'breaking'} the rule:`, '', e.text, '']),
  heading,
  '',
  text,
  '',
  'Answer with one line, last: PASS alone if the page holds to the rule, or FAIL: <why> if it does not.'
].join('\n')

// Its verdict: the last line, PASS alone, a full stop after it harmless, or
// FAIL: <why>. -> { pass, why }, pass null: no verdict
function verdictOf (asked) {
  if (!asked.ok) return { pass: null, why: `no verdict: ${asked.why}` }
  const last = asked.answer.trim().split('\n').at(-1).trim()
  if (/^PASS\.?$/.test(last)) return { pass: true, why: '' }
  const why = last.match(/^FAIL:\s*(.+)$/)?.[1]
  return why ? { pass: false, why } : { pass: null, why: `no verdict: ${last.slice(0, 120) || 'no answer'}` }
}

// The rule named with its bag in a text, <bag>/<rule>, whole: no part of a
// longer name or path, a full stop ending its sentence no part of it.
const naming = name => new RegExp(`(?<![\\w./-])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\.*[\\w/-])`)

// How many of a thing: 1 page, 2 pages.
const counted = (n, what) => `${n} ${what}${n === 1 ? '' : 's'}`

export async function byAgent (exec, { uri, input, flags }) {
  const f = await filesOf()
  const record = uri?.[0]
  if (typeof record !== 'string' || typeof input?.request !== 'string' || typeof input?.examples !== 'string' || !['undefined', 'boolean'].includes(typeof input.linked)) throw new Error('Refused: by-agent, its input { request, examples, linked }, linked true or false where given, its record\'s path its uri.')
  const { request, linked = false } = input
  const [bag, rule] = record.split('/').slice(-2)
  const examples = examplesOf(f, `test/${dirname(record)}/${input.examples}`)
  const pages = await exec.step('pages', p => `${counted(p.length, 'page')}, ${counted(examples.length, 'example')}.`, () => pagesOf(f).filter(p => !dormantAt(f, p) && (!linked || linkedOf(f, p).length)))
  const dry = flags['dry-run'] === true
  if (!pages.length) {
    const none = `no page${linked ? ' with a See also' : ''} to judge, nothing asked.`
    if (dry) return `Dry run: ${rule}, ${none}`
    test(rule, (t) => { t.pass(`${rule}: ${none}`) })
    return `Passed: ${rule}, ${none}`
  }
  if (dry) return [`Dry run: ${rule}, ${counted(examples.length, 'example')} and ${counted(pages.length, 'page')} to judge, nothing asked.`, ...examples.map(e => `Example: ${e.name}`), ...pages.map(p => `Page: ${p}`)].join('\n')
  const agent = agentOf()
  if (!agent) {
    exec.log('warn', 'skipped', `${rule}: no claude on the PATH.`)
    test(rule, { skip: true }, () => {})
    return `Skipped: ${rule}, no claude on the PATH.`
  }
  const judge = async (given, heading, text) => verdictOf(await ask(agent, requestOf(request, given, heading, text)))
  // no time limit on a test: a call takes as long as the agent does
  for (const e of examples) {
    test(`example ${e.name}`, { timeout: 0 }, async (t) => {
      const { pass, why } = await judge(examples.filter(x => x !== e), 'The page to judge:', e.text)
      t.ok(pass === e.good, `${rule}: ${e.name}: ${pass === e.good ? 'judged as its name says' : why || 'judged to hold, breaking the rule'}`)
    })
  }
  const overriding = naming(`${bag}/${rule}`)
  for (const page of pages) {
    test(page, { timeout: 0 }, async (t) => {
      const { pass, why } = await judge(examples, `The page to judge, ${page}:`, linked ? withLinked(f, page) : f.read(page))
      if (pass) t.pass(`${rule}: holds`)
      else if (readPage(f.read(page)).knownIssues.some(k => overriding.test(k))) t.pass(`${rule}: overridden by its known issue: ${why}`)
      else t.fail(`${rule}: ${why}`)
    })
  }
  return `Judged: ${rule}, ${counted(examples.length, 'example')}, ${counted(pages.length, 'page')}.`
}
