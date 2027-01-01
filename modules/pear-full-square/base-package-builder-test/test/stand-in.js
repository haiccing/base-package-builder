// The stand-in package the tests share (not a test file): a folder made
// for a test (mkdtemp), a stand-in root in it (its package.json, this
// module its one workspace, its copy without its own tests; its
// node_modules a link to the one the tests resolve from) and
// haiccing/stand-in, carrying this module, its dispatcher/ and the test
// protocol's and bundle/test's action folders the carrying package's, as
// its base update gives them, assembled by base-package-builder's
// assemble: its main.js, its mapping generated. Its tests written after,
// records each, and its bags' index with them; run as a package runs them,
// a process each (bare main.js <target>), or from its bundle. Removed by
// the test after.
import { mkdirSync, writeFileSync, mkdtempSync, existsSync, symlinkSync, readdirSync, statSync, copyFileSync, realpathSync } from 'bare-fs'
import { join, dirname } from 'bare-path'
import { fileURLToPath } from 'bare-url'
import os from 'bare-os'
import { spawn } from 'bare-subprocess'
import { assemble, bundlePackage, writeInclude } from 'base-package-builder'

export const TEST_MODULE = 'pear-full-square/base-package-builder-test'
export const SCRIPT = `${TEST_MODULE}/script`
export const platform = `${os.platform()}-${os.arch()}`
const here = dirname(fileURLToPath(import.meta.url))
const own = join(here, '..')

export const put = (root, f, v) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), typeof v === 'string' ? v : JSON.stringify(v, null, 2) + '\n') }

// The nearest folder above the tests holding p.
function above (p) {
  let dir = here
  for (;;) {
    if (existsSync(join(dir, p))) return join(dir, p)
    const up = dirname(dir)
    if (up === dir) throw new Error(`no ${p} above the tests`)
    dir = up
  }
}

// A folder copied, files and folders, its skip left out (a path from its top).
function copyDir (from, to, skip = () => false, rel = '') {
  mkdirSync(join(to, rel), { recursive: true })
  for (const n of readdirSync(join(from, rel))) {
    const r = rel ? `${rel}/${n}` : n
    if (skip(r)) continue
    if (statSync(join(from, r)).isDirectory()) copyDir(from, to, skip, r)
    else copyFileSync(join(from, r), join(to, r))
  }
}

// A stand-in exec: its entries kept, a step's line said once its result is there.
export function standInExec () {
  const entries = []
  const log = (level, event, line) => { entries.push({ level, event, line }) }
  const step = async (event, line, fn, level = 'verbose') => { const r = await fn(); log(level, event, typeof line === 'function' ? line(r) : line); return r }
  return { entries, log, step }
}

// The stand-in, assembled. -> { top, pkg }
export async function standIn (name) {
  const top = mkdtempSync(join(os.tmpdir(), name))
  put(top, 'package.json', { workspaces: [TEST_MODULE], assemble: { platforms: [platform] } })
  symlinkSync(realpathSync(dirname(above('node_modules/brittle'))), join(top, 'node_modules'))
  copyDir(own, join(top, TEST_MODULE), r => r === 'test')
  const pkg = join(top, 'haiccing', 'stand-in')
  put(pkg, 'package.json', { name: 'stand-in', type: 'module', modules: [TEST_MODULE] })
  const carrying = dirname(dirname(above('dispatcher/main.js')))
  copyDir(join(carrying, 'dispatcher'), join(pkg, 'dispatcher'))
  for (const a of ['test', 'bundle/test']) copyDir(join(carrying, 'protocols', a), join(pkg, 'protocols', a))
  await assemble(standInExec(), { protocol: 'package', action: 'assemble', uri: ['.'], args: [pkg], flags: { root: top } })
  return { top, pkg }
}

// A record and its script, test/<record path>.json and .test.js: its
// tests, brittle by path from the package's modules/node_modules.
export function scripted (pkg, p, body) {
  const brittle = [...p.split('/').slice(0, -1).map(() => '..'), '..', 'modules', 'node_modules', 'brittle', 'index.js'].join('/')
  put(pkg, `test/${p}.json`, { handler: SCRIPT, input: { file: `test/${p}.test.js` } })
  put(pkg, `test/${p}.test.js`, `import test from '${brittle}'\n${body}\n`)
}
// A composite's members, test/<family>/composite/<name>/members.json.
export const composite = (pkg, family, name, bags) => put(pkg, `test/${family}/composite/${name}/members.json`, { bags })
// The bags' index, test/bags.json, written again from its folders, as its
// assembly writes it: each name its folders, atomic and composite.
export function indexed (pkg) {
  const dirs = d => existsSync(d) ? readdirSync(d).filter(n => statSync(join(d, n)).isDirectory()).sort() : []
  const index = {}
  for (const family of dirs(join(pkg, 'test'))) for (const kind of ['atomic', 'composite']) for (const n of dirs(join(pkg, 'test', family, kind))) (index[n] ??= []).push(`${family}/${kind}/${n}`)
  put(pkg, 'test/bags.json', index)
}

// A process run to its end: its exit code, its lines (standard output,
// standard error); the environment the tests run in, the test run's own
// variables left out, those given added.
const OWN = ['HAICC_BUILD', 'HAICC_REPORT_FOLDER', 'HAICC_REPORT_CONTENT', 'HAICC_CHANGED_PAGES']
export function bare (args, { cwd = os.tmpdir(), env = {} } = {}) {
  const all = { ...Object.fromEntries(os.getEnvKeys().filter(k => !OWN.includes(k)).map(k => [k, os.getEnv(k)])), ...env }
  return new Promise(resolve => {
    const child = spawn(os.execPath(), args, { cwd, env: all, stdio: ['ignore', 'pipe', 'pipe'] })
    let out = ''
    let err = ''
    child.stdout.on('data', d => { out += d })
    child.stderr.on('data', d => { err += d })
    const lines = s => s.split('\n').filter(Boolean)
    child.on('close', code => resolve({ code, out: lines(out), err: lines(err) }))
  })
}
// The stand-in's main.js as the program, its answer the last line.
export const main = (pkg, args, opts) => bare([join(pkg, 'main.js'), ...args], opts)
export const answerOf = r => JSON.parse(r.out.at(-1))

// The stand-in bundled into a sources folder: its include file written
// again first. -> its manifest entry and its bundle's file.
export async function bundled (top, pkg, folder) {
  writeInclude(pkg)
  const out = join(top, folder)
  const entry = await bundlePackage({ folder: pkg, out, root: top, hosts: [platform] })
  return { entry, file: join(out, entry.file) }
}
