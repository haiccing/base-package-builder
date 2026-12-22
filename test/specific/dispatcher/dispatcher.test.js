// The package's own test of its dispatcher, the fixed main.js
// (dispatcher/main.js, README.md beside it), on a stand-in package in a
// stand-in root made here: its package.json, its dispatcher/ the package's,
// as a base update gives it, its modules assembled by the module's
// assemble from that root (its node_modules the package's own), main.js
// copied there; a run.js that says it ran and what it was given; a
// deploy.js written by each case (none: the reserved line). Its handler
// mapping: a fixture module put among its modules (its handlers, a test of
// its own), its entries (handlers/mapping/mapping.json), tests of its own
// (one that fails, one in situ) and sets; each read by main.js at run
// time, nothing assembled again. Run from its folder (bare main.js,
// HAICC_BUILD only where a case sets it), imported (its main.js), and from
// its bundle (its include file written again, then bundled by the module's
// bundlePackage into a sources folder of its own, the running platform its
// host). Its test run the one writer of its report (test-reports/<set>/),
// seen in the package's folder, and from the bundle in the folder
// HAICC_REPORT_FOLDER names. Removed after.
import test, { hook } from '../../../modules/node_modules/brittle/index.js'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync, readdirSync, existsSync, symlinkSync, copyFileSync } from '../../../modules/node_modules/bare-fs/index.js'
import { join, dirname } from '../../../modules/node_modules/bare-path/index.js'
import { fileURLToPath, pathToFileURL } from '../../../modules/node_modules/bare-url/index.js'
import { spawn } from '../../../modules/node_modules/bare-subprocess/index.js'
import os from '../../../modules/node_modules/bare-os/index.js'
import { assemble, bundlePackage, writeInclude, copy } from '../../../modules/pear-full-square/base-package-builder/index.js'
import { render } from '../../../dispatcher/report.js'

const own = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const platform = `${os.platform()}-${os.arch()}`
const put = (root, f, v) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), typeof v === 'string' ? v : JSON.stringify(v, null, 2) + '\n') }
// A stand-in exec, the caller's: its entries kept, a step's line said
// once its result is there.
function standInExec () {
  const entries = []
  const log = (level, event, line) => { entries.push({ level, event, line }) }
  const step = async (event, line, fn, level = 'verbose') => { const r = await fn(); log(level, event, typeof line === 'function' ? line(r) : line); return r }
  return { entries, log, step }
}
// A stand-in package's dispatcher: the package's dispatcher/, as its base
// update gives it, and its main.js, as its assembly copies it.
function dispatcherOf (folder) {
  copy(join(own, 'dispatcher'), join(folder, 'dispatcher'))
  copyFileSync(join(folder, 'dispatcher', 'main.js'), join(folder, 'main.js'))
}

// A stand-in root: its package.json, workspaces no modules, its
// assemble.platforms the running platform; its node_modules a link to the
// package's own.
const top = mkdtempSync(join(os.tmpdir(), 'package-builder-dispatcher-'))
put(top, 'package.json', { workspaces: [], assemble: { platforms: [platform] } })
symlinkSync(join(own, 'modules', 'node_modules'), join(top, 'node_modules'))
const pkg = join(top, 'stand-in')

// A process run to its end: its exit code, its lines (standard output,
// standard error). HAICC_BUILD only when build is asked for; the
// report's variables only as given (told: HAICC_REPORT_FOLDER and
// HAICC_REPORT_CONTENT).
const REPORT_VARS = ['HAICC_BUILD', 'HAICC_REPORT_FOLDER', 'HAICC_REPORT_CONTENT']
function bare (args, cwd = top, { build = false, told = {} } = {}) {
  const env = Object.fromEntries(os.getEnvKeys().filter(k => !REPORT_VARS.includes(k)).map(k => [k, os.getEnv(k)]))
  if (build) env.HAICC_BUILD = '1'
  Object.assign(env, told)
  return new Promise(resolve => {
    const child = spawn(os.execPath(), args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] })
    let out = ''
    let err = ''
    child.stdout.on('data', d => { out += d })
    child.stderr.on('data', d => { err += d })
    const lines = s => s.split('\n').filter(Boolean)
    child.on('close', code => resolve({ code, out: lines(out), err: lines(err) }))
  })
}
// The stand-in's main.js as the program; its answer, the last line.
const main = (args, opts) => bare([join(pkg, 'main.js'), ...args], top, opts)
const answerOf = r => JSON.parse(r.out.at(-1))

// The stand-in's deploy.js (null: none), read by main.js at its next run.
function deployJs (src) {
  if (src === null) rmSync(join(pkg, 'deploy.js'), { force: true })
  else writeFileSync(join(pkg, 'deploy.js'), src)
}
// A deploy.js that says what it was given, a line on each output, and
// answers code.
const answering = code => `export function deploy ({ dir, from, bare, print, printError }) {
  print(JSON.stringify({ dir, from, bare }))
  printError('said on standard error')
  return ${JSON.stringify(code)}
}
`
const given = r => JSON.parse(r.out.find(l => l.startsWith('{')))
const ranRun = r => r.out.includes('run.js ran')
const runGot = r => JSON.parse(r.out[r.out.indexOf('run.js ran') + 1])

put(pkg, 'package.json', { type: 'module', modules: [] })
put(pkg, 'run.js', "console.log('run.js ran')\nconsole.log(JSON.stringify(Bare.argv.slice(2)))\n")
copy(join(own, 'dispatcher'), join(pkg, 'dispatcher'))
const assembled = await assemble({ log: () => {}, step: (event, line, fn) => fn() }, { protocol: 'package', action: 'assemble', uri: ['.'], args: [pkg], flags: { root: top } })

// The fixture, after the assembly (which replaces modules/): a module the
// stand-in carries, its handlers (each fn(exec, form)) and a test of its
// own; loading it counted, to see when it is loaded.
put(pkg, 'modules/fixture/handlers-mod/package.json', { name: 'handlers-mod', type: 'module', main: 'index.js' })
put(pkg, 'modules/fixture/handlers-mod/index.js', [
  'globalThis.handlersLoaded = (globalThis.handlersLoaded ?? 0) + 1',
  "export async function echo (exec, form) { exec.log('info', 'echoed', 'the form said'); return JSON.stringify(form) }",
  "export async function attaches (exec) { exec.log('info', 'attached', 'one'); return { message: 'Attached: one.', attachments: [{ name: 'one', type: 'number', value: 1 }] } }",
  "export async function throws (exec) { exec.log('info', 'throwing', 'about to'); throw new Error('the handler failed') }",
  "export async function other (exec) { return exec.find('/x') }",
  "export async function stepfails (exec) { await exec.step('work', 'Working.', async () => { throw new Error('it broke') }) }",
  "export async function logs (exec) { const n = await exec.step('count', r => `${r} counted.`, () => 3); exec.log('info', 'done', `Done: ${n}.`); exec.log('debug', 'detail', 'a detail'); return `Counted ${n}.` }",
  "export async function careful (exec, { flags }) { exec.log('info', 'careful', flags['dry-run'] ? 'would write' : 'wrote'); return flags['dry-run'] ? 'Would write.' : 'Wrote.' }",
  ''
].join('\n'))
// Its tests in folders, any name: one named differently from its folder,
// found; one flat in test/ and one deeper, failing, not found. Each takes
// brittle by path, from the package's modules/node_modules.
const brittleFrom = depth => [...Array(depth).fill('..'), 'node_modules', 'brittle', 'index.js'].join('/')
put(pkg, 'modules/fixture/handlers-mod/test/own/own.test.js', `import test from '${brittleFrom(4)}'\ntest('the module\\'s own', (t) => { t.pass() })\n`)
put(pkg, 'modules/fixture/handlers-mod/test/other/named-differently.test.js', `import test from '${brittleFrom(4)}'\ntest('named differently', (t) => { t.pass() })\n`)
put(pkg, 'modules/fixture/handlers-mod/test/flat.test.js', `import test from '${brittleFrom(3)}'\ntest('flat', (t) => { t.fail('flat in test/') })\n`)
put(pkg, 'modules/fixture/handlers-mod/test/other/deeper/deeper.test.js', `import test from '${brittleFrom(5)}'\ntest('deeper', (t) => { t.fail('deeper') })\n`)
// Its mapping, handlers/mapping/mapping.json, keyed on <protocol>/<action> whole: a
// handler each, build true, runtime false; one named with a hyphen; and
// one for the runtime only, in a protocol of two segments.
const entry = (protocol, action, fn, flags = { build: true, runtime: false }) => ({ protocol, action, input: 'none', output: 'message', handler: `fixture/handlers-mod/${fn}`, ...flags })
const keyed = (...entries) => Object.fromEntries(entries.map(e => [`${e.protocol}/${e.action}`, e]))
const MAPPED = keyed(
  ...['echo', 'attaches', 'throws', 'other', 'logs', 'careful'].map(fn => entry('bundle', fn, fn)),
  entry('bundle', 'step-fails', 'stepfails'),
  entry('fix/deep', 'runtime-only', 'echo', { build: false, runtime: true })
)
put(pkg, 'handlers/mapping/mapping.json', MAPPED)
// Its tests: one that passes, one that fails, one in situ; its sets. Each
// takes brittle from the package's modules/node_modules, by path.
const brittle = ['..', '..', 'modules', 'node_modules', 'brittle', 'index.js'].join('/')
const unit = assert => `import test from '${brittle}'\ntest('its own', (t) => { ${assert} })\n`
put(pkg, 'test/own/run.js', unit('t.pass()'))
put(pkg, 'test/broken/run.js', unit("t.fail('it fails')"))
put(pkg, 'test/thing-in-situ/run.js', unit('t.pass()'))
put(pkg, 'test/full.json', { description: 'every test', tests: ['own', 'modules'] })
put(pkg, 'test/bad.json', { description: 'one fails', tests: ['own', 'broken'] })
put(pkg, 'test/situ.json', { description: 'in situ', tests: ['own', 'thing-in-situ'] })
put(pkg, 'test/outer.json', { description: 'a set naming the in-situ set', tests: ['own', 'situ'] })
// Its failures other than a failing test: a test that throws, a unit where
// no test runs; a set each.
put(pkg, 'test/thrower/run.js', `import test from '${brittle}'\ntest('it throws', () => { throw new Error('it threw') })\n`)
put(pkg, 'test/empty/run.js', '// no test here\n')
put(pkg, 'test/thrown.json', { description: 'a test throws', tests: ['own', 'thrower'] })
put(pkg, 'test/nothing.json', { description: 'no test runs', tests: ['empty'] })

test('the stand-in assembled: its main.js its dispatcher/main.js', (t) => {
  t.ok(assembled.startsWith('Assembled: '), 'assembled')
  t.ok(existsSync(join(pkg, 'modules', 'node_modules', 'bare-os')), 'its modules/node_modules: the dispatcher\'s imports')
  t.is(readFileSync(join(pkg, 'main.js'), 'utf8'), readFileSync(join(own, 'dispatcher', 'main.js'), 'utf8'), 'its main.js, the package\'s dispatcher/main.js')
})

test('read at run time: the mapping from handlers/mapping/mapping.json, the old place not; an entry, a test, a set added after the assembly, found', async (t) => {
  put(pkg, 'handlers/mapping.json', { 'bundle/old': entry('bundle', 'old', 'echo') })
  const targets = async () => answerOf(await main(['bundle/', '--dry-run'])).attachments[0].value
  let value = await targets()
  t.ok(value.some(v => v.target === 'fix/deep/runtime-only'), 'an entry of handlers/mapping/mapping.json')
  t.absent(value.some(v => v.target === 'bundle/old'), 'handlers/mapping.json, the old place: not read')
  rmSync(join(pkg, 'handlers', 'mapping.json'))
  put(pkg, 'handlers/mapping/mapping.json', { ...MAPPED, 'bundle/later': entry('bundle', 'later', 'echo') })
  put(pkg, 'test/later/run.js', unit('t.pass()'))
  put(pkg, 'test/later-set.json', { description: 'added later', tests: ['later'] })
  value = await targets()
  t.ok(value.some(v => v.target === 'bundle/later') && value.includes('/test/later') && value.includes('/test/later-set'), 'an entry, a test and a set added: found, nothing assembled again')
  t.is((await main(['bundle/test', 'later-set'])).code, 0, 'the set added: run')
  put(pkg, 'handlers/mapping/mapping.json', MAPPED)
  rmSync(join(pkg, 'test', 'later'), { recursive: true })
  rmSync(join(pkg, 'test', 'later-set.json'))
})

test('deploy.js answering 0: exit 0, its lines passed through, the folder made absolute, from the package\'s folder', async (t) => {
  deployJs(answering(0))
  const r = await bare([join(pkg, 'main.js'), '/deploy', 'into'])
  t.is(r.code, 0, 'exit 0')
  t.alike(given(r), { dir: join(top, 'into'), from: pkg, bare: os.execPath() }, 'dir: the folder given, absolute; from: the package\'s folder, no trailing /; bare: the Bare running')
  t.alike(r.err, ['said on standard error'], 'printError: a line of standard error')
  t.absent(ranRun(r), 'run.js not run')
})

test('deploy.js answering 1, or anything else but 0: exit 1', async (t) => {
  for (const code of [1, 5, 'done']) {
    deployJs(answering(code))
    const r = await bare([join(pkg, 'main.js'), '/deploy', top])
    t.is(r.code, 1, `${JSON.stringify(code)}: exit 1`)
    t.is(given(r).dir, top, `${JSON.stringify(code)}: its deploy called`)
  }
})

test('deploy.js throwing, or with no deploy export: its message the last line on standard error, exit 1', async (t) => {
  deployJs("export async function deploy ({ print }) {\n  print('a step')\n  throw new Error('the stand-in could not unpack itself')\n}\n")
  let r = await bare([join(pkg, 'main.js'), '/deploy', top])
  t.is(r.code, 1, 'throwing: exit 1')
  t.alike(r.out, ['a step'], 'its lines before it passed through')
  t.is(r.err.at(-1), 'the stand-in could not unpack itself', 'its message, last on standard error')
  deployJs('export const other = 1\n')
  r = await bare([join(pkg, 'main.js'), '/deploy', top])
  t.is(r.code, 1, 'no deploy export: exit 1')
  t.ok(r.err.at(-1).includes('no deploy export'), 'said, last on standard error')
})

test('no deploy.js: /deploy reserved, the line on standard error, exit 1, never handed to /run, --dry-run too', async (t) => {
  deployJs(null)
  for (const args of [['/deploy', top], ['/deploy'], ['/deploy', '--dry-run']]) {
    const r = await bare([join(pkg, 'main.js'), ...args])
    t.is(r.code, 1, `${args.join(' ')}: exit 1`)
    t.alike(r.err, ['no deploy entry: this package cannot unpack itself'], `${args.join(' ')}: the reserved line`)
    t.absent(ranRun(r), `${args.join(' ')}: run.js not run`)
  }
})

test('no folder given: the usage on standard error, exit 1; --dry-run with deploy.js, as before', async (t) => {
  deployJs(answering(0))
  let r = await bare([join(pkg, 'main.js'), '/deploy'])
  t.is(r.code, 1, 'exit 1')
  t.alike(r.err, ['usage: /deploy <folder>'], 'the usage')
  t.absent(r.out.length, 'its deploy not called')
  r = await bare([join(pkg, 'main.js'), '/deploy', '--dry-run'])
  t.is(r.code, 0, 'a dry run: exit 0')
  t.alike(r.out, ['["/deploy"]'], 'a dry run: the entry, nothing deployed')
})

test('the mapping: the entries of mapping.json and the reserved ones, each its build and runtime; bundle/ a dry run, the / forms after; not a dry run, refused', async (t) => {
  let r = await main(['bundle/', '--dry-run'])
  t.is(r.code, 0, 'exit 0')
  const a = answerOf(r)
  t.alike([a.target, a.ok, a.attachments.map(x => [x.name, x.type])], ['bundle/', true, [['targets', 'targets']]], 'the one structure, the list attached as targets')
  const value = a.attachments[0].value
  const listed = Object.fromEntries(value.filter(v => typeof v === 'object').map(v => [v.target, [v.build, v.runtime]]))
  t.alike(listed['bundle/echo'], [true, false], 'an entry of mapping.json, its flags')
  t.alike(listed['bundle/step-fails'], [true, false], 'one named with a hyphen, by its key')
  t.alike(listed['fix/deep/runtime-only'], [false, true], 'one for the runtime only, its protocol two segments, its flags')
  for (const g of ['bundle/run', 'bundle/deploy', 'bundle/test']) t.alike(listed[g], [true, false], `reserved: ${g}, build, not runtime`)
  t.absent(Object.keys(listed).some(k => k.startsWith('bundle/test/')), 'no entry a test unit: bundle/test takes the unit')
  const forms = value.filter(v => typeof v === 'string')
  t.ok(['/run', '/deploy', '/test/own', '/test/thing-in-situ', '/test/situ', '/test/modules'].every(f => forms.includes(f)), 'then the / forms, the in-situ ones among them')
  t.is(value.findIndex(v => typeof v === 'string'), Object.keys(listed).length, 'the entries first')
  r = await main(['bundle/'])
  t.is(r.code, 2, 'bundle/ not a dry run: exit 2')
  t.ok(answerOf(r).refused, 'refused')
})

test('in situ: no entry for a unit whose name ends -in-situ, nor for a set that names one, through the sets it names too; their / forms run', async (t) => {
  for (const name of ['thing-in-situ', 'situ', 'outer']) {
    const r = await main(['bundle/test', name, '--dry-run'])
    t.is(r.code, 2, `bundle/test ${name}: exit 2`)
    t.ok(answerOf(r).message.includes('no such unit'), `bundle/test ${name}: no such unit`)
  }
  const r = await main(['/test/situ'])
  t.is(r.code, 0, '/test/situ: run, exit 0')
  t.alike(answerOf(r).units.map(u => u.unit), ['/test/own', '/test/thing-in-situ'], 'its units, as today')
})

test('HAICC_BUILD set: an entry whose build flag is false refused, named, exit 2; without it, run; a / form unchecked', async (t) => {
  let r = await main(['fix/deep/runtime-only'], { build: true })
  t.is(r.code, 2, 'HAICC_BUILD set: exit 2')
  const a = answerOf(r)
  t.alike([a.target, a.ok, a.refused], ['fix/deep/runtime-only', false, true], 'refused')
  t.ok(a.message.includes('build flag false'), 'named: its build flag')
  r = await main(['fix/deep/runtime-only'])
  t.is(r.code, 0, 'without HAICC_BUILD: run, exit 0')
  t.alike(JSON.parse(answerOf(r).message), { protocol: 'fix/deep', action: 'runtime-only', uri: ['.'], args: [], flags: {} }, 'its handler called, its protocol and action as mapped')
  r = await main(['bundle/echo'], { build: true })
  t.is(r.code, 0, 'a build entry, HAICC_BUILD set: run')
  r = await main(['/test/full'], { build: true })
  t.is(r.code, 0, 'a / form, HAICC_BUILD set: exit 0')
  t.alike(Object.keys(answerOf(r)), ['target', 'ok', 'units'], 'today\'s answer, unchecked')
})

test('no such entry: refused, exit 2, its protocol the mapping\'s; one line, nothing on standard error', async (t) => {
  for (const target of ['bundle/nope', 'fix/deep/nope', 'bundle/test/own']) {
    const r = await main([target])
    t.is(r.code, 2, `${target}: exit 2`)
    t.is(r.out.length, 1, `${target}: one line`)
    t.alike(r.err, [], `${target}: nothing on standard error`)
    const a = answerOf(r)
    t.alike([a.target, a.ok, a.refused, a.attachments], [target, false, true, []], `${target}: the structure, refused`)
    t.ok(a.message.startsWith('Refused: no such entry'), `${target}: why`)
  }
})

test('the fallback, as before the handler mapping: anything else, none among it, /run, every argument run.js\'s; an entry\'s form with no entry refused; bundle/run and /run given no target', async (t) => {
  const cases = [
    [[join(top, 'a-dir')], 'a folder\'s absolute path'],
    [['/nope', 'x'], 'a / form it does not have'],
    [['start', '--work=x'], 'start --work=x'],
    [['--work=w', '--sources=s'], 'flags first'],
    [['--help'], '--help'],
    [['other/x'], 'a protocol the mapping has not'],
    [['fix/x'], 'a protocol the mapping has not, the first segment of one it has'],
    [[], 'no argument']
  ]
  for (const [args, what] of cases) {
    const r = await main(args)
    t.is(r.code, 0, `${what}: exit 0`)
    t.alike(runGot(r), args, `${what}: run.js ran, every argument its`)
  }
  let r = await main(['bundle/nope'])
  t.alike([r.code, answerOf(r).refused], [2, true], 'an entry\'s form, no such entry: refused, exit 2')
  t.absent(ranRun(r), 'run.js not run')
  r = await main(['bundle/run', 'a', '--dry-run', '--log=debug'], { build: true })
  t.alike(runGot(r), ['a', '--dry-run', '--log=debug'], 'bundle/run: no target, every other argument as given')
  r = await main(['/run', 'a'])
  t.alike(runGot(r), ['a'], '/run: no target')
})

test('a handler: called with its form, flags and args; the command line\'s exec, its entries on standard error', async (t) => {
  let r = await main(['bundle/echo', 'x', '--k=v', '--b', 'y', '--log=info'])
  t.is(r.code, 0, 'exit 0')
  t.is(r.out.length, 1, 'one line on standard output')
  t.alike(JSON.parse(answerOf(r).message), { protocol: 'bundle', action: 'echo', uri: ['.'], args: ['x', 'y'], flags: { k: 'v', b: true } }, '--x=y a flag, --x true, the rest args; --log the dispatcher\'s')
  t.alike(r.err, ['info bundle.echo.echoed: the form said'], 'its entry, under its protocol and action')
  r = await main(['fix/deep/runtime-only'])
  t.alike(r.err, ['info fix.deep.runtimeOnly.echoed: the form said'], 'its event in JS style: dotted, camelCase')
})

test('the command line\'s exec: kept to --log, info by default, a step its time, a step that throws logged, an unknown level refused, the levels named; another member refused, named', async (t) => {
  let r = await main(['bundle/logs'])
  t.alike(r.err, ['info bundle.logs.done: Done: 3.'], 'info by default')
  t.is(answerOf(r).message, 'Counted 3.', 'its message')
  r = await main(['bundle/logs', '--log=verbose'])
  t.is(r.err.length, 2, '--log=verbose: its step too, not debug')
  t.ok(/^verbose bundle\.logs\.count: 3 counted\. \(\d+ ms\)$/.test(r.err[0]), 'a step: its line of its result, its time after it')
  r = await main(['bundle/logs', '--log=debug'])
  t.is(r.err.at(-1), 'debug bundle.logs.detail: a detail', '--log=debug: everything')
  r = await main(['bundle/logs', '--log=loud'])
  t.is(r.code, 2, 'an unknown level: exit 2')
  t.alike([answerOf(r).refused, answerOf(r).message], [true, 'Refused: --log=loud, not a level: error, warn, info, verbose, debug.'], 'refused, the levels named')
  t.alike(r.err, [], 'nothing run')
  r = await main(['bundle/step-fails', '--log=verbose'])
  t.is(r.code, 1, 'a step that throws: exit 1')
  t.ok(/^verbose bundle\.stepFails\.work: Working: failed, it broke \(\d+ ms\)$/.test(r.err[0]), 'logged, its line\'s period off before ": failed"')
  r = await main(['bundle/other'])
  t.is(r.code, 1, 'another member: exit 1')
  t.ok(answerOf(r).message.startsWith('exec.find: not given here'), 'refused, named')
})

test('the one output structure: a message and its attachments; a throw not ok, exit 1, its message the error\'s; a dry run the entry', async (t) => {
  let r = await main(['bundle/attaches'])
  t.is(r.code, 0, 'exit 0')
  t.alike(answerOf(r), { target: 'bundle/attaches', ok: true, message: 'Attached: one.', attachments: [{ name: 'one', type: 'number', value: 1 }] }, 'its message and attachments')
  r = await main(['bundle/throws'])
  t.is(r.code, 1, 'a throw: exit 1')
  t.alike(answerOf(r), { target: 'bundle/throws', ok: false, message: 'the handler failed', attachments: [] }, 'not ok, its message the error\'s')
  t.alike(r.err, ['info bundle.throws.throwing: about to'], 'what it logged before')
  deployJs(answering(0))
  r = await main(['bundle/deploy', 'into', '--dry-run'])
  t.is(r.code, 0, 'a dry run: exit 0')
  t.alike(answerOf(r).attachments, [{ name: 'targets', type: 'targets', value: [{ protocol: 'bundle', action: 'deploy', input: 'folder', output: 'deployed', handler: null, build: true, runtime: false }] }], 'a reserved entry: the entry itself, nothing run')
  t.alike(r.err, [], 'nothing logged')
})

test('a test entry: its units each its own process, their lines on standard error, its report attached, its names in the form called', async (t) => {
  let r = await main(['bundle/test', 'bad'], { build: true })
  t.is(r.code, 1, 'a unit failed: exit 1')
  t.is(r.out.length, 1, 'one line on standard output')
  const a = answerOf(r)
  t.is(a.target, 'bundle/test', 'its target the entry')
  t.ok(a.message.startsWith('Failed: bundle/test bad, 1 of 2 units.'), 'its message, the outcome first')
  t.ok(a.message.includes('bundle/test broken: its own'), 'what failed')
  t.alike(a.attachments.map(x => [x.name, x.type]), [['report', 'report']], 'its report attached')
  const report = a.attachments[0].value
  t.alike([report.target, report.ok, report.units.map(u => [u.unit, u.ok])], ['bundle/test bad', false, [['bundle/test own', true], ['bundle/test broken', false]]], 'its names in the form called')
  t.ok(r.err.includes('# bundle/test own') && r.err.includes('# bundle/test broken'), 'each unit\'s heading on standard error')
  t.ok(r.err.some(l => l.startsWith('# tests = ')), 'brittle\'s lines on standard error')
  r = await main(['bundle/test', 'full'])
  t.is(r.code, 0, 'passed: exit 0')
  t.is(answerOf(r).message, 'Passed: bundle/test full, 2 units.', 'its message')
  r = await main(['bundle/test', 'full', '--dry-run'])
  t.alike(answerOf(r).attachments[0].value, ['bundle/test own', 'bundle/test modules/fixture/handlers-mod'], 'a dry run: its units, nothing run')
  r = await main(['bundle/test', 'modules/fixture/handlers-mod'])
  t.alike([r.code, answerOf(r).message], [0, 'Passed: bundle/test modules/fixture/handlers-mod, 1 unit.'], 'one module alone')
  t.alike(answerOf(r).attachments[0].value.units[0].tests, { passed: 2, total: 2 }, 'its tests in folders, one named differently from its folder; flat and deeper ones not')
  r = await main(['bundle/test'])
  t.alike([r.code, answerOf(r).refused], [2, true], 'no unit: refused, exit 2')
  t.ok(answerOf(r).message.includes('own'), 'the units it takes named')
  r = await main(['bundle/test', 'nope'])
  t.alike([r.code, answerOf(r).message.startsWith('Refused: bundle/test nope, no such unit')], [2, true], 'no such unit: refused')
  r = await main(['/test/full'])
  t.alike(answerOf(r).units.map(u => u.unit), ['/test/own', '/test/modules/fixture/handlers-mod'], 'through the alias: its names as today')
})

// A set's report in a folder: its data, null when none; its text.
const reportsIn = folder => existsSync(join(folder, 'test-reports')) ? readdirSync(join(folder, 'test-reports')).sort() : []
const dataOf = (folder, set) => existsSync(join(folder, 'test-reports', set, `${set}.json`)) ? JSON.parse(readFileSync(join(folder, 'test-reports', set, `${set}.json`), 'utf8')) : null
const textOf = (folder, set) => existsSync(join(folder, 'test-reports', set, `${set}.md`)) ? readFileSync(join(folder, 'test-reports', set, `${set}.md`), 'utf8') : null
// The package's test reports emptied, as development keeps them.
const emptied = () => rmSync(join(pkg, 'test-reports'), { recursive: true, force: true })

test('its test run the one writer, from the package: a failing set writes test-reports/<set>/<set>.json and <set>.md, without content, <set>.md render of <set>.json; the units nothing', async (t) => {
  emptied()
  const r = await main(['bundle/test', 'bad'], { build: true })
  t.is(r.code, 1, 'a unit failed: exit 1')
  const data = dataOf(pkg, 'bad')
  t.ok(data, 'test-reports/bad/bad.json written')
  t.alike([data?.set, data?.ok, data?.units?.map(u => u.ok)], ['bad', false, [true, false]], 'its set, not passed, each unit')
  t.is(data?.content, undefined, 'a development report: no content')
  t.is(textOf(pkg, 'bad'), data && render(data), 'test-reports/bad/bad.md: render of bad.json')
  t.alike(reportsIn(pkg), ['bad'], 'the units, each its own process: nothing written')
  emptied()
  await main(['/test/bad'])
  t.is(dataOf(pkg, 'bad')?.ok, false, '/test/bad, a set by its / form: written alike')
  t.alike(reportsIn(pkg), ['bad'], 'its units: nothing written')
})

test('its set\'s report cleared first: test-reports/<set>/ removed before the run', async (t) => {
  emptied()
  put(pkg, 'test-reports/bad/older.md', 'an older report\n')
  await main(['bundle/test', 'bad'])
  t.absent(existsSync(join(pkg, 'test-reports', 'bad', 'older.md')), 'what was there before: removed')
  t.ok(dataOf(pkg, 'bad'), 'its report written')
})

test('a passing set from the package: nothing written, its report there before removed', async (t) => {
  emptied()
  put(pkg, 'test-reports/full/full.json', { set: 'full', ok: false, units: [] })
  put(pkg, 'test-reports/full/full.md', 'an older report\n')
  const r = await main(['bundle/test', 'full'])
  t.is(r.code, 0, 'passed: exit 0')
  t.absent(existsSync(join(pkg, 'test-reports', 'full')), 'test-reports/full/ removed')
  t.alike(reportsIn(pkg), [], 'nothing written')
})

test('every failure reported: a thrown error, a unit where no test ran, a refused set', async (t) => {
  emptied()
  let r = await main(['bundle/test', 'thrown'])
  t.is(r.code, 1, 'a thrown error: exit 1')
  let data = dataOf(pkg, 'thrown')
  t.alike([data?.ok, data?.units?.map(u => u.ok)], [false, [true, false]], 'a thrown error: written, a failure')
  t.ok(data?.units?.[1]?.failures?.length, 'a thrown error: its failure in the report')
  r = await main(['bundle/test', 'nothing'])
  t.is(r.code, 1, 'no test ran: exit 1')
  data = dataOf(pkg, 'nothing')
  t.alike([data?.ok, data?.units?.map(u => u.ok)], [false, [false]], 'no test ran: written, a failure')
  t.ok(data?.units?.[0]?.failures?.length, 'no test ran: its failure in the report')
  r = await main(['bundle/test', 'nope'])
  t.is(r.code, 2, 'a refused set: exit 2')
  data = dataOf(pkg, 'nope')
  t.is(data?.ok, false, 'a refused set: test-reports/nope/nope.json written, ok false')
  t.is(textOf(pkg, 'nope'), data && render(data), 'a refused set: nope.md render of nope.json')
  t.alike(reportsIn(pkg), ['nope', 'nothing', 'thrown'], 'the sets\' reports, no unit\'s')
})

test('a single unit alone: bundle/test <unit> writes test-reports/<unit>/; /test/<name>, a unit\'s own path, nothing', async (t) => {
  emptied()
  let r = await main(['bundle/test', 'broken'])
  t.is(r.code, 1, 'bundle/test broken: exit 1')
  t.alike([dataOf(pkg, 'broken')?.set, dataOf(pkg, 'broken')?.ok], ['broken', false], 'bundle/test broken: test-reports/broken/broken.json')
  t.ok(textOf(pkg, 'broken'), 'and broken.md')
  emptied()
  r = await main(['/test/broken'])
  t.not(r.code, 0, '/test/broken: failed')
  t.alike(reportsIn(pkg), [], '/test/broken: nothing written')
})

// The stand-in bundled into a sources folder: its include file written
// again first (what was added after its assembly imported too). -> its
// manifest entry and its bundle's file.
async function bundled (folder) {
  writeInclude(pkg)
  const out = join(top, folder)
  const entry = await bundlePackage({ folder: pkg, out, root: top, hosts: [platform] })
  return { entry, file: join(out, entry.file) }
}

test('from the bundle: told HAICC_REPORT_FOLDER and HAICC_REPORT_CONTENT, a report always, with that content, its set\'s report cleared first; not told, nothing written, its report in its answer', async (t) => {
  emptied()
  const { entry, file } = await bundled('report-sources')
  const told = join(top, 'told')
  mkdirSync(told, { recursive: true })
  const env = { HAICC_REPORT_FOLDER: told, HAICC_REPORT_CONTENT: entry.content }
  put(told, 'test-reports/full/older.md', 'an older report\n')
  let r = await bare([file, 'bundle/test', 'full'], top, { build: true, told: env })
  t.is(r.code, 0, 'passed: exit 0')
  t.absent(existsSync(join(told, 'test-reports', 'full', 'older.md')), 'its set\'s report cleared first: what was there before in the folder told removed')
  let data = dataOf(told, 'full')
  t.alike([data?.set, data?.ok, data?.content], ['full', true, entry.content], 'passed: test-reports/full/full.json written in the folder told, with the content told')
  t.is(textOf(told, 'full'), data && render(data), 'full.md: render of full.json')
  r = await bare([file, 'bundle/test', 'bad'], top, { build: true, told: env })
  t.is(r.code, 1, 'failed: exit 1')
  data = dataOf(told, 'bad')
  t.alike([data?.set, data?.ok, data?.content], ['bad', false, entry.content], 'failed: test-reports/bad/bad.json written, with the content told')
  t.alike(reportsIn(told), ['bad', 'full'], 'the sets\' reports, no unit\'s')
  const untold = join(top, 'untold')
  mkdirSync(untold, { recursive: true })
  r = await bare([file, 'bundle/test', 'bad'], untold, { build: true })
  t.is(r.code, 1, 'not told, failed: exit 1')
  t.is(answerOf(r).attachments[0]?.value?.ok, false, 'not told: its report in its answer')
  t.alike([reportsIn(untold), reportsIn(pkg)], [[], []], 'not told: nothing written, where it runs nor in the package')
})

test('bundle/deploy: the structure last, its steps on standard error; refused without deploy.js or a folder', async (t) => {
  deployJs(answering(0))
  let r = await main(['bundle/deploy', 'into'])
  t.is(r.code, 0, 'exit 0')
  t.alike(r.out.length, 1, 'only the structure on standard output')
  t.alike(answerOf(r), { target: 'bundle/deploy', ok: true, message: `Deployed: the package unpacked into ${join(top, 'into')}.`, attachments: [] }, 'what it deployed where')
  t.alike(JSON.parse(r.err[0]), { dir: join(top, 'into'), from: pkg, bare: os.execPath() }, 'its print on standard error')
  t.is(r.err[1], 'said on standard error', 'its printError on standard error')
  deployJs(answering(1))
  r = await main(['bundle/deploy', 'into'])
  t.is(r.code, 1, 'answering 1: exit 1')
  t.is(answerOf(r).ok, false, 'not ok')
  r = await main(['bundle/deploy'])
  t.is(r.code, 2, 'no folder: exit 2')
  t.ok(answerOf(r).refused, 'refused')
  deployJs(null)
  r = await main(['bundle/deploy', 'into'])
  t.is(r.code, 2, 'no deploy.js: exit 2')
  t.ok(answerOf(r).message.includes('no deploy.js'), 'refused, named')
  t.absent(ranRun(r), 'run.js not run')
})

test('bundled: bare <bundle> /deploy <folder>, from the bundle', async (t) => {
  deployJs(answering(0))
  const { entry, file } = await bundled('sources')
  t.ok(entry.entries.includes('deploy'), 'its manifest entry: deploy among its entries')
  const into = join(top, 'from-bundle')
  mkdirSync(into)
  const r = await bare([file, '/deploy', into], into)
  t.is(r.code, 0, 'exit 0')
  t.alike(given(r), { dir: into, from: file, bare: os.execPath() }, 'from: the bundle, a path')
  t.absent(ranRun(r), 'run.js not run')
  deployJs(null)
})

test('imported: run() returns the structure, never throws for an entry, a test that cannot run its units neither, a target neither an entry nor a / form refused, an unknown / form thrown as before; no handler loaded until called; the caller\'s exec, its log and step kept', async (t) => {
  const { run } = await import(pathToFileURL(join(pkg, 'main.js')).href)
  t.absent(globalThis.handlersLoaded, 'imported: no handler loaded')
  const exec = standInExec()
  let a = await run('bundle/echo', { args: ['a'], flags: { k: 'v' }, exec })
  t.is(globalThis.handlersLoaded, 1, 'called: its module loaded')
  t.alike(JSON.parse(a.message), { protocol: 'bundle', action: 'echo', uri: ['.'], args: ['a'], flags: { k: 'v' } }, 'its form')
  t.alike(exec.entries, [{ level: 'info', event: 'echoed', line: 'the form said' }], 'the caller\'s exec: its log and step kept')
  a = await run('bundle/nope')
  t.alike([a.ok, a.refused], [false, true], 'no such entry: returned, refused')
  a = await run('bundle/run')
  t.alike([a.ok, a.refused], [false, true], 'bundle/run imported: refused')
  a = await run('bundle/run', { dryRun: true })
  t.is(a.attachments[0].value[0].action, 'run', 'bundle/run, a dry run: the entry')
  a = await run('bundle/throws', { exec: standInExec() })
  t.alike([a.ok, a.message], [false, 'the handler failed'], 'a throw: not ok, returned')
  const lines = []
  a = await run('bundle/test', { args: ['full'], print: l => lines.push(l) })
  t.alike([a.ok, a.attachments[0].name], [true, 'report'], 'a test: its report attached')
  t.ok(lines.includes('# bundle/test own'), 'its unit lines through print')
  a = await run('bundle/', { dryRun: true })
  t.ok(a.attachments[0].value.some(v => v.target === 'bundle/echo'), 'bundle/, a dry run: the entries')
  t.ok((await run('/', { dryRun: true })).includes('/run'), '/, a dry run: as today')
  for (const [target, what] of [['some', 'an unknown first argument'], ['other/x', 'a protocol the mapping has not'], [null, 'none']]) {
    a = await run(target)
    t.alike([a.target, a.ok, a.refused], [target, false, true], `${what}: refused, returned, never thrown, no fallback`)
  }
  await t.exception(() => run('/nope'), /no such entry: \/nope/, 'a / form it does not have: thrown, as before')
  a = await run('bundle/test', { args: ['full'], print: () => { throw new Error('its print broke') } })
  t.alike([a.target, a.ok, a.message, a.attachments], ['bundle/test', false, 'Failed: bundle/test full, its print broke', []], 'a test whose units cannot be run: not ok, the error\'s text, never thrown')
  const had = os.hasEnv('HAICC_BUILD') ? os.getEnv('HAICC_BUILD') : null
  os.setEnv('HAICC_BUILD', '1')
  a = await run('fix/deep/runtime-only', { exec: standInExec() })
  t.alike([a.ok, a.refused], [false, true], 'HAICC_BUILD set, read at the run: a build-false entry refused')
  os.unsetEnv('HAICC_BUILD')
  a = await run('fix/deep/runtime-only', { exec: standInExec() })
  t.is(a.ok, true, 'HAICC_BUILD not set: run')
  if (had !== null) os.setEnv('HAICC_BUILD', had)
})

test('dry-run: --dry-run passed on to every handler with the flags', async (t) => {
  let r = await main(['bundle/echo', 'a', '--k=v', '--dry-run'])
  t.is(r.code, 0, 'a dry run: exit 0')
  t.alike(JSON.parse(answerOf(r).message), { protocol: 'bundle', action: 'echo', uri: ['.'], args: ['a'], flags: { k: 'v', 'dry-run': true } }, 'its handler called, dry-run among its flags')
  r = await main(['bundle/careful', '--dry-run'])
  t.alike([answerOf(r).message, r.err], ['Would write.', ['info bundle.careful.careful: would write']], 'its handler\'s dry run')
  r = await main(['bundle/careful'])
  t.alike([answerOf(r).message, r.err], ['Wrote.', ['info bundle.careful.careful: wrote']], 'not a dry run: its handler run, no dry-run flag')
  const { run } = await import(pathToFileURL(join(pkg, 'main.js')).href)
  const exec = standInExec()
  const a = await run('bundle/echo', { flags: { k: 'v' }, dryRun: true, exec })
  t.alike(JSON.parse(a.message).flags, { k: 'v', 'dry-run': true }, 'imported, run()\'s dryRun: passed on with the flags')
})

test('a documentation package: the same main.js, its mapping empty, its tests its entries; on the command line anything else nothing', async (t) => {
  const docs = join(top, 'docs-stand-in')
  put(docs, 'package.json', { type: 'module', docs: true })
  symlinkSync(join(pkg, 'modules'), join(docs, 'modules'))
  dispatcherOf(docs)
  put(docs, 'test/full.json', { description: 'its tests', tests: ['own'] })
  put(docs, 'test/own/run.js', unit('t.pass()'))
  const { run } = await import(pathToFileURL(join(docs, 'main.js')).href)
  let a = await run('bundle/', { dryRun: true })
  t.alike(a.attachments[0].value.filter(v => typeof v === 'object').map(v => v.target), ['bundle/deploy', 'bundle/test'], 'bundle/, a dry run: the reserved entries alone, no bundle/run')
  a = await run('bundle/run')
  t.alike([a.ok, a.refused], [false, true], 'any other: refused')
  let r = await bare([join(docs, 'main.js'), 'bundle/test', 'full'])
  t.alike([r.code, answerOf(r).message], [0, 'Passed: bundle/test full, 1 unit.'], 'its tests its entries')
  for (const args of [['/run'], ['some'], ['other/x'], []]) {
    r = await bare([join(docs, 'main.js'), ...args])
    t.alike([r.code, r.out], [0, []], `the command line, ${args.join(' ') || 'no argument'}: nothing`)
  }
  a = await run('other/x')
  t.alike([a.target, a.refused], ['other/x', true], 'imported, neither an entry nor a / form: refused')
})
test('the split layout: the generic tests in test/generic/, its own in test/specific/ named in no set, each by its name; validate and full taking its own, one in situ validate-in-situ', async (t) => {
  // a package beside the stand-in, its modules the stand-in's
  const split = join(top, 'split')
  mkdirSync(split)
  writeFileSync(join(split, 'package.json'), JSON.stringify({ type: 'module', modules: [] }) + '\n')
  symlinkSync(join(pkg, 'modules'), join(split, 'modules'))
  dispatcherOf(split)
  const deeper = ['..', '..', '..', 'modules', 'node_modules', 'brittle', 'index.js'].join('/')
  const pass = `import test from '${deeper}'\ntest('it passes', (t) => { t.pass() })\n`
  put(split, 'test/generic/gen/run.js', pass)
  put(split, 'test/specific/own/run.js', pass)
  put(split, 'test/specific/watch-in-situ/run.js', pass)
  put(split, 'test/validate.json', { description: 'on its own', tests: ['gen'] })
  put(split, 'test/full.json', { description: 'every test', tests: ['gen', 'modules'] })
  put(split, 'test/validate-in-situ.json', { description: 'deployed', tests: ['gen-in-situ'] })
  const units = async name => answerOf(await bare([join(split, 'main.js'), 'bundle/test', name, '--dry-run'])).attachments[0].value
  t.alike(await units('validate'), ['bundle/test own', 'bundle/test gen'], 'validate: its own, found in test/specific/, then its generic tests')
  t.alike(await units('full'), ['bundle/test own', 'bundle/test gen', 'bundle/test modules/fixture/handlers-mod'], 'full: validate\'s, and the modules\'')
  t.alike([await units('gen'), await units('own')], [['bundle/test gen'], ['bundle/test own']], 'each by its name, from both folders')
  const refused = answerOf(await bare([join(split, 'main.js'), 'bundle/test', 'watch-in-situ', '--dry-run']))
  const value = answerOf(await bare([join(split, 'main.js'), 'bundle/', '--dry-run'])).attachments[0].value
  t.ok(refused.refused && value.includes('/test/watch-in-situ'), 'its own in-situ test: not a unit of bundle/test, in validate-in-situ, its / form there')
  t.alike((await bare([join(split, 'main.js'), '/test/validate-in-situ', '--dry-run'])).out.map(l => JSON.parse(l)), [['/test/watch-in-situ']], 'validate-in-situ: its own in-situ test; the generic one without a folder, none')
  const r = await bare([join(split, 'main.js'), 'bundle/test', 'validate'], top, { build: true })
  t.is(r.code, 0, 'run: exit 0, each unit from its folder')
  t.is(answerOf(r).message, 'Passed: bundle/test validate, 2 units.', 'both passed')
})

hook('the scratch folder removed', () => { rmSync(top, { recursive: true, force: true }) })
