// The package's dispatcher, its bundle's main: the fixed main.js, the same
// in every package, copied to the package's root by package/assemble
// (dispatcher/README.md; base-package-builder's README.md, "The
// dispatcher"). Nothing in it is the package's own: what it dispatches it
// reads at run time, from the package's folder, or from the bundle's own
// files when run from it: the mapping (handlers/mapping/mapping.json,
// checked at assembly and at bundling, read here as it is), the handlers
// (each imported by its entry's path), the tests (each test folder's
// run.js, each carried module's unit tests) and the sets (test/<set>.json).
// run(target, { args, flags, exec, dryRun, print, env }), two forms.
// <protocol>/<action>: an entry of its handler mapping (the package's and
// the reserved bundle/run, bundle/deploy, bundle/test <unit>), answering one
// structure, { target, ok, message, attachments }, a refusal with refused
// true; HAICC_BUILD in the environment, a standalone run: an entry run only
// if its build flag holds. /...: today's entries by path, the aliases
// meanwhile, unchecked. Started as the program (bare <package>.bundle
// [target] ..., or bare main.js from its folder): the target (an entry:
// its answer the last line, exit 0 ok, 1 not, 2 refused; bundle/run and
// /run its program, the target taken off; a known path, /deploy <folder>
// its unpacking; anything else, none among it, /run, every argument
// run.js's, as before the handler mapping: the fallback).
// A handler: fn(exec, form), exec the caller's as given (else the command
// line's), --dry-run passed on to it with the flags (form.flags['dry-run']).
// Its test run the one writer of its report: the set's top-level run, its
// units never; from the package only on failure, from the bundle always,
// into HAICC_REPORT_FOLDER and with HAICC_REPORT_CONTENT, which
// package/test sets; the set's report removed before it runs; every
// failure in it, a thrown error, no test ran and a refusal among them.
// Imported: nothing runs, nothing read, no handler loaded.
import os from './modules/node_modules/bare-os/index.js'
import { URL, fileURLToPath } from './modules/node_modules/bare-url/index.js'
import path from './modules/node_modules/bare-path/index.js'
import { spawn } from './modules/node_modules/bare-subprocess/index.js'
import { render, failureLine } from './dispatcher/report.js'

const { join, dirname, basename, resolve } = path

// Run from a bundle: the bundle, else null (run from the package's folder).
const bundle = import.meta.url.includes('.bundle/') ? import.meta.url.slice(0, import.meta.url.indexOf('.bundle/') + '.bundle'.length) : null
// The program to start a unit with: this bundle, else this main.js (its folder).
export const self = new URL(bundle ?? import.meta.url).pathname

// The package's files, where it runs from, read once: the bundle's own
// (its file read with bare-bundle), else its folder. -> { has(p), read(p),
// dirs(p), files(p) }, each p a path from the package's top; dirs and files
// the folders and the files directly in p, in name order.
let opened = null
const filesOf = () => (opened ??= open())
async function open () {
  const fs = await import('./modules/node_modules/bare-fs/index.js')
  if (bundle) {
    const { default: Bundle } = await import('./modules/node_modules/bare-bundle/index.js')
    const b = Bundle.from(fs.readFileSync(fileURLToPath(bundle)))
    const keys = Object.keys(b.files)
    const under = p => keys.filter(k => k.startsWith(`/${p}/`)).map(k => k.slice(p.length + 2))
    return {
      has: p => b.exists(`/${p}`),
      read: p => b.read(`/${p}`).toString(),
      dirs: p => [...new Set(under(p).filter(r => r.includes('/')).map(r => r.split('/')[0]))].sort(),
      files: p => under(p).filter(r => !r.includes('/')).sort()
    }
  }
  const root = fileURLToPath(new URL('.', import.meta.url))
  const at = p => join(root, p)
  const isDir = p => fs.existsSync(at(p)) && fs.statSync(at(p)).isDirectory()
  const list = (p, dirs) => isDir(p) ? fs.readdirSync(at(p)).sort().filter(n => isDir(join(p, n)) === dirs) : []
  return {
    has: p => fs.existsSync(at(p)),
    read: p => fs.readFileSync(at(p), 'utf8'),
    dirs: p => list(p, true),
    files: p => list(p, false)
  }
}

// The entry points a package may have, each a file at its top.
const ENTRY_POINTS = ['run', 'protocol', 'deploy']
// In situ: a unit whose name ends -in-situ, a set that names one, whatever
// else it names (through the sets it names too); not a unit of bundle/test
// (they need a running mrepo), reached by their / form.
const inSitu = name => name.endsWith('-in-situ')
// A set's names, all the way down: its own, and those of each set it
// names, each set once.
function namesOf (set, sets, seen = new Set()) {
  if (seen.has(set)) return []
  seen.add(set)
  return (sets[set] ?? []).flatMap(n => [n, ...namesOf(`/test/${n}`, sets, seen)])
}

// The package's test folders, both layouts: split, the generic ones in
// test/generic/ and its own in test/specific/; the old one, mixed, each in
// test/ itself. -> [{ name, at }], at the folder's path from the package's
// top: the mixed, then the generic, then its own, each in name order.
const LAYOUT = ['generic', 'specific']
const testFolders = f => [
  ...f.dirs('test').filter(n => !LAYOUT.includes(n)).map(n => ({ name: n, at: `test/${n}` })),
  ...LAYOUT.flatMap(l => f.dirs(`test/${l}`).map(n => ({ name: n, at: `test/${l}/${n}` })))
]

// The test units, by their / form, each its files: the package's tests, a
// folder each (its run.js; test/modules/, test/generic/modules/, the group
// of the modules' units, not one); the generic tests a carried module
// provides (mrepo-base-info's info and info-in-situ, pkgm-base-check's
// code, mrepo, mrepo-in-situ and package), where the package has no
// folder of that name; and each carried module's unit tests
// (modules/<org>/<module>/test/*/*.test.js: any .test.js directly in a
// folder of its test/, not flat in test/, not deeper).
const PROVIDED = {
  'pear-full-square/mrepo-base-info': ['info', 'info-in-situ'],
  'pear-full-square/pkgm-base-check': ['code', 'mrepo', 'mrepo-in-situ', 'package']
}
function unitsOf (f) {
  const units = {}
  for (const { name, at } of testFolders(f)) {
    if (name !== 'modules' && !units[`/test/${name}`] && f.has(`${at}/run.js`)) units[`/test/${name}`] = [`./${at}/run.js`]
  }
  for (const [m, names] of Object.entries(PROVIDED)) {
    for (const n of names) if (!units[`/test/${n}`] && f.has(`modules/${m}/validate/${n}.test.js`)) units[`/test/${n}`] = [`./modules/${m}/validate/${n}.test.js`]
  }
  for (const org of f.dirs('modules').filter(n => n !== 'node_modules')) {
    for (const mod of f.dirs(`modules/${org}`)) {
      const t = `modules/${org}/${mod}/test`
      const files = f.dirs(t).flatMap(n => f.files(`${t}/${n}`).filter(x => x.endsWith('.test.js')).map(x => `./${t}/${n}/${x}`))
      if (files.length) units[`/test/modules/${org}/${mod}`] = files
    }
  }
  return units
}

// The sets, by their / form: test/<set>.json, { description, tests:
// [<name>...] }. Split, the package's own tests, test/specific/, named in
// no set, found there: each first in validate and full, one named
// <name>-in-situ in validate-in-situ instead.
function setsOf (f) {
  const sets = {}
  for (const n of f.files('test').filter(n => n.endsWith('.json'))) {
    const s = JSON.parse(f.read(`test/${n}`))
    if (Array.isArray(s.tests)) sets[`/test/${n.slice(0, -5)}`] = s.tests
  }
  const own = testFolders(f).filter(t => t.at.startsWith('test/specific/')).map(t => t.name)
  const into = (set, names) => { if (sets[set] && names.length) sets[set] = [...names, ...sets[set].filter(n => !names.includes(n))] }
  for (const s of ['/test/validate', '/test/full']) into(s, own.filter(n => !inSitu(n)))
  into('/test/validate-in-situ', own.filter(inSitu))
  return sets
}

// The units bundle/test takes, by name: each test unit and set but the
// in-situ ones, and modules where it carries modules with tests.
function testsOf (units, sets) {
  const names = []
  for (const s of Object.keys(sets)) if (!inSitu(s) && !namesOf(s, sets).some(inSitu)) names.push(s.slice('/test/'.length))
  if (Object.keys(units).some(u => u.startsWith('/test/modules/'))) names.push('modules')
  for (const u of Object.keys(units)) if (!inSitu(u)) names.push(u.slice('/test/'.length))
  return [...new Set(names)]
}

// The handler mapping, each entry by its <protocol>/<action>: the package's
// (handlers/mapping/mapping.json, read as it is: checked at assembly and
// at bundling), then the reserved, bundle's, each build true, runtime
// false: bundle/run (a run.js), bundle/deploy (always: reserved),
// bundle/test (always, its unit an argument).
const MAPPING = 'handlers/mapping/mapping.json'
function mappingOf (f, entries) {
  const all = f.has(MAPPING) ? { ...JSON.parse(f.read(MAPPING)) } : {}
  const made = (action, input, output) => ({ protocol: 'bundle', action, input, output, handler: null, build: true, runtime: false })
  if (entries['/run']) all['bundle/run'] = made('run', 'args', 'exit code')
  all['bundle/deploy'] = made('deploy', 'folder', 'deployed')
  all['bundle/test'] = made('test', 'unit', 'report')
  return all
}

// The package as it is read, once: its entry points (each loaded when
// called), its units, its sets, the units bundle/test takes, its mapping
// and the protocols it has (bundle always).
let read = null
const packageOf = () => (read ??= readPackage())
async function readPackage () {
  const f = await filesOf()
  const entries = Object.fromEntries(ENTRY_POINTS.filter(e => f.has(`${e}.js`)).map(e => [`/${e}`, () => import(`./${e}.js`)]))
  const units = unitsOf(f)
  const sets = setsOf(f)
  const mapping = mappingOf(f, entries)
  const protocols = [...new Set(['bundle', ...Object.values(mapping).map(e => e.protocol)])]
  return { entries, units, sets, tests: testsOf(units, sets), mapping, protocols }
}
// A unit's tests loaded here, its files imported one after another, in
// order: brittle's report, its exit code.
async function load (files) {
  for (const file of files) await import(file)
}
// A mapped entry's handler: its module's index.js, by the entry's path
// (<org>/<module>/<function>), loaded when it is called.
const handlerOf = e => import(`./modules/${e.handler.split('/').slice(0, 2).join('/')}/index.js`)

// What a target runs: its units (a set, /test/modules, a unit); null: none.
function expandIn (p, target) {
  if (p.units[target]) return [target]
  if (target === '/test/modules') return Object.keys(p.units).filter(u => u.startsWith('/test/modules/'))
  if (p.sets[target]) return p.sets[target].flatMap(n => expandIn(p, `/test/${n}`) ?? [])
  return null
}
export const expand = async target => expandIn(await packageOf(), target)

// The test run's report, its one writer: the top-level run of a set
// (bundle/test <unit>, /test/<set>), the units never. From the package,
// development: into its folder, only on failure, without content. From
// the bundle, the pre-release: into the folder told (HAICC_REPORT_FOLDER),
// always, with the content told (HAICC_REPORT_CONTENT); not told, nothing.
// test-reports/<set>/<set>.json and <set>.md (render, dispatcher/report.js's),
// the set's report removed before the run; its package named by its
// folder, <organisation folder>/<package folder>.
const reportFolder = () => bundle ? (os.hasEnv('HAICC_REPORT_FOLDER') ? os.getEnv('HAICC_REPORT_FOLDER') : null) : fileURLToPath(new URL('.', import.meta.url))
const packageNamed = folder => `${basename(dirname(resolve(folder)))}/${basename(resolve(folder))}`
// A set's report, as data and to read, by set.
const reportPath = set => join('test-reports', set, `${set}.json`)
const readablePath = set => join('test-reports', set, `${set}.md`)
// The run's report written: from the package only on failure.
async function writeReport (set, result) {
  const folder = reportFolder()
  if (!folder || (!bundle && result.ok)) return
  const fs = await import('./modules/node_modules/bare-fs/index.js')
  const content = bundle && os.hasEnv('HAICC_REPORT_CONTENT') ? { content: os.getEnv('HAICC_REPORT_CONTENT') } : {}
  // time: the report's date, its run's end
  const r = { package: packageNamed(folder), ...content, bare: Bare.version, date: new Date().toISOString(), set, ok: result.ok, units: result.units }
  fs.mkdirSync(join(folder, dirname(reportPath(set))), { recursive: true })
  fs.writeFileSync(join(folder, reportPath(set)), JSON.stringify(r, null, 2) + '\n')
  fs.writeFileSync(join(folder, readablePath(set)), render(r))
}
// A set run, its report around it: removed first, written after; a throw
// written as a failure, then thrown on. fn: the run, -> { ok, units }.
async function reported (set, fn) {
  const folder = reportFolder()
  if (folder) (await import('./modules/node_modules/bare-fs/index.js')).rmSync(join(folder, dirname(reportPath(set))), { recursive: true, force: true })
  let result
  // catch: a throw written as a failure, thrown on
  try { result = await fn() } catch (err) {
    await writeReport(set, { ok: false, units: [] })
    throw err
  }
  await writeReport(set, result)
  return result
}
// A set refused: its report, a failure with no units (a name a set could have).
const refusedReport = name => /^[\w-]+$/.test(name ?? '') ? reported(name, async () => ({ ok: false, units: [] })) : null

// Every target in the / form: the entries, the sets, the modules, the units.
const slashForms = p => [...Object.keys(p.entries), ...Object.keys(p.sets), ...(Object.keys(p.units).some(u => u.startsWith('/test/modules/')) ? ['/test/modules'] : []), ...Object.keys(p.units)]

// The <protocol>/<action> form: a target under a protocol the mapping has
// (bundle always).
const isEntry = (p, target) => typeof target === 'string' && p.protocols.some(x => target.startsWith(`${x}/`))
// The / form: a target by path.
const isSlash = target => typeof target === 'string' && target.startsWith('/')
// Imported, neither an entry nor a / form (another protocol, an unknown
// first argument, none): refused, the one structure, never thrown.
const unknown = target => refusal(target || null, target ? `Refused: no such target, ${target}: neither an entry nor a / form (a dry run of bundle/ lists them).` : 'Refused: no target, name an entry or a / form (a dry run of bundle/ lists them).')

// imported: a target in the <protocol>/<action> form answers the one
// structure (a refusal returned, never thrown), one neither an entry nor a
// / form refused alike; a / form as before (an unknown one thrown); args
// and flags a handler's, dryRun passed on to it with the flags, exec the
// caller's (else the command line's), print a test's unit lines and a
// deploy's steps (else standard error), env added to each unit's environment.
export async function run (target = '/run', { args = [], flags = {}, exec = null, dryRun = false, print = null, env = null } = {}) {
  const p = await packageOf()
  if (isEntry(p, target)) return answerFor(p, target, { args, flags, exec, dryRun, print, env, imported: true })
  if (!isSlash(target)) return unknown(target)
  if (target === '/') {
    if (dryRun) return slashForms(p)
    throw new Error('/ is not run: name an entry (a dry run lists them)')
  }
  if (p.entries[target]) return dryRun ? [target] : p.entries[target]()
  const units = expandIn(p, target)
  if (!units) throw new Error(`no such entry: ${target}`)
  if (dryRun) return units
  if (p.sets[target]) return reported(target.slice('/test/'.length), () => runUnits(target, units, { print, env }))
  return runUnits(target, units, { print, env })
}

// A standalone run: HAICC_BUILD in the environment (set, any value), read
// at each run; a unit started inherits it.
const standalone = () => os.hasEnv('HAICC_BUILD')
// The one output structure; a refusal, the dispatcher's own, before anything runs.
const answer = (target, ok, message, attachments = []) => ({ target, ok, message, attachments })
const refusal = (target, message) => ({ target, ok: false, refused: true, message, attachments: [] })
// A unit's name in the form called (/test/x: bundle/test x).
const called = unit => `bundle/test ${unit.slice('/test/'.length)}`

// The levels, the most kept first: error and warn always.
const LEVELS = ['error', 'warn', 'info', 'verbose', 'debug']
// An entry's name in a log event, JS style: its protocol's segments and its
// action, dotted, each camelCase (bundle/base-push: bundle.basePush).
const eventOf = (protocol, action) => [...protocol.split('/'), action].map(s => s.replace(/-([a-z0-9])/g, (m, c) => c.toUpperCase())).join('.')
// The command line's exec: log(level, event, line) and step(event, line, fn,
// level = 'verbose'), each entry a line on standard error: <level>
// <protocol>.<action>.<event>: <line>, JS style, a step's
// (<ms> ms) after it, its line said once its result is there (a function of
// it), a step that throws logged, then thrown on; kept to the level given
// (info by default; one of LEVELS, answerFor refusing another). Another
// member refused, named.
function execOf (protocol, action, level = 'info') {
  const most = Math.max(LEVELS.indexOf(level), 1)
  const name = eventOf(protocol, action)
  // console: the command line's exec, its entries on standard error
  const out = line => console.error(line)
  const log = (lvl, event, line) => { if (LEVELS.indexOf(lvl) <= most) out(`${lvl} ${name}.${event}: ${line}`) }
  const step = async (event, line, fn, lvl = 'verbose') => {
    // time: the exec measures a step for the action
    const began = Date.now()
    let r
    try { r = await fn() } catch (err) {
      // time: the step's time said with its failure
      log(lvl, event, `${(typeof line === 'function' ? event : line).replace(/\.$/, '')}: failed, ${err.message} (${Date.now() - began} ms)`)
      throw err
    }
    // time: the step's time said after its line
    log(lvl, event, `${typeof line === 'function' ? line(r) : line} (${Date.now() - began} ms)`)
    return r
  }
  return new Proxy({ log, step }, {
    get (given, k) {
      if (typeof k !== 'string' || k === 'then' || k in given) return given[k]
      throw new Error(`exec.${k}: not given here, a standalone run's exec has log and step only`)
    }
  })
}

// A target in the <protocol>/<action> form answered: refused (an unknown
// --log level, bundle/ not a dry run, no such entry, not build under
// HAICC_BUILD, bundle/deploy without deploy.js or a folder, bundle/test
// without a unit it takes, bundle/run imported), a dry run (the targets
// attached: bundle/ every entry, its flags, then the / forms; a test its
// units; bundle/run and bundle/deploy the entry), or run: a test its units,
// each its own process (its unit lines through print), its result attached
// as report, its names in the form called; bundle/deploy the package
// unpacked (its steps through print); a mapped handler, fn(exec, form),
// exec the caller's as given, else the command line's, form { protocol,
// action, uri, args, flags }, --dry-run among the flags on a dry run, its
// message and attachments (a text: its message), a throw not ok, its
// message the error's.
async function answerFor (p, target, { args = [], flags = {}, exec = null, dryRun = false, print = null, env = null, level = 'info', imported = false }) {
  if (!LEVELS.includes(level)) return refusal(target, `Refused: --log=${level}, not a level: ${LEVELS.join(', ')}.`)
  if (target === 'bundle/') {
    if (!dryRun) return refusal(target, 'Refused: bundle/ is not run, name an entry (a dry run lists them).')
    const listed = Object.entries(p.mapping).map(([t, e]) => ({ target: t, build: e.build, runtime: e.runtime }))
    return answer(target, true, `Dry run: bundle/, ${listed.length} entries and the / forms, nothing run.`, [{ name: 'targets', type: 'targets', value: [...listed, ...slashForms(p)] }])
  }
  const e = p.mapping[target]
  if (!e) return refusal(target, `Refused: no such entry, ${target} (a dry run of bundle/ lists them).`)
  if (!e.build && standalone()) return refusal(target, `Refused: ${target} is not run standalone, its build flag false (HAICC_BUILD set).`)
  if (target === 'bundle/deploy' && !p.entries['/deploy']) return refusal(target, 'Refused: bundle/deploy, no deploy.js: this package cannot unpack itself.')
  // console: a test's unit lines, a deploy's steps, on standard error unless the caller takes them
  const out = print ?? (line => console.error(line))
  if (target === 'bundle/test') {
    const [name] = args
    if (!p.tests.includes(name)) {
      if (!dryRun) await refusedReport(name)
      return refusal(target, name ? `Refused: bundle/test ${name}, no such unit (bundle/test takes ${p.tests.join(', ')}).` : `Refused: bundle/test needs a unit, bundle/test <unit>: ${p.tests.join(', ')}.`)
    }
    const asked = `bundle/test ${name}`
    const units = expandIn(p, `/test/${name}`)
    const counted = `${units.length} ${units.length === 1 ? 'unit' : 'units'}`
    if (dryRun) return answer(target, true, `Dry run: ${asked}, ${counted}, nothing run.`, [{ name: 'targets', type: 'targets', value: units.map(called) }])
    let result
    try {
      result = await reported(name, async () => {
        const r = await runUnits(`/test/${name}`, units, { print: out, env, name: called })
        return { ...r, units: r.units.map(u => ({ ...u, unit: called(u.unit) })) }
      })
    } catch (err) {
      // catch: its units not run (the instance not made, a unit not started): not ok, the error's text
      return answer(target, false, `Failed: ${asked}, ${err?.message ?? String(err)}`)
    }
    const report = { target: asked, ok: result.ok, units: result.units }
    const failed = report.units.filter(u => !u.ok)
    const message = failed.length ? [`Failed: ${asked}, ${failed.length} of ${counted}.`, ...failed.map(u => `${u.unit}: ${u.failures.map(failureLine).join('; ') || 'failed'}`)].join('\n') : `Passed: ${asked}, ${counted}.`
    return answer(target, report.ok, message, [{ name: 'report', type: 'report', value: report }])
  }
  // a dry run of a reserved entry with no handler (bundle/run, bundle/deploy): the entry
  if (dryRun && !e.handler) return answer(target, true, `Dry run: ${target}, nothing run.`, [{ name: 'targets', type: 'targets', value: [e] }])
  if (target === 'bundle/run' && imported) return refusal(target, 'Refused: bundle/run is a program, run from the command line, not imported.')
  if (target === 'bundle/deploy') {
    const [folder] = args
    if (!folder) return refusal(target, 'Refused: bundle/deploy needs a folder, bundle/deploy <folder>.')
    try {
      const { code, dir } = await deployWith(p, folder, out, out)
      return code === 0 ? answer(target, true, `Deployed: the package unpacked into ${dir}.`) : answer(target, false, `Not deployed: its deploy answered ${code} for ${dir}.`)
    } catch (err) {
      // catch: what the package's deploy threw, or its entry failing to load: not ok, its message the answer's
      return answer(target, false, err?.message ?? String(err))
    }
  }
  try {
    const m = await handlerOf(e)
    const fn = m[e.handler.slice(e.handler.lastIndexOf('/') + 1)]
    const a = await fn(exec ?? execOf(e.protocol, e.action, level), { protocol: e.protocol, action: e.action, uri: ['.'], args, flags: dryRun ? { ...flags, 'dry-run': true } : flags })
    return typeof a === 'string' ? answer(target, true, a) : answer(target, true, a?.message ?? '', a?.attachments ?? [])
  } catch (err) {
    // catch: what the handler threw, or its module failing to load: not ok, its message the answer's
    return answer(target, false, err?.message ?? String(err))
  }
}

// An entry's arguments on the command line: --x=y a flag { x: 'y' }, --x
// { x: true }, the rest args; --dry-run the dispatcher's, passed on to a
// handler with the flags; --log=<level> the dispatcher's.
function parsed (argv) {
  const out = { args: [], flags: {}, dryRun: false, level: 'info' }
  for (const a of argv) {
    if (a === '--dry-run') out.dryRun = true
    else if (a.startsWith('--log=')) out.level = a.slice('--log='.length)
    else if (a.startsWith('--') && a.includes('=')) out.flags[a.slice(2, a.indexOf('='))] = a.slice(a.indexOf('=') + 1)
    else if (a.startsWith('--')) out.flags[a.slice(2)] = true
    else out.args.push(a)
  }
  return out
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

// The units, each its own process (bare <program> <unit>), in order: the
// result { target, ok, units: [{ unit, ok, tests, asserts, failures }] }.
// A floating instance: from a bundle, the package expanded into a temporary
// folder (its files; each native addon put back where require.addon looks,
// from the addons beside the bundle; the links to the modules by name), its
// main.js the program the units run with; removed after. From the
// package's folder: none needed.
export async function instantiate () {
  if (!bundle) return { program: self, remove: () => {} }
  const fs = await import('./modules/node_modules/bare-fs/index.js')
  const { default: Bundle } = await import('./modules/node_modules/bare-bundle/index.js')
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

// env: added to each unit's environment (runtime run: MREPO, the mrepo's
// directory, and PACKAGE, for the in-situ tests). name: a unit's name as
// its heading says it (the form called); each unit started by its / form.
export async function runUnits (target, units, { program = null, print = null, env = null, name = u => u } = {}) {
  const instance = program ? { program, remove: () => {} } : await instantiate()
  try { return await runEach(target, units, instance.program, print, env, name) } finally { instance.remove() }
}

async function runEach (target, units, program, print, extra, name) {
  const env = extra ? { ...Object.fromEntries(os.getEnvKeys().map(k => [k, os.getEnv(k)])), ...extra } : undefined
  const results = []
  for (const u of units) {
    if (print) print(`# ${name(u)}`)
    results.push(await new Promise(resolve => {
      const child = spawn(os.execPath(), [program, u], { stdio: ['ignore', 'pipe', 'pipe'], ...(env ? { env } : {}) })
      let out = ''
      child.stdout.on('data', d => { out += d; if (print) for (const l of d.toString().split('\n')) if (l) print(l) })
      child.stderr.on('data', d => { out += d })
      // a unit that reports no summary ran no test: not a pass (one that has
      // nothing to test says so: a dummy, reported as 0 of 0)
      child.on('exit', code => { const s = summary(out); if (!s.tests) s.failures.push({ test: 'no test ran: no summary reported', asserts: [] }); resolve({ unit: u, ok: code === 0 && !s.failures.length, ...s }) })
    }))
  }
  return { target, ok: results.every(r => r.ok), units: results }
}

// The package unpacked into a folder, its deploy.js's deploy({ dir, from,
// bare, print, printError }) called: dir the folder, made absolute; from
// this bundle, else the package's folder (a path, no trailing /); bare the
// Bare running; print and printError a line each. -> { code, dir }, code
// its answer; what it throws thrown on.
async function deployWith (p, folder, print, printError) {
  const m = await p.entries['/deploy']()
  if (typeof m.deploy !== 'function') throw new Error('deploy.js has no deploy export: this package cannot unpack itself')
  const at = fileURLToPath(bundle ?? import.meta.url)
  const from = bundle ? at : dirname(at)
  const dir = resolve(os.cwd(), folder)
  return { code: await m.deploy({ dir, from, bare: os.execPath(), print, printError }), dir }
}

// /deploy started as the program (bare <package> /deploy <folder>): the
// package unpacks itself into the folder (deployWith), print and
// printError a line of standard output, of standard error. Its answer the
// exit code: 0 deployed, anything else 1; what it throws, its message the
// last line on standard error, exit 1. Reserved: without deploy.js,
// refused, never handed to /run.
async function deployInto (p, folder) {
  // console: the program's own answer, a refusal on standard error
  if (!p.entries['/deploy']) { console.error('no deploy entry: this package cannot unpack itself'); Bare.exitCode = 1; return }
  // console: the program's own answer, its usage on standard error
  if (!folder) { console.error('usage: /deploy <folder>'); Bare.exitCode = 1; return }
  try {
    // console: the package's own lines, a line of standard output, of standard error
    const { code } = await deployWith(p, folder, line => console.log(line), line => console.error(line))
    Bare.exitCode = code === 0 ? 0 : 1
  } catch (err) {
    // catch: what the package's deploy threw, or its entry failing to load: said last, exit 1
    // console: what the package's deploy threw, last on standard error
    console.error(err?.message ?? String(err))
    Bare.exitCode = 1
  }
}

// Started as the program: this bundle, or this main.js, is what Bare was started with.
const started = Bare.argv[1] ? new URL(Bare.argv[1], `file://${os.cwd()}/`).href : null
if (started && (started === (bundle ?? import.meta.url))) {
  const p = await packageOf()
  const target = Bare.argv[2]
  const dryRun = Bare.argv.includes('--dry-run')
  if (isSlash(target) && p.units[target]) await load(p.units[target]) // a unit: its tests here, brittle's report, its exit code
  else if (target === 'bundle/run' && p.mapping[target]) {
    // the program: run.js sees no target, every other argument as given
    Bare.argv.splice(2, 1)
    await p.entries['/run']()
  } else if (isEntry(p, target)) {
    const r = await answerFor(p, target, parsed(Bare.argv.slice(3)))
    // console: the answer, one line on standard output, last
    console.log(JSON.stringify(r))
    Bare.exitCode = r.refused ? 2 : r.ok ? 0 : 1
  } else if (target === '/deploy' && !(dryRun && p.entries['/deploy'])) await deployInto(p, Bare.argv[3])
  else if (isSlash(target) && (target === '/' || expandIn(p, target) || (p.entries[target] && target !== '/run'))) {
    // console: each unit's lines on standard output
    const r = await run(target, { dryRun, print: line => console.log(line) })
    // console: a dry run's entries, a protocol's actions
    if (dryRun || target === '/protocol') console.log(JSON.stringify(dryRun ? r : Object.keys(r)))
    // console: the result last
    else { console.log(JSON.stringify(r)); Bare.exitCode = r.ok ? 0 : 1 }
  } else if (p.entries['/run']) {
    // the fallback, as before the handler mapping: anything else, none among it (an
    // unknown / form, a folder's absolute path among it), /run, every argument run.js's;
    // /run itself taken off, as bundle/run (run.js sees no target)
    if (target === '/run') Bare.argv.splice(2, 1)
    await run('/run')
  }
}
