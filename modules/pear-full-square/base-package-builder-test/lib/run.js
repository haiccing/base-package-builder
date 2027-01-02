// The test run, shared by the module's handlers (lib/README.md; README.md,
// "The run" and "The report"): the bags and records found where it runs, a
// name resolved by test/bags.json, the dormant bags left out, each unit
// started in its own process, its brittle output read into a summary; the
// run's report written around it, the package's known issues in it, its
// one writer. And unit, a unit's own process: its record's handler
// called there.
//   a record   test/<family>/atomic/<bag>/<test>.json, { handler, input },
//              its path <family>/atomic/<bag>/<test>; a unit, but units',
//              a unit a carried module, <record's path>/<org>/<module>
//   a bag      atomic, a folder of records; composite, its members.json, {
//              bags }, each resolved by name, down to the atomic ones
//   dormant    a bag whose page the dormant mark covers (internal/pages/):
//              none of its units run, itself said
//   a unit     started as <program> /test/<unit>, the program the bundle's
//              floating instance's main.js, else the package's main.js
//   its pages  a changed run's, of a judged test: given to its unit in its
//              environment, PAGES, its handler's args; any other unit
//              started without, one left in the run's own environment too
// Read where it runs: from the package's folder, this file at
// modules/<org>/<module>/lib/, the package four folders up; or from the
// bundle's own files when run from it.
import os from 'bare-os'
import { spawn } from 'bare-subprocess'
import { URL, fileURLToPath, pathToFileURL } from 'bare-url'
import path from 'bare-path'
import { render, failureLine } from './report.js'
import { dormantAt } from '../internal/pages/index.js'
import { knownIssuesOf } from '../internal/known-issues/index.js'

const { join, dirname, basename, resolve } = path

// Run from a bundle: the bundle, else null (run from the package's folder).
const at = import.meta.url
const bundle = at.includes('.bundle/') ? at.slice(0, at.indexOf('.bundle/') + '.bundle'.length) : null
// The package's folder, run from it.
const ROOT = bundle ? null : fileURLToPath(new URL('../../../../', at))
// The units handler: its record a unit a carried module.
const UNITS = 'pear-full-square/base-package-builder-test/units'
// The handlers called in a dry run, this module's, each with one of its
// own; another module's, its dry run not known, never.
const WITH_DRY_RUN = [UNITS, 'pear-full-square/base-package-builder-test/script', 'pear-full-square/base-package-builder-test/byAgent']
const BAGS = 'test/bags.json'
// The variable a changed run gives a unit its pages by, a JSON list.
const PAGES = 'HAICC_CHANGED_PAGES'

// The package's files, where it runs from, read once: the bundle's own
// (its file read with bare-bundle), else its folder. -> { root, has(p),
// read(p), dirs(p), files(p) }, each p a path from the package's top, '' the top; dirs
// and files the folders and the files directly in p, in name order; root
// the folder, null in a bundle.
let opened = null
export const filesOf = () => (opened ??= open())
async function open () {
  const fs = await import('bare-fs')
  if (bundle) {
    const { default: Bundle } = await import('bare-bundle')
    const b = Bundle.from(fs.readFileSync(fileURLToPath(bundle)))
    const keys = Object.keys(b.files)
    const under = p => { const top = p ? `/${p}/` : '/'; return keys.filter(k => k.startsWith(top)).map(k => k.slice(top.length)) }
    return {
      root: null,
      has: p => b.exists(`/${p}`),
      read: p => b.read(`/${p}`).toString(),
      dirs: p => [...new Set(under(p).filter(r => r.includes('/')).map(r => r.split('/')[0]))].sort(),
      files: p => under(p).filter(r => !r.includes('/')).sort()
    }
  }
  const isDir = p => fs.existsSync(join(ROOT, p)) && fs.statSync(join(ROOT, p)).isDirectory()
  const list = (p, dirs) => isDir(p) ? fs.readdirSync(join(ROOT, p)).sort().filter(n => isDir(join(p, n)) === dirs) : []
  return {
    root: ROOT,
    has: p => fs.existsSync(join(ROOT, p)),
    read: p => fs.readFileSync(join(ROOT, p), 'utf8'),
    dirs: p => list(p, true),
    files: p => list(p, false)
  }
}

// The carried modules with unit tests of their own, each <org>/<module>:
// a .test.js directly in a folder of its test/.
export const modulesOf = f => f.dirs('modules').filter(o => o !== 'node_modules').flatMap(org => f.dirs(`modules/${org}`).map(m => `${org}/${m}`))
  .filter(m => f.dirs(`modules/${m}/test`).some(n => f.files(`modules/${m}/test/${n}`).some(x => x.endsWith('.test.js'))))
// A module's unit test files, from the package's top, in order.
export const testFilesOf = (f, m) => f.dirs(`modules/${m}/test`).flatMap(n => f.files(`modules/${m}/test/${n}`).filter(x => x.endsWith('.test.js')).map(x => `modules/${m}/test/${n}/${x}`))

// A record, by its path. -> { handler, input }
const recordOf = (f, p) => JSON.parse(f.read(`test/${p}.json`))
// A unit's record's path: the longest path of the unit with one; '' none.
function recordPathOf (f, u) {
  const parts = u.split('/')
  while (parts.length && !f.has(`test/${parts.join('/')}.json`)) parts.pop()
  return parts.join('/')
}
// A record's handler called, its module's index.js among the package's
// modules, with { uri: [<record's path>], input, args, flags }.
// log: its entries the handler's own, through the exec given it
async function handled (exec, f, p, { args = [], flags = {} } = {}) {
  const { handler, input } = recordOf(f, p)
  const [org, mod, fn] = handler.split('/')
  const m = await import(new URL(`../../../${org}/${mod}/index.js`, at).href)
  return m[fn](exec, { uri: [p], input, args, flags })
}
// A record's units: itself; units' a unit a carried module.
const unitsOfRecord = (f, p) => recordOf(f, p).handler === UNITS ? modulesOf(f).map(m => `${p}/${m}`) : [p]
// An atomic bag's units, by its path: each record's, in name order.
const unitsOfBag = (f, p) => f.files(`test/${p}`).filter(n => n.endsWith('.json')).flatMap(n => unitsOfRecord(f, `${p}/${n.slice(0, -'.json'.length)}`))

// The bags' index, test/bags.json: each name its folders.
export const bagsOf = f => f.has(BAGS) ? JSON.parse(f.read(BAGS)) : {}
// What a name or a path runs: { units, dormant }, the units run and the
// bags left out, dormant, each by its path; several, one after another,
// each once.
const oneOf = runs => ({ units: [...new Set(runs.flatMap(r => r.units))], dormant: [...new Set(runs.flatMap(r => r.dormant))] })
// A bag's, by its path: units gives them where it is not dormant.
const ofBag = (f, p, units) => dormantAt(f, `test/${p}`) ? { units: [], dormant: [p] } : units()
// What a name runs: every bag of that name, atomic and composite alike,
// across the families, a composite's members resolved by name, down to the
// atomic ones, each unit once, in order; a name met again on its way
// skipped; a dormant one, atomic or composite, left out whole.
// null: no such name.
export function unitsOfName (f, name, bags = bagsOf(f), seen = new Set()) {
  if (!Object.hasOwn(bags, name)) return null
  seen.add(name)
  return oneOf(bags[name].map(p => ofBag(f, p, () => p.split('/')[1] === 'atomic'
    ? { units: unitsOfBag(f, p), dormant: [] }
    : oneOf(JSON.parse(f.read(`test/${p}/members.json`)).bags.filter(m => !seen.has(m)).flatMap(m => unitsOfName(f, m, bags, seen) ?? [])))))
}
// What a path runs: <family>/atomic/<bag> a bag, <family>/atomic/<bag>/<test>
// a test, left out where its bag is dormant. null: neither.
export function unitsOfPath (f, uri) {
  const parts = String(uri ?? '').split('/')
  if (parts[1] !== 'atomic' || parts.some(s => !/^[\w.-]+$/.test(s) || s === '.' || s === '..')) return null
  const bag = parts.slice(0, 3).join('/')
  if (parts.length === 3 && f.dirs(`test/${parts[0]}/atomic`).includes(parts[2])) return ofBag(f, bag, () => ({ units: unitsOfBag(f, uri), dormant: [] }))
  if (parts.length === 4 && f.has(`test/${uri}.json`)) return ofBag(f, bag, () => ({ units: unitsOfRecord(f, uri), dormant: [] }))
  return null
}

// brittle's summary: '# tests = a/b pass', '# asserts = c/d pass'. A
// failed test: '# <name>' heading it, its failed asserts indented below
// ('    not ok n - message', its YAML block after: actual, expected),
// then 'not ok n - name' at the top level. Each failure a record, so its
// reader acts on it exactly: { test, asserts: [{ message, actual,
// expected }], died? }; died: the test ended with no result line (a
// throw, a timeout), its failed asserts kept. A value on its key's line
// or on the more indented lines after it (an array, an object, a text
// block), joined, cut to 200 characters.
export function summary (tap) {
  const count = re => { const m = tap.match(re); return m ? { passed: Number(m[1]), total: Number(m[2]) } : null }
  const lines = tap.split('\n')
  const failures = []
  let test = null
  let failed = []
  const close = died => { if (failed.length || died === false) failures.push({ test: test ?? '(a test not named)', asserts: failed, ...(died ? { died: true } : {}) }); failed = [] }
  const stop = j => j >= lines.length || /^\s*(?:not )?ok \d+/.test(lines[j]) || /^\s*\.\.\.\s*$/.test(lines[j]) || /^# /.test(lines[j])
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]
    const a = l.match(/^(\s+)not ok \d+ - (.*?)(?: # (?:time = .*|todo.*|skip.*))?$/i)
    if (a) {
      const assert = { message: a[2], actual: null, expected: null }
      const indent = a[1].length + 2
      for (let j = i + 1; !stop(j); j++) {
        const m = lines[j].match(/^(\s+)(actual|expected):(?: (.*))?$/)
        if (!m || m[1].length !== indent) continue
        const inline = (m[3] ?? '').trim()
        const more = []
        for (let k = j + 1; !stop(k) && lines[k].match(/^\s*/)[0].length > indent; k++) more.push(lines[k].trim())
        assert[m[2]] = [inline === '|' || inline === '>' || inline === '|-' ? '' : inline, ...more].filter(Boolean).join(' ').slice(0, 200)
      }
      failed.push(assert)
      continue
    }
    const h = l.match(/^# (.*)$/)
    if (h && !/^# (?:tests|asserts|pass|fail|time|ok|not ok)\b/.test(l)) { close(true); test = h[1]; continue }
    if (/^ok \d+/.test(l)) { failed = []; test = null; continue }
    if (/^not ok \d+/.test(l)) {
      test = l.replace(/^not ok \d+ - /, '').replace(/ # time = .*$/, '')
      close(false)
      test = null
    }
  }
  close(true)
  return { tests: count(/^# tests = (\d+)\/(\d+)/m), asserts: count(/^# asserts = (\d+)\/(\d+)/m), failures }
}

// A unit's own failure, beyond its tests': one that reports no summary ran
// no test; one with no assert checked nothing, unless a test of it was
// skipped (brittle's # SKIP on its line, the counts the same). -> its line,
// null: none.
const SKIPPED = /^\s*ok \d+ - .* # SKIP\b/m
const ownFailure = (s, out) => !s.tests ? 'no test ran: no summary reported' : !s.asserts?.total && !SKIPPED.test(out) ? 'no assert: the unit checked nothing' : null

// The program the units run with. A floating instance: from a bundle, the
// package expanded into a temporary folder (its files; each native addon
// put back where require.addon looks, from the addons beside the bundle;
// the links to the modules by name), its main.js the program; removed
// after. From the package's folder: its main.js, none needed.
async function instantiate () {
  if (!bundle) return { program: join(ROOT, 'main.js'), remove: () => {} }
  const fs = await import('bare-fs')
  const { default: Bundle } = await import('bare-bundle')
  const file = fileURLToPath(bundle)
  const b = Bundle.from(fs.readFileSync(file))
  const dir = fs.mkdtempSync(join(os.tmpdir(), 'package-'))
  for (const key of Object.keys(b.files)) {
    fs.mkdirSync(dirname(join(dir, key)), { recursive: true })
    fs.writeFileSync(join(dir, key), b.read(key))
  }
  const platform = `${os.platform()}-${os.arch()}`
  // an addon resolved for several platforms: a condition each (its os, its
  // arch), this one chosen, as Bare chooses when it runs the bundle
  const pick = v => {
    if (typeof v === 'string' || !v) return v || null
    for (const [k, w] of Object.entries(v)) if (k === os.platform() || k === os.arch() || k === 'default') { const r = pick(w); if (r) return r }
    return null
  }
  for (const [from, map] of Object.entries(b.resolutions)) {
    for (const to of Object.values(map)) {
      const addon = pick(to?.addon)
      if (!addon || !from.startsWith('/modules/node_modules/')) continue
      const parts = from.slice('/modules/node_modules/'.length).split('/')
      const pkg = parts[0].startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]
      const name = JSON.parse(b.read(`/modules/node_modules/${pkg}/package.json`)).name.replace('/', '+')
      const target = join(dir, 'modules', 'node_modules', pkg, 'prebuilds', platform, `${name}.bare`)
      fs.mkdirSync(dirname(target), { recursive: true })
      fs.copyFileSync(join(dirname(file), addon.replace(/^\/\.\.\//, '')), target)
    }
  }
  const mods = join(dir, 'modules')
  for (const org of fs.readdirSync(mods).filter(n => n !== 'node_modules')) {
    if (!fs.statSync(join(mods, org)).isDirectory()) continue
    for (const mod of fs.readdirSync(join(mods, org))) {
      const pj = join(mods, org, mod, 'package.json')
      if (!fs.existsSync(pj)) continue
      const link = join(mods, 'node_modules', JSON.parse(fs.readFileSync(pj, 'utf8')).name)
      if (!fs.existsSync(link)) { fs.mkdirSync(dirname(link), { recursive: true }); fs.symlinkSync(path.relative(dirname(link), join(mods, org, mod)), link) }
    }
  }
  return { program: join(dir, 'main.js'), remove: () => fs.rmSync(dir, { recursive: true, force: true }) }
}

// A unit's environment: the run's own, PAGES its pages where given, else none.
const envOf = pages => ({ ...Object.fromEntries(os.getEnvKeys().filter(k => k !== PAGES).map(k => [k, os.getEnv(k)])), ...(pages ? { [PAGES]: JSON.stringify(pages) } : {}) })

// A unit run in its own process, bare <program> /test/<unit>: its lines,
// its summary and its own failure. -> { unit, ok, tests, asserts, failures }
function runOne (exec, program, u, pages) {
  return new Promise(resolve => {
    const child = spawn(os.execPath(), [program, `/test/${u}`], { env: envOf(pages), stdio: ['ignore', 'pipe', 'pipe'] })
    let out = ''
    child.stdout.on('data', d => { out += d })
    child.stderr.on('data', d => { out += d })
    child.on('exit', code => {
      for (const l of out.split('\n')) if (l) exec.log('debug', 'line', l)
      const s = summary(out)
      const own = ownFailure(s, out)
      if (own) s.failures.push({ test: own, asserts: [] })
      resolve({ unit: u, ok: code === 0 && !s.failures.length, ...s })
    })
  })
}

// The units, each its own process, in order, a step each at info, its
// lines at debug; given, a unit's pages by its name. -> { ok, units: [{
// unit, ok, tests, asserts, failures }] }
export async function runUnits (exec, units, given = {}) {
  const instance = await instantiate()
  try {
    const results = []
    for (const u of units) results.push(await exec.step('unit', r => `${u}: ${r.ok ? 'passed' : 'failed'}.`, () => runOne(exec, instance.program, u, given[u]), 'info'))
    return { ok: results.every(r => r.ok), units: results }
  } finally { instance.remove() }
}

// The run's report, its one writer: the run of a name or a path. From the
// package, development: into its folder, only on failure, without content.
// From the bundle, the pre-release: into the folder told
// (HAICC_REPORT_FOLDER), always, with the content told
// (HAICC_REPORT_CONTENT); not told, nothing. test-reports/<name>/<name>.json
// and <name>.md (render, report.js's; a path's nested); its package named by
// its folder, <organisation folder>/<package folder>. -> whether written.
const reportFolder = () => bundle ? (os.hasEnv('HAICC_REPORT_FOLDER') ? os.getEnv('HAICC_REPORT_FOLDER') : null) : ROOT
const packageNamed = folder => `${basename(dirname(resolve(folder)))}/${basename(resolve(folder))}`
async function writeReport (name, result) {
  const folder = reportFolder()
  if (!folder || (!bundle && result.ok)) return false
  const fs = await import('bare-fs')
  const content = bundle && os.hasEnv('HAICC_REPORT_CONTENT') ? { content: os.getEnv('HAICC_REPORT_CONTENT') } : {}
  // time: the report's date, its run's end
  const r = { package: packageNamed(folder), ...content, bare: Bare.version, date: new Date().toISOString(), set: name, ok: result.ok, units: result.units, knownIssues: result.knownIssues }
  fs.mkdirSync(join(folder, 'test-reports', name), { recursive: true })
  fs.writeFileSync(join(folder, 'test-reports', name, `${basename(name)}.json`), JSON.stringify(r, null, 2) + '\n')
  fs.writeFileSync(join(folder, 'test-reports', name, `${basename(name)}.md`), render(r))
  return true
}
// A run of a name or a path, its report around it: the package's known
// issues read, thrown where they cannot be, the report there kept;
// test-reports/<name>/ removed, then written after, with them; a throw
// written as a failure, then thrown on. fn: the run, -> { ok, units }.
// -> { ok, units, knownIssues, written }.
async function reported (name, fn) {
  const knownIssues = knownIssuesOf(await filesOf())
  const folder = reportFolder()
  if (folder) (await import('bare-fs')).rmSync(join(folder, 'test-reports', name), { recursive: true, force: true })
  let result
  // catch: a throw written as a failure, thrown on
  try { result = { ...await fn(), knownIssues } } catch (err) {
    await writeReport(name, { ok: false, units: [], knownIssues })
    throw err
  }
  return { ...result, written: await writeReport(name, result) }
}

// A name or a path that does not exist, or an input refused, thrown with
// why: its report a failure with no units, where the name can name a
// folder; a dry run's, nothing written. A report that cannot be written said
// after why.
export async function refused (name, why, dry = false) {
  const said = [why]
  // catch: its report not written, said after why, not in its place
  if (!dry && /^[\w-]+$/.test(name ?? '')) await reported(name, async () => ({ ok: false, units: [] })).catch(err => { said.push(err.message) })
  throw new Error(said.join(' '))
}

// The units of a dry run, a line each, and beneath a record's, indented,
// what its handler answers to one, once a record; a refusal its answer;
// another module's handler not called, said.
// log: the handlers' own, through the exec given them
async function dryLines (exec, units) {
  const f = await filesOf()
  const lines = []
  for (const p of new Set(units.map(u => recordPathOf(f, u)))) {
    lines.push(...units.filter(u => recordPathOf(f, u) === p).map(u => `Unit: ${u}`))
    const { handler } = recordOf(f, p)
    if (!WITH_DRY_RUN.includes(handler)) { lines.push(`  Not called: ${handler}, another module's, its dry run not known.`); continue }
    // catch: a refusal, its answer to the dry run
    const answer = await handled(exec, f, p, { flags: { 'dry-run': true } }).catch(err => err.message)
    lines.push(...answer.split('\n').map(l => `  ${l}`))
  }
  return lines
}

// The answer of a run by its request (test/run-bag <name>, test/run
// <URI>, test/run-changed), of what it runs, { units, dormant }, a changed
// run's pages given and its lines on what is left out with them, { given,
// leftOut }: the outcome first, a failed unit a line, what is left out, a
// dormant bag a line, the known issues a line each
// where no report is written, its report attached; not ok when a unit
// failed; no unit, passed, nothing run. A dry run: its units, their
// handlers' answers to one, and the dormant bags, nothing run.
export async function answerOf (exec, asked, name, { units, dormant, given, leftOut: notCalled = [] }, dry) {
  const counted = `${units.length} ${units.length === 1 ? 'unit' : 'units'}`
  const leftOut = [...notCalled, ...dormant.map(p => `Dormant: ${p}, left out.`)]
  if (dry) {
    exec.log('info', 'dryRun', `${asked}: ${counted}.`)
    return { message: [`Dry run: ${asked}, ${counted}, nothing run.`, ...await dryLines(exec, units), ...leftOut].join('\n'), attachments: [{ name: 'targets', type: 'targets', value: units }] }
  }
  const result = await reported(name, () => runUnits(exec, units, given))
  const failed = result.units.filter(u => !u.ok)
  const outcome = failed.length ? `Failed: ${asked}, ${failed.length} of ${counted}.` : `Passed: ${asked}, ${units.length ? counted : 'nothing run'}.`
  const message = [
    outcome,
    ...failed.map(u => `${u.unit}: ${u.failures.map(failureLine).join('; ') || 'failed'}`),
    ...leftOut,
    ...result.written ? [] : result.knownIssues.map(k => `Known issue: ${k.page}: ${k.issue}`)
  ].join('\n')
  exec.log('info', failed.length ? 'failed' : 'passed', outcome)
  return { ok: result.ok, message, attachments: [{ name: 'report', type: 'report', value: { target: asked, ok: result.ok, units: result.units, knownIssues: result.knownIssues } }] }
}

const pagesGiven = () => os.hasEnv(PAGES) ? JSON.parse(os.getEnv(PAGES)) : []

// A unit's own process, its entry /test/<unit>: its record found, the rest
// of the unit's path its args (units': the module, <org>/<module>), else
// the pages a changed run gives it (PAGES), none otherwise; the record's
// handler called, its tests run in this process. Its exec: a line
// on standard error for error and warn, the rest kept off its output.
export async function unit (u) {
  const f = await filesOf()
  const p = recordPathOf(f, u)
  if (!p) throw new Error(`no such unit: ${u}, no record on its path`)
  // console: a unit's own exec, its errors and warnings on standard error, kept off brittle's output
  const exec = { log: (level, event, line) => { if (level === 'error' || level === 'warn') console.error(`${level} ${event}: ${line}`) }, step: async (event, line, fn) => fn() }
  return handled(exec, f, p, { args: u === p ? pagesGiven() : [u.slice(p.length + 1)] })
}

// A file from the package's top, as a URL to import, where it runs: its
// folder's, else the bundle's own.
export const urlOf = (f, p) => f.root ? pathToFileURL(join(f.root, p)).href : `${bundle}/${p}`
