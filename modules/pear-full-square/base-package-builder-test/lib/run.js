// The test run, shared by the module's handlers (lib/README.md; README.md,
// "The run" and "The report"): the bags and records found where it runs, a
// name resolved by test/bags.json, each unit started in its own process,
// its brittle output read into a summary; the run's report written around
// it, its one writer. And unit, a unit's own process: its record's handler
// called there.
//   a record   test/<family>/atomic/<bag>/<test>.json, { handler, input },
//              its path <family>/atomic/<bag>/<test>; a unit, but units',
//              a unit a carried module, <record's path>/<org>/<module>
//   a bag      atomic, a folder of records; composite, its members.json, {
//              bags }, each resolved by name, down to the atomic ones
//   a unit     started as <program> /test/<unit>, the program the bundle's
//              floating instance's main.js, else the package's main.js
// Read where it runs: from the package's folder, this file at
// modules/<org>/<module>/lib/, the package four folders up; or from the
// bundle's own files when run from it.
import os from 'bare-os'
import { spawn } from 'bare-subprocess'
import { URL, fileURLToPath, pathToFileURL } from 'bare-url'
import path from 'bare-path'
import { render, failureLine } from './report.js'

const { join, dirname, basename, resolve } = path

// Run from a bundle: the bundle, else null (run from the package's folder).
const at = import.meta.url
const bundle = at.includes('.bundle/') ? at.slice(0, at.indexOf('.bundle/') + '.bundle'.length) : null
// The package's folder, run from it.
const ROOT = bundle ? null : fileURLToPath(new URL('../../../../', at))
// The units handler: its record a unit a carried module.
const UNITS = 'pear-full-square/base-package-builder-test/units'
const BAGS = 'test/bags.json'

// The package's files, where it runs from, read once: the bundle's own
// (its file read with bare-bundle), else its folder. -> { root, has(p),
// read(p), dirs(p), files(p) }, each p a path from the package's top; dirs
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
    const under = p => keys.filter(k => k.startsWith(`/${p}/`)).map(k => k.slice(p.length + 2))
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
// A record's units: itself; units' a unit a carried module.
const unitsOfRecord = (f, p) => recordOf(f, p).handler === UNITS ? modulesOf(f).map(m => `${p}/${m}`) : [p]
// An atomic bag's units, by its path: each record's, in name order.
const unitsOfBag = (f, p) => f.files(`test/${p}`).filter(n => n.endsWith('.json')).flatMap(n => unitsOfRecord(f, `${p}/${n.slice(0, -'.json'.length)}`))

// The bags' index, test/bags.json: each name its folders.
export const bagsOf = f => f.has(BAGS) ? JSON.parse(f.read(BAGS)) : {}
// A name's units: every bag of that name, atomic and composite alike,
// across the families, a composite's members resolved by name, down to the
// atomic ones, each unit once, in order; a name met again on its way
// skipped. null: no such name.
export function unitsOfName (f, name, bags = bagsOf(f), seen = new Set()) {
  if (!Object.hasOwn(bags, name)) return null
  seen.add(name)
  const units = bags[name].flatMap(p => p.split('/')[1] === 'atomic'
    ? unitsOfBag(f, p)
    : JSON.parse(f.read(`test/${p}/members.json`)).bags.filter(m => !seen.has(m)).flatMap(m => unitsOfName(f, m, bags, seen) ?? []))
  return [...new Set(units)]
}
// A path's units: <family>/atomic/<bag> a bag, <family>/atomic/<bag>/<test>
// a test. null: neither.
export function unitsOfPath (f, uri) {
  const parts = String(uri ?? '').split('/')
  if (parts[1] !== 'atomic' || parts.some(s => !/^[\w.-]+$/.test(s) || s === '.' || s === '..')) return null
  if (parts.length === 3 && f.dirs(`test/${parts[0]}/atomic`).includes(parts[2])) return unitsOfBag(f, uri)
  if (parts.length === 4 && f.has(`test/${uri}.json`)) return unitsOfRecord(f, uri)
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

// A unit run in its own process, bare <program> /test/<unit>: its lines,
// its summary and its own failure. -> { unit, ok, tests, asserts, failures }
function runOne (exec, program, u) {
  return new Promise(resolve => {
    const child = spawn(os.execPath(), [program, `/test/${u}`], { stdio: ['ignore', 'pipe', 'pipe'] })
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
// lines at debug. -> { ok, units: [{ unit, ok, tests, asserts, failures }] }
export async function runUnits (exec, units) {
  const instance = await instantiate()
  try {
    const results = []
    for (const u of units) results.push(await exec.step('unit', r => `${u}: ${r.ok ? 'passed' : 'failed'}.`, () => runOne(exec, instance.program, u), 'info'))
    return { ok: results.every(r => r.ok), units: results }
  } finally { instance.remove() }
}

// The run's report, its one writer: the run of a name or a path. From the
// package, development: into its folder, only on failure, without content.
// From the bundle, the pre-release: into the folder told
// (HAICC_REPORT_FOLDER), always, with the content told
// (HAICC_REPORT_CONTENT); not told, nothing. test-reports/<name>/<name>.json
// and <name>.md (render, report.js's; a path's nested); its package named by
// its folder, <organisation folder>/<package folder>.
const reportFolder = () => bundle ? (os.hasEnv('HAICC_REPORT_FOLDER') ? os.getEnv('HAICC_REPORT_FOLDER') : null) : ROOT
const packageNamed = folder => `${basename(dirname(resolve(folder)))}/${basename(resolve(folder))}`
async function writeReport (name, result) {
  const folder = reportFolder()
  if (!folder || (!bundle && result.ok)) return
  const fs = await import('bare-fs')
  const content = bundle && os.hasEnv('HAICC_REPORT_CONTENT') ? { content: os.getEnv('HAICC_REPORT_CONTENT') } : {}
  // time: the report's date, its run's end
  const r = { package: packageNamed(folder), ...content, bare: Bare.version, date: new Date().toISOString(), set: name, ok: result.ok, units: result.units }
  fs.mkdirSync(join(folder, 'test-reports', name), { recursive: true })
  fs.writeFileSync(join(folder, 'test-reports', name, `${basename(name)}.json`), JSON.stringify(r, null, 2) + '\n')
  fs.writeFileSync(join(folder, 'test-reports', name, `${basename(name)}.md`), render(r))
}
// A run of a name or a path, its report around it: test-reports/<name>/
// removed first, written after; a throw written as a failure, then thrown
// on. fn: the run, -> { ok, units }.
async function reported (name, fn) {
  const folder = reportFolder()
  if (folder) (await import('bare-fs')).rmSync(join(folder, 'test-reports', name), { recursive: true, force: true })
  let result
  // catch: a throw written as a failure, thrown on
  try { result = await fn() } catch (err) {
    await writeReport(name, { ok: false, units: [] })
    throw err
  }
  await writeReport(name, result)
  return result
}

// A name or a path refused, thrown: its report a failure with no units,
// where the name can name a folder; a dry run's, nothing written.
export async function refused (name, why, dry = false) {
  if (!dry && /^[\w-]+$/.test(name ?? '')) await reported(name, async () => ({ ok: false, units: [] }))
  throw new Error(why)
}

// The answer of a run by its request (test/run-bag <name>, test/run
// <URI>): the outcome first, a failed unit a line, its report attached;
// not ok when a unit failed. A dry run: its units, nothing run.
export async function answerOf (exec, asked, name, units, dry) {
  const counted = `${units.length} ${units.length === 1 ? 'unit' : 'units'}`
  if (dry) {
    exec.log('info', 'dryRun', `${asked}: ${counted}.`)
    return { message: [`Dry run: ${asked}, ${counted}, nothing run.`, ...units.map(u => `Unit: ${u}`)].join('\n'), attachments: [{ name: 'targets', type: 'targets', value: units }] }
  }
  const result = await reported(name, () => runUnits(exec, units))
  const failed = result.units.filter(u => !u.ok)
  const message = failed.length ? [`Failed: ${asked}, ${failed.length} of ${counted}.`, ...failed.map(u => `${u.unit}: ${u.failures.map(failureLine).join('; ') || 'failed'}`)].join('\n') : `Passed: ${asked}, ${counted}.`
  exec.log('info', failed.length ? 'failed' : 'passed', message.split('\n')[0])
  return { ok: result.ok, message, attachments: [{ name: 'report', type: 'report', value: { target: asked, ok: result.ok, units: result.units } }] }
}

// A unit's own process, its entry /test/<unit>: its record found, the
// longest path of the unit with one, the rest its args (units': the
// module, <org>/<module>); the record's handler, its module's index.js
// among the package's modules, called with { uri: [<record's path>],
// input, args, flags }, its tests run in this process. Its exec: a line
// on standard error for error and warn, the rest kept off its output.
export async function unit (u) {
  const f = await filesOf()
  const parts = u.split('/')
  let n = parts.length
  while (n > 0 && !f.has(`test/${parts.slice(0, n).join('/')}.json`)) n--
  if (!n) throw new Error(`no such unit: ${u}, no record on its path`)
  const p = parts.slice(0, n).join('/')
  const record = recordOf(f, p)
  const [org, mod, fn] = record.handler.split('/')
  const m = await import(new URL(`../../../${org}/${mod}/index.js`, at).href)
  // console: a unit's own exec, its errors and warnings on standard error, kept off brittle's output
  const exec = { log: (level, event, line) => { if (level === 'error' || level === 'warn') console.error(`${level} ${event}: ${line}`) }, step: async (event, line, fn) => fn() }
  return m[fn](exec, { uri: [p], input: record.input, args: parts.length > n ? [parts.slice(n).join('/')] : [], flags: {} })
}

// A file from the package's top, as a URL to import, where it runs: its
// folder's, else the bundle's own.
export const urlOf = (f, p) => f.root ? pathToFileURL(join(f.root, p)).href : `${bundle}/${p}`
