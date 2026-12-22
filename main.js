// The package's dispatcher, its bundle's main (generated: base-package-builder's lib/dispatcher.js).
// run(target, { args, flags, exec, dryRun, print, env }), two forms. <protocol>/<action>:
// an entry of its handler mapping (the package's handlers/mapping/mapping.json and
// the generated bundle/run, bundle/deploy, bundle/test <unit>), answering one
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
// Imported: nothing runs, no handler loaded. Docs: base-package-builder's
// README.md, "The dispatcher".
import os from './modules/node_modules/bare-os/index.js'
import { URL, fileURLToPath } from './modules/node_modules/bare-url/index.js'
import path from './modules/node_modules/bare-path/index.js'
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
  "/test/modules/pear-full-square/base-package-builder": () => Promise.all([import("./modules/pear-full-square/base-package-builder/test/assemble/assemble.test.js"), import("./modules/pear-full-square/base-package-builder/test/base-diff/base-diff.test.js"), import("./modules/pear-full-square/base-package-builder/test/base-push/base-push.test.js"), import("./modules/pear-full-square/base-package-builder/test/base-update/base-update.test.js"), import("./modules/pear-full-square/base-package-builder/test/closure/closure.test.js"), import("./modules/pear-full-square/base-package-builder/test/compare/compare.test.js"), import("./modules/pear-full-square/base-package-builder/test/diff/diff.test.js"), import("./modules/pear-full-square/base-package-builder/test/dispatcher/dispatcher.test.js"), import("./modules/pear-full-square/base-package-builder/test/generic/generic.test.js"), import("./modules/pear-full-square/base-package-builder/test/layers/layers.test.js"), import("./modules/pear-full-square/base-package-builder/test/licences/licences.test.js"), import("./modules/pear-full-square/base-package-builder/test/module-push/module-push.test.js"), import("./modules/pear-full-square/base-package-builder/test/module-update/module-update.test.js"), import("./modules/pear-full-square/base-package-builder/test/platforms/platforms.test.js"), import("./modules/pear-full-square/base-package-builder/test/record/record.test.js"), import("./modules/pear-full-square/base-package-builder/test/report/report.test.js"), import("./modules/pear-full-square/base-package-builder/test/summary/summary.test.js"), import("./modules/pear-full-square/base-package-builder/test/validate/validate.test.js"), import("./modules/pear-full-square/base-package-builder/test/walk/walk.test.js")]),
  "/test/modules/pear-full-square/mrepo-base-info": () => Promise.all([import("./modules/pear-full-square/mrepo-base-info/test/info/info.test.js")]),
  "/test/modules/pear-full-square/mrepo-base-request": () => Promise.all([import("./modules/pear-full-square/mrepo-base-request/test/boxes/boxes.test.js"), import("./modules/pear-full-square/mrepo-base-request/test/check/check.test.js"), import("./modules/pear-full-square/mrepo-base-request/test/latest/latest.test.js"), import("./modules/pear-full-square/mrepo-base-request/test/pass/pass.test.js"), import("./modules/pear-full-square/mrepo-base-request/test/printed/printed.test.js"), import("./modules/pear-full-square/mrepo-base-request/test/request/request.test.js"), import("./modules/pear-full-square/mrepo-base-request/test/sources/sources.test.js")]),
  "/test/modules/pear-full-square/mycelium-avro": () => Promise.all([import("./modules/pear-full-square/mycelium-avro/test/avro/avro.test.js")]),
  "/test/modules/pear-full-square/mycelium-container-document": () => Promise.all([import("./modules/pear-full-square/mycelium-container-document/test/documents/documents.test.js")]),
  "/test/modules/pear-full-square/mycelium-git": () => Promise.all([import("./modules/pear-full-square/mycelium-git/test/bundle/bundle.test.js"), import("./modules/pear-full-square/mycelium-git/test/engines/engines.test.js"), import("./modules/pear-full-square/mycelium-git/test/hyperdrive/hyperdrive.test.js"), import("./modules/pear-full-square/mycelium-git/test/isogit/isogit.test.js"), import("./modules/pear-full-square/mycelium-git/test/mixed/mixed.test.js"), import("./modules/pear-full-square/mycelium-git/test/native/native.test.js"), import("./modules/pear-full-square/mycelium-git/test/p2pgit/p2pgit.test.js"), import("./modules/pear-full-square/mycelium-git/test/split/split.test.js")]),
  "/test/modules/pear-full-square/mycelium-topic-folder": () => Promise.all([import("./modules/pear-full-square/mycelium-topic-folder/test/record/record.test.js"), import("./modules/pear-full-square/mycelium-topic-folder/test/stream/stream.test.js")]),
  "/test/modules/pear-full-square/mycelium-uri": () => Promise.all([import("./modules/pear-full-square/mycelium-uri/test/names/names.test.js"), import("./modules/pear-full-square/mycelium-uri/test/relative/relative.test.js"), import("./modules/pear-full-square/mycelium-uri/test/uri/uri.test.js")]),
  "/test/modules/pear-full-square/mycelium-value": () => Promise.all([import("./modules/pear-full-square/mycelium-value/test/value/value.test.js")]),
  "/test/modules/pear-full-square/mycelium-value-json": () => Promise.all([import("./modules/pear-full-square/mycelium-value-json/test/json/json.test.js")]),
  "/test/modules/pear-full-square/pkgm-base-check": () => Promise.all([import("./modules/pear-full-square/pkgm-base-check/test/mrepo/mrepo.test.js"), import("./modules/pear-full-square/pkgm-base-check/test/package/package.test.js"), import("./modules/pear-full-square/pkgm-base-check/test/patterns/patterns.test.js"), import("./modules/pear-full-square/pkgm-base-check/test/rules/rules.test.js"), import("./modules/pear-full-square/pkgm-base-check/test/tests/tests.test.js")]),
}
// The test sets: their tests by name (modules: every module's unit tests).
const SETS = {"/test/full":["handlers","pre-release","info","code","mrepo","package","modules"],"/test/validate-in-situ":["info-in-situ","mrepo-in-situ"],"/test/validate":["handlers","pre-release","info","code","mrepo","package"]}
// The units bundle/test takes, by name: the tests and sets but the in-situ ones.
const TESTS = ["full","validate","modules","code","info","mrepo","package","handlers","pre-release","modules/pear-full-square/base-package-builder","modules/pear-full-square/mrepo-base-info","modules/pear-full-square/mrepo-base-request","modules/pear-full-square/mycelium-avro","modules/pear-full-square/mycelium-container-document","modules/pear-full-square/mycelium-git","modules/pear-full-square/mycelium-topic-folder","modules/pear-full-square/mycelium-uri","modules/pear-full-square/mycelium-value","modules/pear-full-square/mycelium-value-json","modules/pear-full-square/pkgm-base-check"]
// The handler mapping, each entry by its <protocol>/<action>: the package's
// (handlers/mapping/mapping.json), then the generated (bundle/run, bundle/deploy,
// bundle/test), each build true, runtime false.
const MAPPING = {
  "bundle/compare": {"protocol":"bundle","action":"compare","input":"bundles","output":"message","handler":"pear-full-square/base-package-builder/compare","build":true,"runtime":false},
  "bundle/diff": {"protocol":"bundle","action":"diff","input":"package","output":"message","handler":"pear-full-square/base-package-builder/diff","build":true,"runtime":false},
  "bundle/validate": {"protocol":"bundle","action":"validate","input":"bundle","output":"message","handler":"pear-full-square/base-package-builder/validate","build":true,"runtime":false},
  "bundle/base-diff": {"protocol":"bundle","action":"base-diff","input":"bundle","output":"message","handler":"pear-full-square/base-package-builder/baseDiff","build":true,"runtime":false},
  "bundle/base-push": {"protocol":"bundle","action":"base-push","input":"bundle","output":"message","handler":"pear-full-square/base-package-builder/basePush","build":true,"runtime":false},
  "bundle/base-update": {"protocol":"bundle","action":"base-update","input":"folder","output":"message","handler":"pear-full-square/base-package-builder/baseUpdate","build":true,"runtime":false},
  "bundle/module-push": {"protocol":"bundle","action":"module-push","input":"bundle","output":"message","handler":"pear-full-square/base-package-builder/modulePush","build":true,"runtime":false},
  "bundle/module-update": {"protocol":"bundle","action":"module-update","input":"folder","output":"message","handler":"pear-full-square/base-package-builder/moduleUpdate","build":true,"runtime":false},
  "bundle/run": {"protocol":"bundle","action":"run","input":"args","output":"exit code","handler":null,"build":true,"runtime":false},
  "bundle/deploy": {"protocol":"bundle","action":"deploy","input":"folder","output":"deployed","handler":null,"build":true,"runtime":false},
  "bundle/test": {"protocol":"bundle","action":"test","input":"unit","output":"report","handler":null,"build":true,"runtime":false},
}
// Each mapped entry's handler: its module loaded when it is called.
const HANDLERS = {
  "bundle/compare": () => import("./modules/pear-full-square/base-package-builder/index.js"),
  "bundle/diff": () => import("./modules/pear-full-square/base-package-builder/index.js"),
  "bundle/validate": () => import("./modules/pear-full-square/base-package-builder/index.js"),
  "bundle/base-diff": () => import("./modules/pear-full-square/base-package-builder/index.js"),
  "bundle/base-push": () => import("./modules/pear-full-square/base-package-builder/index.js"),
  "bundle/base-update": () => import("./modules/pear-full-square/base-package-builder/index.js"),
  "bundle/module-push": () => import("./modules/pear-full-square/base-package-builder/index.js"),
  "bundle/module-update": () => import("./modules/pear-full-square/base-package-builder/index.js"),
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

// The test run's report, its one writer: the top-level run of a set
// (bundle/test <unit>, /test/<set>), the units never. From the package,
// development: into its folder, only on failure, without content. From
// the bundle, the pre-release: into the folder told (HAICC_REPORT_FOLDER),
// always, with the content told (HAICC_REPORT_CONTENT); not told, nothing.
// test-reports/<set>/<set>.json and <set>.md (render, lib/report.js's,
// written in below), the set's report removed before the run.
const PACKAGE = "haiccing/base-package-builder"
const reportFolder = () => bundle ? (os.hasEnv('HAICC_REPORT_FOLDER') ? os.getEnv('HAICC_REPORT_FOLDER') : null) : fileURLToPath(new URL('.', import.meta.url))
// A set's report, as data and to read, by set (lib/report.js's, written in).
const { join, dirname } = path
const reportPath = (set = 'full') => join('test-reports', set, `${set}.json`)
const readablePath = (set = 'full') => join('test-reports', set, `${set}.md`)
// The run's report written: from the package only on failure.
async function writeReport (set, result) {
  const folder = reportFolder()
  if (!folder || (!bundle && result.ok)) return
  const fs = await import('./modules/node_modules/bare-fs/index.js')
  const content = bundle && os.hasEnv('HAICC_REPORT_CONTENT') ? { content: os.getEnv('HAICC_REPORT_CONTENT') } : {}
  // time: the report's date, its run's end
  const r = { package: PACKAGE, ...content, bare: Bare.version, date: new Date().toISOString(), set, ok: result.ok, units: result.units }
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
// The report to read, from the report (lib/report.js's, written in).
function render (r) {
  const units = r.units ?? []
  const sum = k => units.reduce((a, u) => [a[0] + (u[k]?.passed ?? 0), a[1] + (u[k]?.total ?? 0)], [0, 0])
  const [tp, tt] = sum('tests')
  const [ap, at] = sum('asserts')
  const passed = units.filter(u => u.ok).length
  const of = c => c ? `${c.passed} of ${c.total}` : 'none reported'
  const when = `${r.date.slice(0, 10)} ${r.date.slice(11, 16)} UTC`
  const failures = units.filter(u => !u.ok)
  const L = [
    `# Test report: ${r.package}`,
    '',
    r.ok
      ? `The package passed its \`${r.set}\` set: all ${units.length} units, ${tp} of ${tt} tests and ${ap} of ${at} asserts.`
      : `The package did not pass its \`${r.set}\` set: ${passed} of ${units.length} units passed, ${tp} of ${tt} tests and ${ap} of ${at} asserts.`,
    '',
    '| | |',
    '|---|---|',
    `| Package | \`${r.package}\` |`,
    `| Set | \`${r.set}\` |`,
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
  L.push('', r.content
    ? `Written by the package's pre-release from \`${r.set}.json\`, beside it. The content is the hash of the bundle that was tested, its test reports left out.`
    : `Written by a development run from \`${r.set}.json\`, beside it: a run from the package, no bundle, so no content.`, '')
  return L.join('\n')
}

// Every target in the / form: the entries, the sets, the modules, the units.
const slashForms = () => [...Object.keys(ENTRIES), ...Object.keys(SETS), ...(Object.keys(UNITS).some(u => u.startsWith('/test/modules/')) ? ['/test/modules'] : []), ...Object.keys(UNITS)]

// The <protocol>/<action> form: a target under a protocol the mapping has
// (bundle always).
const PROTOCOLS = [...new Set(['bundle', ...Object.values(MAPPING).map(e => e.protocol)])]
const isEntry = target => typeof target === 'string' && PROTOCOLS.some(p => target.startsWith(`${p}/`))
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
  if (isEntry(target)) return answerFor(target, { args, flags, exec, dryRun, print, env, imported: true })
  if (!isSlash(target)) return unknown(target)
  if (target === '/') {
    if (dryRun) return slashForms()
    throw new Error('/ is not run: name an entry (a dry run lists them)')
  }
  if (ENTRIES[target]) return dryRun ? [target] : ENTRIES[target]()
  const units = expand(target)
  if (!units) throw new Error(`no such entry: ${target}`)
  if (dryRun) return units
  if (SETS[target]) return reported(target.slice('/test/'.length), () => runUnits(target, units, { print, env }))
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
      log(lvl, event, `${(typeof line === 'function' ? event : line).replace(/\.$/, '')}: failed, ${err.message} (${Date.now() - began} ms)`)
      throw err
    }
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
async function answerFor (target, { args = [], flags = {}, exec = null, dryRun = false, print = null, env = null, level = 'info', imported = false }) {
  if (!LEVELS.includes(level)) return refusal(target, `Refused: --log=${level}, not a level: ${LEVELS.join(', ')}.`)
  if (target === 'bundle/') {
    if (!dryRun) return refusal(target, 'Refused: bundle/ is not run, name an entry (a dry run lists them).')
    const listed = Object.entries(MAPPING).map(([t, e]) => ({ target: t, build: e.build, runtime: e.runtime }))
    return answer(target, true, `Dry run: bundle/, ${listed.length} entries and the / forms, nothing run.`, [{ name: 'targets', type: 'targets', value: [...listed, ...slashForms()] }])
  }
  const e = MAPPING[target]
  if (!e) return refusal(target, `Refused: no such entry, ${target} (a dry run of bundle/ lists them).`)
  if (!e.build && standalone()) return refusal(target, `Refused: ${target} is not run standalone, its build flag false (HAICC_BUILD set).`)
  if (target === 'bundle/deploy' && !ENTRIES['/deploy']) return refusal(target, 'Refused: bundle/deploy, no deploy.js: this package cannot unpack itself.')
  // console: a test's unit lines, a deploy's steps, on standard error unless the caller takes them
  const out = print ?? (line => console.error(line))
  if (target === 'bundle/test') {
    const [name] = args
    if (!TESTS.includes(name)) {
      if (!dryRun) await refusedReport(name)
      return refusal(target, name ? `Refused: bundle/test ${name}, no such unit (bundle/test takes ${TESTS.join(', ')}).` : `Refused: bundle/test needs a unit, bundle/test <unit>: ${TESTS.join(', ')}.`)
    }
    const asked = `bundle/test ${name}`
    const units = expand(`/test/${name}`)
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
  // a dry run of a generated entry with no handler (bundle/run, bundle/deploy): the entry
  if (dryRun && !e.handler) return answer(target, true, `Dry run: ${target}, nothing run.`, [{ name: 'targets', type: 'targets', value: [e] }])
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
// A failure said in a line (lib/report.js's, written in): its test, then
// each failed assert with its values; died said.
export const failureLine = f => typeof f === 'string' ? f : [f.test, ...(f.died ? ['(ended with no result: a throw or a timeout)'] : []), ...(f.asserts ?? []).map(a => `${a.message}${a.actual != null || a.expected != null ? ` (actual ${a.actual ?? '-'}, expected ${a.expected ?? '-'})` : ''}`)].join(' | ')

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
  else if (target === 'bundle/run' && MAPPING[target]) {
    // the program: run.js sees no target, every other argument as given
    Bare.argv.splice(2, 1)
    await ENTRIES['/run']()
  } else if (isEntry(target)) {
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
