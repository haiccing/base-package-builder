// The package's dispatcher, its bundle's main (generated: base-package-builder's lib/dispatcher.js).
// run(target, { args, flags, exec, dryRun, print, env }), two forms. protocol/action:
// a record of its handler mapping (bundle/... and the package's declared
// records), answering one structure, { target, ok, message, attachments },
// a refusal with refused true; HAICC_BUILD in the environment, a standalone
// run: a record run only if its build flag holds. /...: today's entries by
// path, the aliases meanwhile, unchecked. Started as the program (bare
// <package>.bundle [target] ..., or bare main.js from its folder): the
// target (a record: its answer the last line, exit 0 ok, 1 not, 2 refused;
// bundle/run and /run its program, the target taken off; a known path,
// /deploy <folder> its unpacking; anything else, none among it, /run, every
// argument run.js's, as before the handler mapping: the fallback).
// A handler: fn(exec, form), exec.run(words) the bundle's own dispatch; a
// record declaring dryRun its handler's dry run (--dry-run, form.dryRun).
// Imported: nothing runs, no handler loaded. Docs:
// haiccing/base-docs-package, test/README.md.
import os from './modules/node_modules/bare-os/index.js'
import { URL, fileURLToPath } from './modules/node_modules/bare-url/index.js'
import { spawn } from './modules/node_modules/bare-subprocess/index.js'

// The entry points.
const ENTRIES = {
  "/run": () => import("./run.js"),
}
// The test units, each run in one process: the package's tests, each
// carried module's unit tests.
const UNITS = {
  "/test/code": () => Promise.all([import("./test/generic/code/run.js")]),
  "/test/info": () => Promise.all([import("./test/generic/info/run.js")]),
  "/test/info-in-situ": () => Promise.all([import("./test/generic/info-in-situ/run.js")]),
  "/test/mrepo": () => Promise.all([import("./test/generic/mrepo/run.js")]),
  "/test/mrepo-in-situ": () => Promise.all([import("./test/generic/mrepo-in-situ/run.js")]),
  "/test/package": () => Promise.all([import("./test/generic/package/run.js")]),
  "/test/handlers": () => Promise.all([import("./test/specific/handlers/run.js")]),
  "/test/pre-release": () => Promise.all([import("./test/specific/pre-release/run.js")]),
  "/test/modules/pear-full-square/base-package-builder": () => Promise.all([import("./modules/pear-full-square/base-package-builder/test/assemble.test.js"), import("./modules/pear-full-square/base-package-builder/test/closure.test.js"), import("./modules/pear-full-square/base-package-builder/test/compare.test.js"), import("./modules/pear-full-square/base-package-builder/test/diff.test.js"), import("./modules/pear-full-square/base-package-builder/test/dispatcher.test.js"), import("./modules/pear-full-square/base-package-builder/test/generic.test.js"), import("./modules/pear-full-square/base-package-builder/test/layers.test.js"), import("./modules/pear-full-square/base-package-builder/test/licences.test.js"), import("./modules/pear-full-square/base-package-builder/test/platforms.test.js"), import("./modules/pear-full-square/base-package-builder/test/record.test.js"), import("./modules/pear-full-square/base-package-builder/test/summary.test.js"), import("./modules/pear-full-square/base-package-builder/test/validate.test.js"), import("./modules/pear-full-square/base-package-builder/test/walk.test.js")]),
  "/test/modules/pear-full-square/mrepo-base-info": () => Promise.all([import("./modules/pear-full-square/mrepo-base-info/test/info.test.js")]),
  "/test/modules/pear-full-square/mrepo-base-request": () => Promise.all([import("./modules/pear-full-square/mrepo-base-request/test/boxes.test.js"), import("./modules/pear-full-square/mrepo-base-request/test/check.test.js"), import("./modules/pear-full-square/mrepo-base-request/test/latest.test.js"), import("./modules/pear-full-square/mrepo-base-request/test/pass.test.js"), import("./modules/pear-full-square/mrepo-base-request/test/printed.test.js"), import("./modules/pear-full-square/mrepo-base-request/test/request.test.js"), import("./modules/pear-full-square/mrepo-base-request/test/sources.test.js")]),
  "/test/modules/pear-full-square/mycelium-avro": () => Promise.all([import("./modules/pear-full-square/mycelium-avro/test/avro.test.js")]),
  "/test/modules/pear-full-square/mycelium-container-document": () => Promise.all([import("./modules/pear-full-square/mycelium-container-document/test/documents.test.js")]),
  "/test/modules/pear-full-square/mycelium-git": () => Promise.all([import("./modules/pear-full-square/mycelium-git/test/bundle.test.js"), import("./modules/pear-full-square/mycelium-git/test/engines.test.js"), import("./modules/pear-full-square/mycelium-git/test/hyperdrive.test.js"), import("./modules/pear-full-square/mycelium-git/test/isogit.test.js"), import("./modules/pear-full-square/mycelium-git/test/mixed.test.js"), import("./modules/pear-full-square/mycelium-git/test/native.test.js"), import("./modules/pear-full-square/mycelium-git/test/p2pgit.test.js"), import("./modules/pear-full-square/mycelium-git/test/split.test.js")]),
  "/test/modules/pear-full-square/mycelium-topic-folder": () => Promise.all([import("./modules/pear-full-square/mycelium-topic-folder/test/record.test.js"), import("./modules/pear-full-square/mycelium-topic-folder/test/stream.test.js")]),
  "/test/modules/pear-full-square/mycelium-uri": () => Promise.all([import("./modules/pear-full-square/mycelium-uri/test/names.test.js"), import("./modules/pear-full-square/mycelium-uri/test/relative.test.js"), import("./modules/pear-full-square/mycelium-uri/test/uri.test.js")]),
  "/test/modules/pear-full-square/mycelium-value": () => Promise.all([import("./modules/pear-full-square/mycelium-value/test/value.test.js")]),
  "/test/modules/pear-full-square/mycelium-value-json": () => Promise.all([import("./modules/pear-full-square/mycelium-value-json/test/json.test.js")]),
  "/test/modules/pear-full-square/pkgm-base-check": () => Promise.all([import("./modules/pear-full-square/pkgm-base-check/test/mrepo.test.js"), import("./modules/pear-full-square/pkgm-base-check/test/package.test.js"), import("./modules/pear-full-square/pkgm-base-check/test/patterns.test.js"), import("./modules/pear-full-square/pkgm-base-check/test/rules.test.js"), import("./modules/pear-full-square/pkgm-base-check/test/tests.test.js")]),
}
// The test sets: their tests by name (modules: every module's unit tests).
const SETS = {"/test/full":["handlers","pre-release","info","code","mrepo","package","modules"],"/test/validate-in-situ":["info-in-situ","mrepo-in-situ"],"/test/validate":["handlers","pre-release","info","code","mrepo","package"]}
// The handler mapping, each record by its protocol/action: the package's
// declared (handlers/<protocol>/<action>.json), then the generated (bundle/run,
// bundle/deploy, bundle/test/...), each build true, runtime false.
const RECORDS = {
  "bundle/compare": {"protocol":"bundle","action":"compare","handler":"pear-full-square/base-package-builder/compare","input":"bundles","output":"message","description":"Two bundles compared file by file: what the second adds, removes and changes against the first.","build":true,"runtime":false},
  "bundle/diff": {"protocol":"bundle","action":"diff","handler":"pear-full-square/base-package-builder/diff","input":"package","output":"message","description":"A package's build against its release: the same, what differs, new, or not built.","build":true,"runtime":false},
  "bundle/validate": {"protocol":"bundle","action":"validate","handler":"pear-full-square/base-package-builder/validate","input":"bundle","output":"message","description":"A bundle checked against what it was built from, a root's folders: the modules, the third-party code, their licences.","build":true,"runtime":false},
  "bundle/run": {"protocol":"bundle","action":"run","handler":null,"input":"args","output":"exit code","description":"The package's program, its run.js: its arguments as given, its own output and exit code.","build":true,"runtime":false},
  "bundle/deploy": {"protocol":"bundle","action":"deploy","handler":null,"input":"folder","output":"deployed","description":"The package unpacked into a folder by its deploy.js; reserved, refused without one.","build":true,"runtime":false},
  "bundle/test/full": {"protocol":"bundle","action":"test/full","handler":null,"input":"none","output":"report","description":"The test set full: handlers, pre-release, info, code, mrepo, package, modules.","build":true,"runtime":false},
  "bundle/test/validate": {"protocol":"bundle","action":"test/validate","handler":null,"input":"none","output":"report","description":"The test set validate: handlers, pre-release, info, code, mrepo, package.","build":true,"runtime":false},
  "bundle/test/modules": {"protocol":"bundle","action":"test/modules","handler":null,"input":"none","output":"report","description":"Every carried module's own tests.","build":true,"runtime":false},
  "bundle/test/code": {"protocol":"bundle","action":"test/code","handler":null,"input":"none","output":"report","description":"The test code.","build":true,"runtime":false},
  "bundle/test/info": {"protocol":"bundle","action":"test/info","handler":null,"input":"none","output":"report","description":"The test info.","build":true,"runtime":false},
  "bundle/test/mrepo": {"protocol":"bundle","action":"test/mrepo","handler":null,"input":"none","output":"report","description":"The test mrepo.","build":true,"runtime":false},
  "bundle/test/package": {"protocol":"bundle","action":"test/package","handler":null,"input":"none","output":"report","description":"The test package.","build":true,"runtime":false},
  "bundle/test/handlers": {"protocol":"bundle","action":"test/handlers","handler":null,"input":"none","output":"report","description":"The test handlers.","build":true,"runtime":false},
  "bundle/test/pre-release": {"protocol":"bundle","action":"test/pre-release","handler":null,"input":"none","output":"report","description":"The test pre-release.","build":true,"runtime":false},
  "bundle/test/modules/pear-full-square/base-package-builder": {"protocol":"bundle","action":"test/modules/pear-full-square/base-package-builder","handler":null,"input":"none","output":"report","description":"The module pear-full-square/base-package-builder: its own tests.","build":true,"runtime":false},
  "bundle/test/modules/pear-full-square/mrepo-base-info": {"protocol":"bundle","action":"test/modules/pear-full-square/mrepo-base-info","handler":null,"input":"none","output":"report","description":"The module pear-full-square/mrepo-base-info: its own tests.","build":true,"runtime":false},
  "bundle/test/modules/pear-full-square/mrepo-base-request": {"protocol":"bundle","action":"test/modules/pear-full-square/mrepo-base-request","handler":null,"input":"none","output":"report","description":"The module pear-full-square/mrepo-base-request: its own tests.","build":true,"runtime":false},
  "bundle/test/modules/pear-full-square/mycelium-avro": {"protocol":"bundle","action":"test/modules/pear-full-square/mycelium-avro","handler":null,"input":"none","output":"report","description":"The module pear-full-square/mycelium-avro: its own tests.","build":true,"runtime":false},
  "bundle/test/modules/pear-full-square/mycelium-container-document": {"protocol":"bundle","action":"test/modules/pear-full-square/mycelium-container-document","handler":null,"input":"none","output":"report","description":"The module pear-full-square/mycelium-container-document: its own tests.","build":true,"runtime":false},
  "bundle/test/modules/pear-full-square/mycelium-git": {"protocol":"bundle","action":"test/modules/pear-full-square/mycelium-git","handler":null,"input":"none","output":"report","description":"The module pear-full-square/mycelium-git: its own tests.","build":true,"runtime":false},
  "bundle/test/modules/pear-full-square/mycelium-topic-folder": {"protocol":"bundle","action":"test/modules/pear-full-square/mycelium-topic-folder","handler":null,"input":"none","output":"report","description":"The module pear-full-square/mycelium-topic-folder: its own tests.","build":true,"runtime":false},
  "bundle/test/modules/pear-full-square/mycelium-uri": {"protocol":"bundle","action":"test/modules/pear-full-square/mycelium-uri","handler":null,"input":"none","output":"report","description":"The module pear-full-square/mycelium-uri: its own tests.","build":true,"runtime":false},
  "bundle/test/modules/pear-full-square/mycelium-value": {"protocol":"bundle","action":"test/modules/pear-full-square/mycelium-value","handler":null,"input":"none","output":"report","description":"The module pear-full-square/mycelium-value: its own tests.","build":true,"runtime":false},
  "bundle/test/modules/pear-full-square/mycelium-value-json": {"protocol":"bundle","action":"test/modules/pear-full-square/mycelium-value-json","handler":null,"input":"none","output":"report","description":"The module pear-full-square/mycelium-value-json: its own tests.","build":true,"runtime":false},
  "bundle/test/modules/pear-full-square/pkgm-base-check": {"protocol":"bundle","action":"test/modules/pear-full-square/pkgm-base-check","handler":null,"input":"none","output":"report","description":"The module pear-full-square/pkgm-base-check: its own tests.","build":true,"runtime":false},
}
// Each declared record's handler: its module loaded when it is called.
const HANDLERS = {
  "bundle/compare": () => import("./modules/pear-full-square/base-package-builder/index.js"),
  "bundle/diff": () => import("./modules/pear-full-square/base-package-builder/index.js"),
  "bundle/validate": () => import("./modules/pear-full-square/base-package-builder/index.js"),
}

// What a target runs: its units (a set, /test/modules, a unit); null: none.
export function expand (target) {
  if (UNITS[target]) return [target]
  if (target === '/test/modules') return Object.keys(UNITS).filter(u => u.startsWith('/test/modules/'))
  if (SETS[target]) return SETS[target].flatMap(n => expand(`/test/${n}`) ?? [])
  return null
}

// The program to start a unit with: this bundle, else this main.js (its folder).
const bundle = import.meta.url.includes('.bundle/') ? import.meta.url.slice(0, import.meta.url.indexOf('.bundle/') + '.bundle'.length) : null
export const self = new URL(bundle ?? import.meta.url).pathname

// Every target in the / form: the entries, the sets, the modules, the units.
const slashForms = () => [...Object.keys(ENTRIES), ...Object.keys(SETS), ...(Object.keys(UNITS).some(u => u.startsWith('/test/modules/')) ? ['/test/modules'] : []), ...Object.keys(UNITS)]

// The protocol/action form: a target whose first level is a protocol the
// mapping has (bundle always).
const PROTOCOLS = [...new Set(['bundle', ...Object.values(RECORDS).map(r => r.protocol)])]
const isRecord = target => typeof target === 'string' && target.includes('/') && PROTOCOLS.includes(target.slice(0, target.indexOf('/')))
// The / form: a target by path.
const isSlash = target => typeof target === 'string' && target.startsWith('/')
// Imported, neither a record nor a / form (another protocol, an unknown
// first argument, none): refused, the one structure, never thrown.
const unknown = target => refusal(target || null, target ? `Refused: no such target, ${target}: neither a record nor a / form (a dry run of bundle/ lists them).` : 'Refused: no target, name a record or a / form (a dry run of bundle/ lists them).')

// imported: a target in the protocol/action form answers the one structure
// (a refusal returned, never thrown), one neither a record nor a / form
// refused alike; a / form as before (an unknown one thrown); args and
// flags a handler's, exec the
// caller's (else the command line's), print a test's unit lines and a
// deploy's steps (else standard error), env added to each unit's environment.
export async function run (target = '/run', { args = [], flags = {}, exec = null, dryRun = false, print = null, env = null } = {}) {
  if (isRecord(target)) return answerFor(target, { args, flags, exec, dryRun, print, env, imported: true })
  if (!isSlash(target)) return unknown(target)
  if (target === '/') {
    if (dryRun) return slashForms()
    throw new Error('/ is not run: name an entry (a dry run lists them)')
  }
  if (ENTRIES[target]) return dryRun ? [target] : ENTRIES[target]()
  const units = expand(target)
  if (!units) throw new Error(`no such entry: ${target}`)
  if (dryRun) return units
  return runUnits(target, units, { print, env })
}

// A standalone run: HAICC_BUILD in the environment (set, any value), read
// at each run; a unit started inherits it.
const standalone = () => os.hasEnv('HAICC_BUILD')
// The one output structure; a refusal, the dispatcher's own, before anything runs.
const answer = (target, ok, message, attachments = []) => ({ target, ok, message, attachments })
const refusal = (target, message) => ({ target, ok: false, refused: true, message, attachments: [] })
// A test record's target in the / form (bundle/test/x: /test/x), and a
// unit's name in the form called (/test/x: bundle/test/x).
const slashed = target => target.slice('bundle'.length)
const called = unit => `bundle${unit}`

// The levels, the most kept first: error and warn always.
const LEVELS = ['error', 'warn', 'info', 'verbose', 'debug']
// The command line's exec: log(level, event, line) and step(event, line, fn,
// level = 'verbose'), each entry a line on standard error: <level>
// <protocol>.<action>.<event>: <line>, a step's
// (<ms> ms) after it, its line said once its result is there (a function of
// it), a step that throws logged, then thrown on; kept to the level given
// (info by default; one of LEVELS, answerFor refusing another). Another
// member refused, named.
function execOf (protocol, action, level = 'info') {
  const most = Math.max(LEVELS.indexOf(level), 1)
  // console: the command line's exec, its entries on standard error
  const out = line => console.error(line)
  const log = (lvl, event, line) => { if (LEVELS.indexOf(lvl) <= most) out(`${lvl} ${protocol}.${action}.${event}: ${line}`) }
  const step = async (event, line, fn, lvl = 'verbose') => {
    // time: the exec measures a step for the action
    const began = Date.now()
    let r
    try { r = await fn() } catch (err) {
      log(lvl, event, `${(typeof line === 'function' ? event : line).replace(/\.$/, '')}: failed, ${err.message} (${Date.now() - began} ms)`)
      throw err
    }
    log(lvl, event, `${typeof line === 'function' ? line(r) : line} (${Date.now() - began} ms)`)
    return r
  }
  return new Proxy({ log, step }, {
    get (given, k) {
      if (typeof k !== 'string' || k === 'then' || k in given) return given[k]
      throw new Error(`exec.${k}: not given here, a standalone run's exec has log, step and run only`)
    }
  })
}

// A request made inside another (exec.run): its exec the outer one's, its
// entries under the outer target's protocol and action, its own target
// inside the event (<protocol>.<action>.<target>.<event>); the rest the
// outer exec's.
// log: its entries the outer exec's, its target inside the event
const nested = (exec, target) => new Proxy({
  log: (lvl, event, line) => exec.log(lvl, `${target}.${event}`, line),
  step: (event, line, fn, lvl) => exec.step(`${target}.${event}`, line, fn, lvl)
}, { get: (own, k) => k in own ? own[k] : exec[k] })
// A handler's exec: the one given (the caller's, else the command line's),
// wrapped, its members its own (log, step, kept), run(words) added: the
// bundle's own dispatch of <protocol>/<action> <args> [--x=y], its words
// as on the command line, a record only (a / form, a line: thrown); --log
// refused, the level the outer exec's; the outer request's dryRun carried
// into it (a record declaring dryRun given it, any other the record said,
// nothing run); what it says returned, { message, attachments }, a
// refusal or a failure thrown, its message the answer's.
// log: its entries the given exec's, a request inside it through nested
function withRun (exec, dryRun = false) {
  const run = async words => {
    if (!Array.isArray(words)) throw new Error('exec.run(words): its words an array, <protocol>/<action> [args] [--x=y]')
    const [target, ...rest] = words
    if (!isRecord(target)) throw new Error(`exec.run: ${target ?? 'no target'}, not a record: a request reaches a record only, <protocol>/<action>`)
    if (rest.some(w => w === '--log' || w.startsWith('--log='))) throw new Error(`exec.run: ${target}, --log refused: a request inside another logs at the outer exec\'s level`)
    const p = parsed(rest)
    const a = await answerFor(target, { ...p, dryRun: dryRun || p.dryRun, exec: nested(wrapped, target), imported: true })
    if (!a.ok) throw new Error(a.message)
    return { message: a.message, attachments: a.attachments }
  }
  const wrapped = new Proxy({}, { get: (none, k) => k === 'run' ? run : exec[k] })
  return wrapped
}

// A target in the protocol/action form answered: refused (an unknown --log
// level, bundle/ not a dry run, no such record, not build under HAICC_BUILD, bundle/deploy without
// deploy.js or a folder, bundle/run imported), a dry run (the targets
// attached: bundle/ every record, its flags, then the / forms; a test its
// units; a record declaring dryRun its handler's; else the record), or
// run: a test its units, each its own process
// (its unit lines through print), its result attached as report, its names
// in the form called; bundle/deploy the package unpacked (its steps through
// print); a declared handler, fn(exec, form), exec wrapped (withRun), form
// { protocol, action, uri, args, flags }, dryRun in it where its record
// declares it (a dry run of such a record its handler's), its message and
// attachments (a text: its message), a throw not ok, its message the error's.
async function answerFor (target, { args = [], flags = {}, exec = null, dryRun = false, print = null, env = null, level = 'info', imported = false }) {
  if (!LEVELS.includes(level)) return refusal(target, `Refused: --log=${level}, not a level: ${LEVELS.join(', ')}.`)
  if (target === 'bundle/') {
    if (!dryRun) return refusal(target, 'Refused: bundle/ is not run, name a record (a dry run lists them).')
    const records = Object.entries(RECORDS).map(([t, r]) => ({ target: t, build: r.build, runtime: r.runtime }))
    return answer(target, true, `Dry run: bundle/, ${records.length} records and the / forms, nothing run.`, [{ name: 'targets', type: 'targets', value: [...records, ...slashForms()] }])
  }
  const r = RECORDS[target]
  if (!r) return refusal(target, `Refused: no such record, ${target} (a dry run of bundle/ lists them).`)
  if (!r.build && standalone()) return refusal(target, `Refused: ${target} is not run standalone, its build flag false (HAICC_BUILD set).`)
  if (target === 'bundle/deploy' && !ENTRIES['/deploy']) return refusal(target, 'Refused: bundle/deploy, no deploy.js: this package cannot unpack itself.')
  // console: a test's unit lines, a deploy's steps, on standard error unless the caller takes them
  const out = print ?? (line => console.error(line))
  if (target.startsWith('bundle/test/')) {
    const units = expand(slashed(target))
    const counted = `${units.length} ${units.length === 1 ? 'unit' : 'units'}`
    if (dryRun) return answer(target, true, `Dry run: ${target}, ${counted}, nothing run.`, [{ name: 'targets', type: 'targets', value: units.map(called) }])
    let result
    try { result = await runUnits(slashed(target), units, { print: out, env, name: called }) } catch (err) {
      // catch: its units not run (the instance not made, a unit not started): not ok, the error's text
      return answer(target, false, `Failed: ${target}, ${err?.message ?? String(err)}`)
    }
    const report = { target, ok: result.ok, units: result.units.map(u => ({ ...u, unit: called(u.unit) })) }
    const failed = report.units.filter(u => !u.ok)
    const message = failed.length ? [`Failed: ${target}, ${failed.length} of ${counted}.`, ...failed.map(u => `${u.unit}: ${u.failures.map(failureLine).join('; ') || 'failed'}`)].join('\n') : `Passed: ${target}, ${counted}.`
    return answer(target, report.ok, message, [{ name: 'report', type: 'report', value: report }])
  }
  // a dry run: a record declaring dryRun its handler's, the others the record said
  if (dryRun && !r.dryRun) return answer(target, true, `Dry run: ${target}, nothing run.`, [{ name: 'targets', type: 'targets', value: [r] }])
  if (target === 'bundle/run' && imported) return refusal(target, 'Refused: bundle/run is a program, run from the command line, not imported.')
  if (target === 'bundle/deploy') {
    const [folder] = args
    if (!folder) return refusal(target, 'Refused: bundle/deploy needs a folder, bundle/deploy <folder>.')
    try {
      const { code, dir } = await deployWith(folder, out, out)
      return code === 0 ? answer(target, true, `Deployed: the package unpacked into ${dir}.`) : answer(target, false, `Not deployed: its deploy answered ${code} for ${dir}.`)
    } catch (err) {
      // catch: what the package's deploy threw, or its entry failing to load: not ok, its message the answer's
      return answer(target, false, err?.message ?? String(err))
    }
  }
  try {
    const m = await HANDLERS[target]()
    const fn = m[r.handler.slice(r.handler.lastIndexOf('/') + 1)]
    const a = await fn(withRun(exec ?? execOf(r.protocol, r.action, level), dryRun), { protocol: r.protocol, action: r.action, uri: ['.'], args, flags, ...(r.dryRun ? { dryRun } : {}) })
    return typeof a === 'string' ? answer(target, true, a) : answer(target, true, a?.message ?? '', a?.attachments ?? [])
  } catch (err) {
    // catch: what the handler threw, or its module failing to load: not ok, its message the answer's
    return answer(target, false, err?.message ?? String(err))
  }
}

// A record's arguments on the command line: --x=y a flag { x: 'y' }, --x
// { x: true }, the rest args; --dry-run and --log=<level> the dispatcher's.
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
// A failure said in a line: its test, then each failed assert with its
// values; died said.
export const failureLine = f => typeof f === 'string' ? f : [f.test, ...(f.died ? ['(ended with no result: a throw or a timeout)'] : []), ...f.asserts.map(a => `${a.message}${a.actual !== null || a.expected !== null ? ` (actual ${a.actual ?? '-'}, expected ${a.expected ?? '-'})` : ''}`)].join(' | ')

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
  const path = await import('./modules/node_modules/bare-path/index.js')
  const file = new URL(bundle).pathname
  const b = Bundle.from(fs.readFileSync(file))
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'package-'))
  for (const key of Object.keys(b.files)) {
    fs.mkdirSync(path.dirname(path.join(dir, key)), { recursive: true })
    fs.writeFileSync(path.join(dir, key), b.read(key))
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
      const target = path.join(dir, 'modules', 'node_modules', pkg, 'prebuilds', platform, `${name}.bare`)
      fs.mkdirSync(path.dirname(target), { recursive: true })
      fs.copyFileSync(path.join(path.dirname(file), addon.replace(/^\/\.\.\//, '')), target)
    }
  }
  const mods = path.join(dir, 'modules')
  for (const org of fs.readdirSync(mods).filter(n => n !== 'node_modules')) {
    if (!fs.statSync(path.join(mods, org)).isDirectory()) continue
    for (const mod of fs.readdirSync(path.join(mods, org))) {
      const pj = path.join(mods, org, mod, 'package.json')
      if (!fs.existsSync(pj)) continue
      const link = path.join(mods, 'node_modules', JSON.parse(fs.readFileSync(pj, 'utf8')).name)
      if (!fs.existsSync(link)) { fs.mkdirSync(path.dirname(link), { recursive: true }); fs.symlinkSync(path.relative(path.dirname(link), path.join(mods, org, mod)), link) }
    }
  }
  return { program: path.join(dir, 'main.js'), remove: () => fs.rmSync(dir, { recursive: true, force: true }) }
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
async function deployWith (folder, print, printError) {
  const path = await import('./modules/node_modules/bare-path/index.js')
  const m = await ENTRIES['/deploy']()
  if (typeof m.deploy !== 'function') throw new Error('deploy.js has no deploy export: this package cannot unpack itself')
  const at = fileURLToPath(bundle ?? import.meta.url)
  const from = bundle ? at : path.dirname(at)
  const dir = path.resolve(os.cwd(), folder)
  return { code: await m.deploy({ dir, from, bare: os.execPath(), print, printError }), dir }
}

// /deploy started as the program (bare <package> /deploy <folder>): the
// package unpacks itself into the folder (deployWith), print and
// printError a line of standard output, of standard error. Its answer the
// exit code: 0 deployed, anything else 1; what it throws, its message the
// last line on standard error, exit 1. Reserved: without deploy.js,
// refused, never handed to /run.
async function deployInto (folder) {
  // console: the program's own answer, a refusal or a failure on standard error
  if (!ENTRIES['/deploy']) { console.error('no deploy entry: this package cannot unpack itself'); Bare.exitCode = 1; return }
  if (!folder) { console.error('usage: /deploy <folder>'); Bare.exitCode = 1; return }
  try {
    // console: the package's own lines, a line of standard output, of standard error
    const { code } = await deployWith(folder, line => console.log(line), line => console.error(line))
    Bare.exitCode = code === 0 ? 0 : 1
  } catch (err) {
    // catch: what the package's deploy threw, or its entry failing to load: said last, exit 1
    console.error(err?.message ?? String(err))
    Bare.exitCode = 1
  }
}

// Started as the program: this bundle, or this main.js, is what Bare was started with.
const started = Bare.argv[1] ? new URL(Bare.argv[1], `file://${os.cwd()}/`).href : null
if (started && (started === (bundle ?? import.meta.url))) {
  const target = Bare.argv[2]
  const dryRun = Bare.argv.includes('--dry-run')
  if (isSlash(target) && UNITS[target]) await UNITS[target]() // a unit: its tests here, brittle's report, its exit code
  else if (target === 'bundle/run' && RECORDS[target]) {
    // the program: run.js sees no target, every other argument as given
    Bare.argv.splice(2, 1)
    await ENTRIES['/run']()
  } else if (isRecord(target)) {
    const r = await answerFor(target, parsed(Bare.argv.slice(3)))
    // console: the answer, one line on standard output, last
    console.log(JSON.stringify(r))
    Bare.exitCode = r.refused ? 2 : r.ok ? 0 : 1
  } else if (target === '/deploy' && !(dryRun && ENTRIES['/deploy'])) await deployInto(Bare.argv[3])
  else if (isSlash(target) && (target === '/' || expand(target) || ENTRIES[target] && target !== '/run')) {
    const r = await run(target, { dryRun, print: line => console.log(line) })
    if (dryRun || target === '/protocol') console.log(JSON.stringify(dryRun ? r : Object.keys(r)))
    else { console.log(JSON.stringify(r)); Bare.exitCode = r.ok ? 0 : 1 }
  } else if (ENTRIES['/run']) {
    // the fallback, as before the handler mapping: anything else, none among it (an
    // unknown / form, a folder's absolute path among it), /run, every argument run.js's;
    // /run itself taken off, as bundle/run (run.js sees no target)
    if (target === '/run') Bare.argv.splice(2, 1)
    await run('/run')
  }
}
