// runChanged: test/run-changed <file>..., the tests a package's changed
// files call for run, its report, changed, the answer (README.md beside it;
// lib/run.js, the run). Its units full's, each kept or left out by its
// record's handler:
//   units     the changed modules' and those of the modules importing one
//             by name, directly or through another
//   by-agent  the changed pages of those it would judge, given to its unit;
//             the whole test where its record or an example changed
//   another   always, script's among them
// What is left out said, a line a unit, a line a judged test's pages. No
// file given: nothing changed. A file that is no path from the package's
// top, or a package without full, refused, thrown, its report a failure. A
// dry run: its units, a judged one's pages beneath it where they are given,
// and what is left out, nothing run, nothing written, a refusal's report
// neither.
import { dirname } from 'bare-path'
import { filesOf, unitsOfName, answerOf, refused } from '../../lib/run.js'
import { pagesToJudge } from '../by-agent/index.js'

const ASKED = 'test/run-changed'
const NAME = 'changed'
const UNITS = 'pear-full-square/base-package-builder-test/units'
const BY_AGENT = 'pear-full-square/base-package-builder-test/byAgent'

// A path from the package's top: no empty, . or .. segment, so none absolute.
const isPath = file => file.split('/').every(s => s !== '' && s !== '.' && s !== '..')

// Every .js file below a folder, a node_modules/ apart.
const codeOf = (f, dir) => [
  ...f.files(dir).filter(n => n.endsWith('.js')).map(n => `${dir}/${n}`),
  ...f.dirs(dir).filter(n => n !== 'node_modules').flatMap(n => codeOf(f, `${dir}/${n}`))
]
const IMPORTED = /\b(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g
const importsOf = (f, m) => [...new Set(codeOf(f, `modules/${m}`).flatMap(p => [...f.read(p).matchAll(IMPORTED)].map(([, name]) => name)))]
// A module's name: its package.json's; one gone, its folder's.
const nameOf = (f, m) => f.has(`modules/${m}/package.json`) ? JSON.parse(f.read(`modules/${m}/package.json`)).name : m.split('/')[1]

// The modules the changed files are of, each <org>/<module>, and every
// module importing one of them by name, directly or through another.
function modulesCalled (f, files) {
  const called = new Set(files.flatMap(p => p.match(/^modules\/(?!node_modules\/)([^/]+\/[^/]+)\//)?.[1] ?? []))
  if (!called.size) return called
  const carried = f.dirs('modules').filter(o => o !== 'node_modules').flatMap(org => f.dirs(`modules/${org}`).map(m => `${org}/${m}`))
  const imports = carried.map(m => [m, importsOf(f, m)])
  // a set walked while it grows: a module added is walked too
  for (const changed of called) {
    const name = nameOf(f, changed)
    for (const [m, names] of imports) if (names.some(n => n === name || n.startsWith(`${name}/`))) called.add(m)
  }
  return called
}

// A judged test's pages: those changed, given to its unit, and those left
// out; null, the whole test, its record or an example changed.
function pagesCalled (f, files, record, input) {
  if (files.some(p => p === `test/${record}.json` || p.startsWith(`test/${dirname(record)}/${input.examples}/`))) return null
  const pages = pagesToJudge(f, input)
  return { given: pages.filter(p => files.includes(p)), left: pages.filter(p => !files.includes(p)) }
}

// Of full's units, those the changed files call for: { units, given,
// leftOut }, given a unit's pages by its name, leftOut a line each.
function calledFor (f, all, files) {
  const modules = modulesCalled(f, files)
  const units = []
  const given = {}
  const leftOut = []
  const keep = (u, called) => { if (called) units.push(u); else leftOut.push(`Left out: ${u}.`) }
  for (const u of all) {
    // a unit's record <family>/atomic/<bag>/<test>, units' module after it
    const parts = u.split('/')
    const record = parts.slice(0, 4).join('/')
    const { handler, input } = JSON.parse(f.read(`test/${record}.json`))
    const pages = handler === BY_AGENT ? pagesCalled(f, files, record, input) : null
    keep(u, handler === UNITS ? modules.has(parts.slice(4).join('/')) : !pages || pages.given.length > 0)
    if (pages?.given.length) given[u] = pages.given
    if (pages?.left.length) leftOut.push(`Pages left out: ${u}: ${pages.left.join(', ')}.`)
  }
  return { units, given, leftOut }
}

export async function runChanged (exec, { args: files, flags }) {
  const dry = flags['dry-run'] === true
  const f = await filesOf()
  const wrong = files.filter(p => !isPath(p))
  if (wrong.length) await refused(NAME, `Refused: ${ASKED}, not a path from the package's top: ${wrong.join(', ')}.`, dry)
  const full = unitsOfName(f, 'full')
  if (!full) await refused(NAME, `Refused: ${ASKED}, the package has no full.`, dry)
  const called = await exec.step('read', c => `${files.length} changed files: ${c.units.length} of full's ${full.units.length} units.`, () => calledFor(f, full.units, files))
  const selected = { ...called, dormant: full.dormant }
  return dry ? dryAnswer(exec, selected) : answerOf(exec, ASKED, NAME, selected, false)
}

// A dry run's answer: what it would run and what it leaves out.
function dryAnswer (exec, { units, given, leftOut, dormant }) {
  const outcome = `Dry run: ${ASKED}, ${units.length} ${units.length === 1 ? 'unit' : 'units'}, nothing run.`
  exec.log('info', 'dryRun', outcome)
  return {
    message: [outcome, ...units.flatMap(u => [`Unit: ${u}`, ...(given[u] ?? []).map(p => `  Page: ${p}`)]), ...leftOut, ...dormant.map(p => `Dormant: ${p}, left out.`)].join('\n'),
    attachments: [{ name: 'targets', type: 'targets', value: units }]
  }
}
