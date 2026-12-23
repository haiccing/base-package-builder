// The package's own test of its handler mapping: bundle/compare,
// package/diff and bundle/validate run through the package's own main.js
// (README.md beside it), imported inside each test's body (this unit is
// itself run by that main.js, still evaluating), on fixture bundles written
// with the module's bundlePackage: a stand-in package in a stand-in root
// made here, assembled from it by the module's assemble (its module,
// fixture-mod), bundled as its release, a file of its own changed, bundled
// again as its build.
import test, { hook } from '../../../../../modules/node_modules/brittle/index.js'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, symlinkSync } from '../../../../../modules/node_modules/bare-fs/index.js'
import os from '../../../../../modules/node_modules/bare-os/index.js'
import { join, dirname } from '../../../../../modules/node_modules/bare-path/index.js'
import { fileURLToPath } from '../../../../../modules/node_modules/bare-url/index.js'
import { assemble, bundlePackage, copy } from '../../../../../modules/pear-full-square/base-package-builder/index.js'

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..', '..')
const platform = `${os.platform()}-${os.arch()}`

// A stand-in root: its package.json, its one workspace, fixture-mod, its
// assemble.platforms the running platform; its node_modules a link to the
// package's own; haiccing/fixture, carrying fixture-mod, its dispatcher/
// the package's, as its base update gives it; a sources folder each, its
// release and its build.
const root = mkdtempSync(join(os.tmpdir(), 'package-builder-handlers-'))
const put = (f, v) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), typeof v === 'string' ? v : JSON.stringify(v, null, 2) + '\n') }
put('package.json', { workspaces: ['pear-full-square/fixture-mod'], assemble: { platforms: [platform] } })
symlinkSync(join(pkg, 'modules', 'node_modules'), join(root, 'node_modules'))
put('pear-full-square/fixture-mod/package.json', { name: 'fixture-mod', type: 'module', main: 'index.js' })
put('pear-full-square/fixture-mod/index.js', 'export const fixture = 1\n')
put('pear-full-square/fixture-mod/README.md', '# fixture-mod\n\nA module for the test.\n')
const folder = join(root, 'haiccing', 'fixture')
put('haiccing/fixture/package.json', { name: 'fixture', type: 'module', modules: ['pear-full-square/fixture-mod'] })
put('haiccing/fixture/notes.md', 'as released\n')
copy(join(pkg, 'dispatcher'), join(folder, 'dispatcher'))
const assembled = await assemble({ log: () => {}, step: (event, line, fn) => fn() }, { protocol: 'package', action: 'assemble', uri: ['.'], args: [folder], flags: { root } })
const release = join(root, 'release')
const build = join(root, 'build')
const released = await bundlePackage({ folder, out: release, root, hosts: [platform] })
put('haiccing/fixture/notes.md', 'as built\n')
const built = await bundlePackage({ folder, out: build, root, hosts: [platform] })

// A stand-in exec, the caller's: its entries kept, a step's line said
// once its result is there.
function standInExec () {
  const entries = []
  const log = (level, event, line) => { entries.push({ level, event, line }) }
  const step = async (event, line, fn, level = 'verbose') => { const r = await fn(); log(level, event, typeof line === 'function' ? line(r) : line); return r }
  return { entries, log, step }
}
// A record run through the package's own main.js, imported here.
async function request (target, form) {
  const { run } = await import('../../../../../main.js')
  const exec = standInExec()
  return { answer: await run(target, { ...form, exec }), entries: exec.entries }
}

test('the fixture: assembled, bundled as its release and as its build', (t) => {
  t.ok(assembled.startsWith('Assembled: '), 'assembled')
  t.not(released.content, built.content, 'a file of its own changed between the two')
})

test('bundle/compare through the package\'s main.js: the same, and what differs', async (t) => {
  const a = join(release, released.file)
  const b = join(build, built.file)
  let r = await request('bundle/compare', { args: [a, a] })
  t.alike([r.answer.target, r.answer.ok, r.answer.attachments], ['bundle/compare', true, []], 'the one output structure, ok')
  t.ok(r.answer.message.startsWith('Same: '), 'the same: said')
  r = await request('bundle/compare', { args: [a, b] })
  t.ok(r.answer.message.startsWith('Differs: '), 'differs: the outcome first')
  t.ok(r.answer.message.split('\n').includes('Changed: /notes.md'), 'the file changed, named')
  t.ok(r.entries.some(e => e.level === 'info' && e.event === 'differs'), 'its first line logged at info, through the caller\'s exec')
  r = await request('bundle/compare', { args: [a] })
  t.alike([r.answer.ok, r.answer.message], [false, 'usage: compare <bundle> <bundle>'], 'a bundle missing: thrown, not ok, its message')
})

test('package/diff through the package\'s main.js: the package against its release bundle, and not released', async (t) => {
  let r = await request('package/diff', { args: [folder], flags: { release } })
  t.is(r.answer.ok, true, 'ok')
  t.ok(r.answer.message.startsWith('Differs: haiccing/fixture against its release'), 'differs, said')
  t.alike(r.answer.message.split('\n').slice(1), ['Changed: /notes.md'], 'the file changed, named, alone')
  r = await request('package/diff', { args: [folder], flags: { release: join(root, 'none') } })
  t.ok(r.answer.message.startsWith('Not released: haiccing/fixture'), 'not released, said')
})

test('bundle/validate through the package\'s main.js: valid against its root; a difference thrown, not ok, named', async (t) => {
  const b = join(build, built.file)
  let r = await request('bundle/validate', { args: [b], flags: { root } })
  t.is(r.answer.ok, true, 'ok')
  t.ok(r.answer.message.startsWith(`Valid: ${b}`), 'valid, said')
  t.ok(r.answer.message.includes('Modules: 1,'), 'its module, counted')
  put('pear-full-square/fixture-mod/index.js', 'export const fixture = 2\n')
  r = await request('bundle/validate', { args: [b], flags: { root } })
  t.is(r.answer.ok, false, 'a difference: not ok')
  t.ok(r.answer.message.startsWith('Not valid: '), 'the outcome first')
  t.ok(r.answer.message.includes('/modules/pear-full-square/fixture-mod/index.js: changed.'), 'the difference, named')
})

hook('the stand-in root removed', () => { rmSync(root, { recursive: true, force: true }) })
