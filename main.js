// The package's dispatcher, its bundle's main: the fixed main.js, the same
// in every package, copied to the package's root by package/assemble
// (dispatcher/README.md; base-package-builder's README.md, "The
// dispatcher"). Nothing in it is the package's own: what it dispatches it
// reads at run time, from the package's folder, or from the bundle's own
// files when run from it: the mapping (handlers/mapping/mapping.json,
// generated and checked at assembly, checked at bundling, read here as it
// is) and the handlers (each imported by its entry's path). The tests by
// the mapping: test/run and test/run-bag, bundle/test mapped onto
// test/run-bag, their handlers the test module's, the run and its report
// there.
// run(target, { args, flags, exec, dryRun, print, env }), two forms.
// <protocol>/<action>: an entry of its handler mapping (the package's and
// the reserved bundle/run, bundle/deploy), answering one structure, {
// target, ok, message, attachments }, a refusal with refused true, an
// action that does not exist answered so, not ok, no refusal;
// HAICC_BUILD in the environment, a standalone run: an entry run only if
// its build flag holds. /...: today's entries by path, the aliases
// meanwhile, unchecked; /test/<name> mapped onto test/run-bag. Started as
// the program (bare <package>.bundle [target] ..., or bare main.js from its
// folder): the target (an entry: its answer the last line, exit 0 ok, 1
// not, 2 refused; bundle/run and /run its program, the target taken off; a
// known path, /deploy <folder> its unpacking; /test/<record path>, a
// record path holding /atomic/, a unit's own process, the test module's
// unit called with it; anything else, none among it, /run, every argument
// run.js's, as before the handler mapping: the fallback; without a run.js
// no such action, answered so, exit 1).
// A handler: fn(exec, form), exec the caller's as given (else the command
// line's), --dry-run passed on to it with the flags (form.flags['dry-run']);
// its answer a text, or { ok, message, attachments }, ok false a failed
// run's.
// Imported: nothing runs, nothing read, no handler loaded.
import os from './modules/node_modules/bare-os/index.js'
import { URL, fileURLToPath } from './modules/node_modules/bare-url/index.js'
import path from './modules/node_modules/bare-path/index.js'

const { join, dirname, resolve } = path

// Run from a bundle: the bundle, else null (run from the package's folder).
const bundle = import.meta.url.includes('.bundle/') ? import.meta.url.slice(0, import.meta.url.indexOf('.bundle/') + '.bundle'.length) : null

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

// The handler mapping, each entry by its <protocol>/<action>: the package's
// (handlers/mapping/mapping.json, read as it is: generated and checked at
// assembly, checked at bundling), then the reserved, bundle's, each build
// true, runtime false: bundle/run (a run.js), bundle/deploy (always:
// reserved).
const MAPPING = 'handlers/mapping/mapping.json'
function mappingOf (f, entries) {
  const all = f.has(MAPPING) ? { ...JSON.parse(f.read(MAPPING)) } : {}
  const made = (action, input, output) => ({ protocol: 'bundle', action, input, output, handler: null, build: true, runtime: false })
  if (entries['/run']) all['bundle/run'] = made('run', 'args', 'exit code')
  all['bundle/deploy'] = made('deploy', 'folder', 'deployed')
  return all
}

// The package as it is read, once: its entry points (each loaded when
// called), its mapping and the protocols it has (bundle always).
let read = null
const packageOf = () => (read ??= readPackage())
async function readPackage () {
  const f = await filesOf()
  const entries = Object.fromEntries(ENTRY_POINTS.filter(e => f.has(`${e}.js`)).map(e => [`/${e}`, () => import(`./${e}.js`)]))
  const mapping = mappingOf(f, entries)
  const protocols = [...new Set(['bundle', ...Object.values(mapping).map(e => e.protocol)])]
  return { entries, mapping, protocols }
}
// A mapped entry's handler: its module's index.js, by the entry's path
// (<org>/<module>/<function>), loaded when it is called.
const moduleOf = handler => import(`./modules/${handler.split('/').slice(0, 2).join('/')}/index.js`)

// The tests' / forms, through test/run-bag's entry, while the package has
// it: /test/<name> a bag run by its name (mapped onto test/run-bag),
// /test/<record path> a unit (its path holds /atomic/). -> { name } or {
// unit }, null: neither.
const RUN_BAG = 'test/run-bag'
function testForm (p, target) {
  if (typeof target !== 'string' || !target.startsWith('/test/') || !p.mapping[RUN_BAG]?.handler) return null
  const rest = target.slice('/test/'.length)
  return rest.includes('/atomic/') ? { unit: rest } : { name: rest }
}
// A unit's own process: the test module's unit, test/run-bag's handler's
// module's, called with its record path; its tests run here, brittle's
// report, its exit code.
const unitIn = async (p, unit) => (await moduleOf(p.mapping[RUN_BAG].handler)).unit(unit)

// Every target in the / form: the entry points.
const slashForms = p => Object.keys(p.entries)

// The <protocol>/<action> form: a target under a protocol the mapping has
// (bundle always).
const isEntry = (p, target) => typeof target === 'string' && p.protocols.some(x => target.startsWith(`${x}/`))
// The / form: a target by path.
const isSlash = target => typeof target === 'string' && target.startsWith('/')
// An action that does not exist, or none named: answered so, the one
// structure, not ok, no refusal.
const noSuch = target => answer(target || null, false, target ? `No such action: ${target} (a dry run of bundle/ lists them).` : 'No action named (a dry run of bundle/ lists them).')

// The environment given, added for a call: each key set, its value before
// put back after. fn: the call.
async function withEnv (env, fn) {
  if (!env) return fn()
  const before = Object.fromEntries(Object.keys(env).map(k => [k, os.hasEnv(k) ? os.getEnv(k) : null]))
  for (const [k, v] of Object.entries(env)) os.setEnv(k, String(v))
  try { return await fn() } finally { for (const [k, v] of Object.entries(before)) { if (v === null) os.unsetEnv(k); else os.setEnv(k, v) } }
}

// imported: a target in the <protocol>/<action> form answers the one
// structure (a refusal returned, never thrown), one neither an entry nor a
// / form no such action, answered alike; /test/<name> test/run-bag's answer, its target the
// / form; another / form as before (an unknown one thrown); args and flags
// a handler's, dryRun passed on to it with the flags, exec the caller's
// (else the command line's), print a deploy's steps (else standard error),
// env added to the environment for the call (the units started inherit it).
export async function run (target = '/run', { args = [], flags = {}, exec = null, dryRun = false, print = null, env = null } = {}) {
  const p = await packageOf()
  if (isEntry(p, target)) return withEnv(env, () => answerFor(p, target, { args, flags, exec, dryRun, print, imported: true }))
  if (!isSlash(target)) return noSuch(target)
  if (target === '/') {
    if (dryRun) return slashForms(p)
    throw new Error('/ is not run: name an entry (a dry run lists them)')
  }
  if (p.entries[target]) return dryRun ? [target] : p.entries[target]()
  const t = testForm(p, target)
  if (!t) throw new Error(`no such entry: ${target}`)
  const a = await withEnv(env, () => answerFor(p, RUN_BAG, { args: [t.name ?? t.unit], flags, exec, dryRun, print, imported: true }))
  return { ...a, target }
}

// A standalone run: HAICC_BUILD in the environment (set, any value), read
// at each run; a unit started inherits it.
const standalone = () => os.hasEnv('HAICC_BUILD')
// The one output structure; a refusal, the dispatcher's own, before anything runs.
const answer = (target, ok, message, attachments = []) => ({ target, ok, message, attachments })
const refusal = (target, message) => ({ target, ok: false, refused: true, message, attachments: [] })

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

// A target in the <protocol>/<action> form answered: no such action,
// refused (an unknown --log level, bundle/ not a dry run, not build under
// HAICC_BUILD, bundle/deploy without deploy.js or a folder, bundle/run
// imported), a dry run (the targets attached: bundle/ every entry, its
// flags, then the / forms; bundle/run and bundle/deploy the entry), or run:
// bundle/deploy the package unpacked (its steps through print); a mapped
// handler, fn(exec, form), exec the caller's as given, else the command
// line's, form { protocol, action, uri, args, flags }, --dry-run among the
// flags on a dry run, its message and attachments (a text: its message),
// ok false where it answers so (a failed run's), a throw not ok, its
// message the error's.
async function answerFor (p, target, { args = [], flags = {}, exec = null, dryRun = false, print = null, level = 'info', imported = false }) {
  if (!LEVELS.includes(level)) return refusal(target, `Refused: --log=${level}, not a level: ${LEVELS.join(', ')}.`)
  if (target === 'bundle/') {
    if (!dryRun) return refusal(target, 'Refused: bundle/ is not run, name an entry (a dry run lists them).')
    const listed = Object.entries(p.mapping).map(([t, e]) => ({ target: t, build: e.build, runtime: e.runtime }))
    return answer(target, true, `Dry run: bundle/, ${listed.length} entries and the / forms, nothing run.`, [{ name: 'targets', type: 'targets', value: [...listed, ...slashForms(p)] }])
  }
  const e = p.mapping[target]
  if (!e) return noSuch(target)
  if (!e.build && standalone()) return refusal(target, `Refused: ${target} is not run standalone, its build flag false (HAICC_BUILD set).`)
  if (target === 'bundle/deploy' && !p.entries['/deploy']) return refusal(target, 'Refused: bundle/deploy, no deploy.js: this package cannot unpack itself.')
  // a dry run of a reserved entry with no handler (bundle/run, bundle/deploy): the entry
  if (dryRun && !e.handler) return answer(target, true, `Dry run: ${target}, nothing run.`, [{ name: 'targets', type: 'targets', value: [e] }])
  if (target === 'bundle/run' && imported) return refusal(target, 'Refused: bundle/run is a program, run from the command line, not imported.')
  if (target === 'bundle/deploy') {
    const [folder] = args
    if (!folder) return refusal(target, 'Refused: bundle/deploy needs a folder, bundle/deploy <folder>.')
    // console: a deploy's steps, on standard error unless the caller takes them
    const out = print ?? (line => console.error(line))
    try {
      const { code, dir } = await deployWith(p, folder, out, out)
      return code === 0 ? answer(target, true, `Deployed: the package unpacked into ${dir}.`) : answer(target, false, `Not deployed: its deploy answered ${code} for ${dir}.`)
    } catch (err) {
      // catch: what the package's deploy threw, or its entry failing to load: not ok, its message the answer's
      return answer(target, false, err?.message ?? String(err))
    }
  }
  try {
    const m = await moduleOf(e.handler)
    const fn = m[e.handler.slice(e.handler.lastIndexOf('/') + 1)]
    const a = await fn(exec ?? execOf(e.protocol, e.action, level), { protocol: e.protocol, action: e.action, uri: ['.'], args, flags: dryRun ? { ...flags, 'dry-run': true } : flags })
    return typeof a === 'string' ? answer(target, true, a) : answer(target, a?.ok !== false, a?.message ?? '', a?.attachments ?? [])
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
  const t = testForm(p, target)
  if (t?.unit) await unitIn(p, t.unit) // a unit: its tests here, brittle's report, its exit code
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
  else if (isSlash(target) && (target === '/' || t || (p.entries[target] && target !== '/run'))) {
    const r = await run(target, { dryRun })
    // console: a dry run's entries, a protocol's actions
    if (!t && (dryRun || target === '/protocol')) console.log(JSON.stringify(dryRun ? r : Object.keys(r)))
    // console: the answer last
    else { console.log(JSON.stringify(r)); Bare.exitCode = r.ok ? 0 : 1 }
  } else if (p.entries['/run']) {
    // the fallback, as before the handler mapping: anything else, none among it (an
    // unknown / form, a folder's absolute path among it), /run, every argument run.js's;
    // /run itself taken off, as bundle/run (run.js sees no target)
    if (target === '/run') Bare.argv.splice(2, 1)
    await run('/run')
  } else {
    // no run.js: a name the package has not, or none
    // console: the answer, one line on standard output
    console.log(JSON.stringify(noSuch(target)))
    Bare.exitCode = 1
  }
}
