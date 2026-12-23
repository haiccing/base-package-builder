// The ignored-files test (validate/ignored.test.js) on packages written
// here, in a git tree of their own, the package a folder within it, as a
// layer's workspace holds it: run in a process of its own, told its folder
// (HAICC_REPORT_FOLDER), as the pre-release tells it; and as a bundle's
// floating instance runs it, not told: its copy in a folder outside a git
// tree, the modules' dependencies linked. Removed after.
import test from 'brittle'
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, symlinkSync, rmSync } from 'bare-fs'
import { join, dirname } from 'bare-path'
import { fileURLToPath } from 'bare-url'
import { spawnSync } from 'bare-subprocess'
import os from 'bare-os'

const here = dirname(fileURLToPath(import.meta.url))
const module = join(here, '..', '..')
const VALIDATE = join(module, 'validate', 'ignored.test.js')
function write (dir, files) { for (const [p, t] of Object.entries(files)) { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), t) } }
const git = (dir, ...args) => spawnSync('git', ['-C', dir, '-c', 'user.name=test', '-c', 'user.email=test@example.invalid', '-c', 'init.defaultBranch=main', ...args], { stdio: ['ignore', 'pipe', 'pipe'] })
// A git tree with files, the package at ws/p within it, its own committed.
function tree (files) {
  const root = mkdtempSync(join(os.tmpdir(), 'ignored-'))
  git(root, 'init', '-q')
  write(root, files)
  git(root, 'add', '-A')
  git(root, 'commit', '-q', '-m', 'files')
  return { root, pkg: join(root, 'ws', 'p') }
}
// The test run in its own process, its folder told or not (never this
// run's): { status, out }.
function run (file, folder) {
  const env = Object.fromEntries(os.getEnvKeys().filter(k => k !== 'HAICC_REPORT_FOLDER').map(k => [k, os.getEnv(k)]))
  if (folder) env.HAICC_REPORT_FOLDER = folder
  const r = spawnSync(os.execPath(), [file], { stdio: ['ignore', 'pipe', 'pipe'], env })
  return { status: r.status, out: r.stdout.toString() + r.stderr.toString() }
}
const SKIP = /^ok 1 - .* # SKIP/m
const said = out => out.split('\n').filter(l => /^\s*# ignored: /.test(l)).map(l => l.trim().slice('# ignored: '.length)).sort()
const PKG = { 'ws/p/README.md': '# p\n', 'ws/p/main.js': '\n' }

test('nothing ignored: none', (t) => {
  const { root, pkg } = tree({ ...PKG, '.gitignore': '*.log\n', 'other.log': 'x\n' })
  try {
    write(pkg, { 'new.js': '\n' })
    const r = run(VALIDATE, pkg)
    t.is(r.status, 0, 'passed: a file not yet added not ignored, one outside the package not its')
    t.ok(!SKIP.test(r.out) && /# asserts = 2\/2 pass/.test(r.out), 'run, not skipped')
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test('an ignored file: said, by its path', (t) => {
  const { root, pkg } = tree({ ...PKG, '.gitignore': '*.log\nbuild/\n' })
  try {
    write(pkg, { 'debug.log': 'x\n', 'build/out.js': '\n', 'build/more.js': '\n' })
    const r = run(VALIDATE, pkg)
    t.is(r.status, 1, 'failed')
    t.alike(said(r.out), ['build/more.js', 'build/out.js', 'debug.log'], 'each by its path in the package')
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test('modules/node_modules/ ignored: allowed', (t) => {
  const { root, pkg } = tree({ ...PKG, '.gitignore': 'ws/*/modules/node_modules/\n*.tmp\n' })
  try {
    write(pkg, { 'modules/node_modules/x/index.js': '\n', 'modules/node_modules/x/package.json': '{}\n' })
    t.is(run(VALIDATE, pkg).status, 0, 'its modules\' dependencies, ignored by design: passed')
    write(pkg, { 'modules/org/m/cache.tmp': 'x\n' })
    const r = run(VALIDATE, pkg)
    t.alike([r.status, said(r.out)], [1, ['modules/org/m/cache.tmp']], 'another file under modules/ ignored: said')
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test('outside a git tree, from a bundle not told, or with no package folder: skipped', (t) => {
  const outside = mkdtempSync(join(os.tmpdir(), 'ignored-'))
  try {
    write(outside, { 'p/README.md': '# p\n', 'p/debug.log': 'x\n' })
    const r = run(VALIDATE, join(outside, 'p'))
    t.ok(r.status === 0 && SKIP.test(r.out), 'its folder outside a git tree: skipped')
    const gone = run(VALIDATE, join(outside, 'gone'))
    t.ok(gone.status === 0 && SKIP.test(gone.out), 'no package folder: skipped')
    // a floating instance: the package expanded outside a git tree, its
    // copy of the test there, not told its folder
    const copy = join(outside, 'instance', 'modules', 'pear-full-square', 'pkgm-base-check', 'validate', 'ignored.test.js')
    mkdirSync(dirname(copy), { recursive: true })
    copyFileSync(VALIDATE, copy)
    symlinkSync(join(module, '..', '..', 'node_modules'), join(outside, 'instance', 'modules', 'node_modules'))
    const instance = run(copy, null)
    t.ok(instance.status === 0 && SKIP.test(instance.out), 'from a bundle not told: skipped')
  } finally { rmSync(outside, { recursive: true, force: true }) }
})
