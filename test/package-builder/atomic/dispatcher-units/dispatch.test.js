// The package's own test of its dispatcher, the fixed main.js
// (dispatcher/main.js, README.md beside it), on a stand-in package in a
// stand-in root made here: its package.json, its dispatcher/ the package's,
// as a base update gives it, the test protocol's and bundle/test's action
// folders the package's, its modules assembled by the module's assemble
// from that root (its node_modules the package's own, the test module the
// package's copy), main.js copied there, its mapping generated; a run.js
// that says it ran and what it was given; a deploy.js written by each case
// (none: the reserved line). Its handler mapping: a fixture module put
// among its modules (its handlers), its entries added to the generated
// mapping (handlers/mapping/mapping.json), read by main.js at run time,
// nothing assembled again; its tests, a bag of its own, test/stand-in/,
// one record that passes, one that fails, a composite of both. Run from
// its folder (bare main.js, HAICC_BUILD only where a case sets it),
// imported (its main.js), and from its bundle (its include file written
// again, then bundled by the module's bundlePackage into a sources folder
// of its own, the running platform its host). The test run itself, its
// report and render: the test module's own unit tests. Removed after.
import test, { hook } from '../../../../modules/node_modules/brittle/index.js'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync, symlinkSync, copyFileSync } from '../../../../modules/node_modules/bare-fs/index.js'
import { join, dirname } from '../../../../modules/node_modules/bare-path/index.js'
import { fileURLToPath, pathToFileURL } from '../../../../modules/node_modules/bare-url/index.js'
import { spawn } from '../../../../modules/node_modules/bare-subprocess/index.js'
import os from '../../../../modules/node_modules/bare-os/index.js'
import { assemble, bundlePackage, writeInclude, copy } from '../../../../modules/pear-full-square/base-package-builder/index.js'

const own = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..')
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

// A stand-in root: its package.json, its one workspace the test module, the
// package's copy without its own tests (they import the builder's module,
// which the stand-in does not carry), its assemble.platforms the running platform; its
// node_modules a link to the package's own.
const TEST_MODULE = 'pear-full-square/base-package-builder-test'
const top = mkdtempSync(join(os.tmpdir(), 'package-builder-dispatcher-'))
put(top, 'package.json', { workspaces: [TEST_MODULE], assemble: { platforms: [platform] } })
symlinkSync(join(own, 'modules', 'node_modules'), join(top, 'node_modules'))
copy(join(own, 'modules', TEST_MODULE), join(top, TEST_MODULE), { skip: r => r === 'test' })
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
// The answer for an action that does not exist, none named (null) too.
const noSuch = target => ({ target, ok: false, message: target ? `No such action: ${target} (a dry run of bundle/ lists them).` : 'No action named (a dry run of bundle/ lists them).', attachments: [] })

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

put(pkg, 'package.json', { type: 'module', modules: [TEST_MODULE] })
const RUN = "console.log('run.js ran')\nconsole.log(JSON.stringify(Bare.argv.slice(2)))\n"
put(pkg, 'run.js', RUN)
// The test protocol's action folders and bundle/test's, the package's, as
// its base update gives them.
for (const a of ['test', 'bundle/test']) copy(join(own, 'protocols', a), join(pkg, 'protocols', a))
// Its tests, test/stand-in/: two bags, a record each, a script, own's
// passing and broken's failing; a composite of both; brittle by path from
// the package's modules/node_modules.
const SCRIPT = `${TEST_MODULE}/script`
const brittle = ['..', '..', '..', '..', 'modules', 'node_modules', 'brittle', 'index.js'].join('/')
const record = (bag, name, assert) => {
  put(pkg, `test/stand-in/atomic/${bag}/${name}.json`, { handler: SCRIPT, input: { file: `test/stand-in/atomic/${bag}/${name}.test.js` } })
  put(pkg, `test/stand-in/atomic/${bag}/${name}.test.js`, `import test from '${brittle}'\ntest('its ${name}', (t) => { ${assert} })\n`)
}
record('own', 'passes', 't.pass()')
record('broken', 'fails', "t.fail('it fails')")
put(pkg, 'test/stand-in/composite/both/members.json', { bags: ['own', 'broken'] })
copy(join(own, 'dispatcher'), join(pkg, 'dispatcher'))
const assembled = await assemble({ log: () => {}, step: (event, line, fn) => fn() }, { protocol: 'package', action: 'assemble', uri: ['.'], args: [pkg], flags: { root: top } })

// The fixture, after the assembly (which replaces modules/): a module the
// stand-in carries, its handlers (each fn(exec, form)); loading it
// counted, to see when it is loaded.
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
// Its mapping, handlers/mapping/mapping.json, keyed on <protocol>/<action>
// whole: the generated entries, the test protocol's and bundle/test; then
// the fixture's, a handler each, build true, runtime false; one named with
// a hyphen; and one for the runtime only, in a protocol of two segments.
const GENERATED = JSON.parse(readFileSync(join(pkg, 'handlers', 'mapping', 'mapping.json'), 'utf8'))
const entry = (protocol, action, fn, flags = { build: true, runtime: false }) => ({ protocol, action, input: 'none', output: 'message', handler: `fixture/handlers-mod/${fn}`, ...flags })
const keyed = (...entries) => Object.fromEntries(entries.map(e => [`${e.protocol}/${e.action}`, e]))
const MAPPED = keyed(
  ...Object.values(GENERATED),
  ...['echo', 'attaches', 'throws', 'other', 'logs', 'careful'].map(fn => entry('bundle', fn, fn)),
  entry('bundle', 'step-fails', 'stepfails'),
  entry('fix/deep', 'runtime-only', 'echo', { build: false, runtime: true })
)
put(pkg, 'handlers/mapping/mapping.json', MAPPED)
test('the stand-in assembled: its main.js its dispatcher/main.js', (t) => {
  t.ok(assembled.startsWith('Assembled: '), 'assembled')
  t.ok(existsSync(join(pkg, 'modules', 'node_modules', 'bare-os')), 'its modules/node_modules: the dispatcher\'s imports')
  t.is(readFileSync(join(pkg, 'main.js'), 'utf8'), readFileSync(join(own, 'dispatcher', 'main.js'), 'utf8'), 'its main.js, the package\'s dispatcher/main.js')
})

test('read at run time: the mapping from handlers/mapping/mapping.json, the old place not; an entry added after the assembly, found', async (t) => {
  put(pkg, 'handlers/mapping.json', { 'bundle/old': entry('bundle', 'old', 'echo') })
  const targets = async () => answerOf(await main(['bundle/', '--dry-run'])).attachments[0].value
  let value = await targets()
  t.ok(value.some(v => v.target === 'fix/deep/runtime-only'), 'an entry of handlers/mapping/mapping.json')
  t.absent(value.some(v => v.target === 'bundle/old'), 'handlers/mapping.json, the old place: not read')
  rmSync(join(pkg, 'handlers', 'mapping.json'))
  put(pkg, 'handlers/mapping/mapping.json', { ...MAPPED, 'bundle/later': entry('bundle', 'later', 'echo') })
  value = await targets()
  t.ok(value.some(v => v.target === 'bundle/later'), 'an entry added: found, nothing assembled again')
  t.is((await main(['bundle/later'])).code, 0, 'the entry added: run')
  put(pkg, 'handlers/mapping/mapping.json', MAPPED)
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
  for (const g of ['test/run', 'test/run-bag', 'bundle/test']) t.alike(listed[g], [true, false], `generated from its record: ${g}, build, not runtime`)
  for (const g of ['bundle/run', 'bundle/deploy']) t.alike(listed[g], [true, false], `reserved: ${g}, build, not runtime`)
  const forms = value.filter(v => typeof v === 'string')
  t.alike(forms, ['/run', '/deploy'].filter(f => forms.includes(f)), 'then the / forms: the entry points')
  t.ok(forms.includes('/run'), 'its run.js: /run')
  t.is(value.findIndex(v => typeof v === 'string'), Object.keys(listed).length, 'the entries first')
  r = await main(['bundle/'])
  t.is(r.code, 2, 'bundle/ not a dry run: exit 2')
  t.ok(answerOf(r).refused, 'refused')
})

test('bundle/test and the /test/<name> forms: mapped onto test/run-bag, a bag\'s report their answer', async (t) => {
  let r = await main(['bundle/test', 'own'], { build: true })
  t.is(r.code, 0, 'bundle/test own: exit 0')
  let a = answerOf(r)
  t.alike([a.target, a.ok, a.message], ['bundle/test', true, 'Passed: test/run-bag own, 1 unit.'], 'test/run-bag\'s answer, its target the one asked')
  t.alike(a.attachments[0].value.units.map(u => [u.unit, u.ok]), [['stand-in/atomic/own/passes', true]], 'its report attached, each unit its record\'s path')
  r = await main(['test/run-bag', 'both'], { build: true })
  a = answerOf(r)
  t.alike([r.code, a.ok, a.message.split('\n')[0]], [1, false, 'Failed: test/run-bag both, 1 of 2 units.'], 'test/run-bag both: not ok, exit 1, the outcome first')
  t.ok(a.message.includes('stand-in/atomic/broken/fails: its fails'), 'what failed, a line')
  r = await main(['/test/both'])
  a = answerOf(r)
  t.alike([r.code, a.target, a.ok, a.attachments[0].value.units.length], [1, '/test/both', false, 2], '/test/<name>: the same run, its target the / form')
  r = await main(['/test/own'])
  t.alike([r.code, answerOf(r).message], [0, 'Passed: test/run-bag own, 1 unit.'], '/test/own: passed')
  r = await main(['/test/stand-in/atomic/own/passes'])
  t.is(r.code, 0, '/test/<record path>: a unit\'s own process, its tests run there')
  t.ok(r.out.some(l => l.startsWith('ok 1 - its passes')), 'brittle\'s report, its test')
  r = await main(['bundle/test', 'own', '--dry-run'])
  t.alike(answerOf(r).attachments[0].value, ['stand-in/atomic/own/passes'], 'a dry run: its units, nothing run')
  r = await main(['bundle/test', 'nope'])
  t.alike([r.code, answerOf(r).ok, answerOf(r).refused, answerOf(r).message.startsWith('No such bag: nope (test/run-bag takes ')], [1, false, undefined, true], 'no such bag: said by test/run-bag, not ok')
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
  r = await main(['/run', 'x'], { build: true })
  t.alike([r.code, runGot(r)], [0, ['x']], 'a / form, HAICC_BUILD set: run, unchecked')
})

test('no such action: answered so, not ok, not refused, exit 1, its protocol the mapping\'s; one line, nothing on standard error', async (t) => {
  const { file } = await bundled('with-run')
  for (const target of ['bundle/nope', 'fix/deep/nope', 'bundle/test/own']) {
    for (const [from, where] of [[join(pkg, 'main.js'), 'its folder'], [file, 'its bundle']]) {
      const r = await bare([from, target])
      t.alike([r.code, r.out.map(l => JSON.parse(l)), r.err], [1, [noSuch(target)], []], `${target}, from ${where}: said, exit 1, one line, no refused, nothing on standard error`)
    }
  }
})

test('the fallback, as before the handler mapping: anything else, none among it, /run, every argument run.js\'s; an entry\'s form with no entry no such action; bundle/run and /run given no target', async (t) => {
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
  const { file } = await bundled('fallback')
  for (const args of [['other/x'], ['/nope'], ['some'], []]) t.alike(runGot(await bare([file, ...args])), args, `from its bundle, ${args[0] ?? 'no argument'}: run.js ran`)
  let r = await main(['bundle/nope'])
  t.alike([r.code, answerOf(r)], [1, noSuch('bundle/nope')], 'an entry\'s form, no entry: no such action, exit 1')
  t.absent(ranRun(r), 'run.js not run')
  r = await main(['bundle/run', 'a', '--dry-run', '--log=debug'], { build: true })
  t.alike(runGot(r), ['a', '--dry-run', '--log=debug'], 'bundle/run: no target, every other argument as given')
  r = await main(['/run', 'a'])
  t.alike(runGot(r), ['a'], '/run: no target')
})

test('no run.js: a name it has not, a bare word, an unknown / form, /run and bundle/run no such action, no name no action named; exit 1, from its folder and from its bundle', async (t) => {
  rmSync(join(pkg, 'run.js'))
  const { file } = await bundled('no-run')
  for (const [from, where] of [[join(pkg, 'main.js'), 'its folder'], [file, 'its bundle']]) {
    for (const target of ['bundle/nope', 'other/x', 'some', '/nope', '/run', 'bundle/run', null]) {
      const r = await bare([from, ...(target ? [target] : [])])
      t.alike([r.code, r.out.map(l => JSON.parse(l)), r.err], [1, [noSuch(target)], []], `${target ?? 'no name'}, from ${where}: said, exit 1, one line`)
    }
  }
  put(pkg, 'run.js', RUN)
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

// The stand-in bundled into a sources folder: its include file written
// again first (what was added after its assembly imported too). -> its
// manifest entry and its bundle's file.
async function bundled (folder) {
  writeInclude(pkg)
  const out = join(top, folder)
  const entry = await bundlePackage({ folder: pkg, out, root: top, hosts: [platform] })
  return { entry, file: join(out, entry.file) }
}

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

test('imported: run() returns the structure, never throws for an entry, a test that cannot run its units neither, a target neither an entry nor a / form no such action, an unknown / form thrown as before; no handler loaded until called; the caller\'s exec, its log and step kept', async (t) => {
  const { run } = await import(pathToFileURL(join(pkg, 'main.js')).href)
  t.absent(globalThis.handlersLoaded, 'imported: no handler loaded')
  const exec = standInExec()
  let a = await run('bundle/echo', { args: ['a'], flags: { k: 'v' }, exec })
  t.is(globalThis.handlersLoaded, 1, 'called: its module loaded')
  t.alike(JSON.parse(a.message), { protocol: 'bundle', action: 'echo', uri: ['.'], args: ['a'], flags: { k: 'v' } }, 'its form')
  t.alike(exec.entries, [{ level: 'info', event: 'echoed', line: 'the form said' }], 'the caller\'s exec: its log and step kept')
  a = await run('bundle/nope')
  t.alike(a, noSuch('bundle/nope'), 'no such action: returned, not refused')
  a = await run('bundle/run')
  t.alike([a.ok, a.refused], [false, true], 'bundle/run imported: refused')
  a = await run('bundle/run', { dryRun: true })
  t.is(a.attachments[0].value[0].action, 'run', 'bundle/run, a dry run: the entry')
  a = await run('bundle/throws', { exec: standInExec() })
  t.alike([a.ok, a.message], [false, 'the handler failed'], 'a throw: not ok, returned')
  a = await run('bundle/test', { args: ['own'], exec: standInExec() })
  t.alike([a.ok, a.attachments[0].name], [true, 'report'], 'a test: its report attached')
  a = await run('/test/own', { exec: standInExec() })
  t.alike([a.target, a.ok], ['/test/own', true], '/test/<name>: test/run-bag\'s answer, its target the / form')
  a = await run('bundle/', { dryRun: true })
  t.ok(a.attachments[0].value.some(v => v.target === 'bundle/echo'), 'bundle/, a dry run: the entries')
  t.ok((await run('/', { dryRun: true })).includes('/run'), '/, a dry run: as today')
  for (const [target, what] of [['some', 'an unknown first argument'], ['other/x', 'a protocol the mapping has not'], [null, 'none']]) {
    a = await run(target)
    t.alike(a, noSuch(target), `${what}: no such action, returned, never thrown, no fallback`)
  }
  await t.exception(() => run('/nope'), /no such entry: \/nope/, 'a / form it does not have: thrown, as before')
  const bags = readFileSync(join(pkg, 'test', 'bags.json'), 'utf8')
  put(pkg, 'test/bags.json', { ...JSON.parse(bags), lost: ['stand-in/composite/lost'] })
  a = await run('bundle/test', { args: ['lost'], exec: standInExec() })
  t.alike([a.target, a.ok, a.attachments], ['bundle/test', false, []], 'a test whose units cannot be found (a composite without its members.json): not ok, never thrown')
  t.ok(a.message.includes('members.json'), 'the error\'s text')
  put(pkg, 'test/bags.json', bags)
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

test('a documentation package: the same main.js, its mapping its bases\' entries, the test protocol\'s among them; on the command line anything else no such action', async (t) => {
  const docs = join(top, 'docs-stand-in')
  put(docs, 'package.json', { type: 'module', docs: true })
  // its modules: the stand-in's third-party code, its own copy of the test module
  mkdirSync(join(docs, 'modules'), { recursive: true })
  symlinkSync(join(pkg, 'modules', 'node_modules'), join(docs, 'modules', 'node_modules'))
  copy(join(pkg, 'modules', TEST_MODULE), join(docs, 'modules', TEST_MODULE))
  dispatcherOf(docs)
  // its mapping its bases' entries: generated from the test protocol's records
  put(docs, 'handlers/mapping/mapping.json', GENERATED)
  put(docs, 'test/docs/atomic/own/own.json', { handler: SCRIPT, input: { file: 'test/docs/atomic/own/own.test.js' } })
  put(docs, 'test/docs/atomic/own/own.test.js', `import test from '${brittle}'\ntest('its own', (t) => { t.pass() })\n`)
  put(docs, 'test/bags.json', { own: ['docs/atomic/own'] })
  const { run } = await import(pathToFileURL(join(docs, 'main.js')).href)
  let a = await run('bundle/', { dryRun: true })
  t.alike(a.attachments[0].value.filter(v => typeof v === 'object').map(v => v.target).sort(), ['bundle/deploy', ...Object.keys(GENERATED)].sort(), 'bundle/, a dry run: its bases\' entries and the reserved bundle/deploy, no bundle/run')
  a = await run('bundle/run')
  t.alike(a, noSuch('bundle/run'), 'any other: no such action')
  let r = await bare([join(docs, 'main.js'), 'bundle/test', 'own'])
  t.alike([r.code, answerOf(r).message], [0, 'Passed: test/run-bag own, 1 unit.'], 'its tests by the test protocol')
  for (const target of ['bundle/nope', '/run', '/nope', 'some', 'other/x', null]) {
    r = await bare([join(docs, 'main.js'), ...(target ? [target] : [])])
    t.alike([r.code, r.out.map(l => JSON.parse(l)), r.err], [1, [noSuch(target)], []], `the command line, ${target ?? 'no name'}: said, exit 1, one line`)
  }
  for (const target of ['bundle/nope', 'other/x', 'some', null]) t.alike(await run(target), noSuch(target), `imported, ${target ?? 'no name'}: the same, returned`)
  await t.exception(() => run('/nope'), /no such entry: \/nope/, 'imported, an unknown / form: thrown, as before')
  await t.exception(() => run(), /no such entry: \/run/, 'imported, no target: /run, none here, thrown, as before')
})

hook('the scratch folder removed', () => { rmSync(top, { recursive: true, force: true }) })
