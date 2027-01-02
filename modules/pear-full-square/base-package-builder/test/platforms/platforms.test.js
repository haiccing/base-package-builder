// The platforms read from the root a package is built from (its
// package.json's assemble.platforms, given by the task layer), and the
// package's organisation its folder's. A stand-in list of platforms here,
// the running one among them. Assembled (package/assemble) from a
// stand-in root of its own here (a module, third-party code with prebuilds
// and Bare's runtimes for platforms named here and the list's), the root's
// platforms; bundled (package/bundle) from a stand-in root
// (stand-in.js), a package reaching a native addon, its hosts the root's or
// given: each native addon of its assembled copy given a stand-in prebuild
// for every platform of the list it has none for, so it bundles the same
// where only the running platform's are there (the module's tests run from
// a package's bundle, its instance holding only those). Removed after.
import test, { hook } from 'brittle'
import { readFileSync, existsSync, statSync, rmSync } from 'bare-fs'
import { join } from 'bare-path'
import { assemble, bundle, bundlePackage } from '../../index.js'
import { walk } from '../../lib/walk.js'
import { standIn, put, platform, standInExec, resultOf, withDispatcher } from '../stand-in.js'

const readJson = f => JSON.parse(readFileSync(f, 'utf8'))
// The stand-in list of platforms: the running one and another.
const listed = [platform, 'os-c']

// The assembly's root: its node_modules its own.
const { root } = standIn('platforms-')
rmSync(join(root, 'node_modules'))
const named = ['os-a', 'os-b']
const runtimes = [...named, ...listed].map(p => `bare-runtime-${p}`)
put(root, 'an-org/m/package.json', { name: 'm', type: 'module', dependencies: Object.fromEntries(['native-x', ...runtimes].map(d => [d, '1'])) })
put(root, 'an-org/m/index.js', 'export default 1\n')
put(root, 'node_modules/native-x/package.json', { name: 'native-x', version: '1.0.0' })
for (const p of [...named, ...listed]) put(root, `node_modules/native-x/prebuilds/${p}/x.bare`, 'an addon\n')
for (const r of runtimes) {
  put(root, `node_modules/${r}/package.json`, { name: r, version: '1.0.0' })
  put(root, `node_modules/${r}/bin/bare`, 'a runtime\n')
}
const assembled = async (name, platforms) => {
  put(root, 'package.json', { workspaces: ['an-org/m'], assemble: { platforms } })
  const pkg = join(root, 'an-org', name)
  put(pkg, 'package.json', { type: 'module', modules: ['an-org/m'], assemble: { platforms: ['os-b'] } })
  withDispatcher(pkg)
  await assemble(standInExec(), { args: [pkg], flags: { root } })
  return join(pkg, 'modules')
}
const given = await assembled('given', ['os-a'])
const exec = f => (statSync(f).mode & 0o111) !== 0

test('assembled for the root\'s platforms: the prebuilds kept, the runtimes made executable, third-party.json and the README naming them; the package\'s own not read', (t) => {
  const nm = join(given, 'node_modules')
  t.ok(existsSync(join(nm, 'native-x', 'prebuilds', 'os-a', 'x.bare')), 'os-a\'s prebuild kept')
  for (const p of ['os-b', ...listed]) t.absent(existsSync(join(nm, 'native-x', 'prebuilds', p)), `${p}'s prebuild left out`)
  t.ok(exec(join(nm, 'bare-runtime-os-a', 'bin', 'bare')), 'os-a\'s runtime executable')
  for (const p of ['os-b', ...listed]) t.absent(exec(join(nm, `bare-runtime-${p}`, 'bin', 'bare')), `${p}'s runtime as it was`)
  t.alike(readJson(join(given, 'third-party.json')).platforms, ['os-a'], 'third-party.json: the root\'s')
  t.ok(readFileSync(join(given, 'README.md'), 'utf8').includes('modules for os-a, each'), 'its README: the root\'s')
})

// The bundle's root: the tests' node_modules (stand-in.js), the package
// reaching bare-os, a native addon; each addon's prebuilds, the running
// platform's and a stand-in for each other one listed, after the assembly.
const { root: top } = standIn('platforms-bundle-')
const pkg = join(top, 'an-org', 'stand-in')
put(pkg, 'package.json', { type: 'module', modules: [] })
withDispatcher(pkg)
put(pkg, 'run.js', "import os from './modules/node_modules/bare-os/index.js'\nconsole.log(os.platform())\n")
await assemble(standInExec(), { args: [pkg], flags: { root: top } })
const nm = join(pkg, 'modules', 'node_modules')
for (const { path } of walk(nm)) {
  const at = /^(.+)\/prebuilds\/([^/]+)\/([^/]+\.bare)$/.exec(path)
  if (!at || at[2] !== platform) continue
  for (const p of listed) if (!existsSync(join(nm, at[1], 'prebuilds', p, at[3]))) put(nm, `${at[1]}/prebuilds/${p}/${at[3]}`, `a stand-in prebuild: ${p}, ${at[3]}\n`)
}
const bundled = async (platforms, hosts) => {
  put(top, 'package.json', { workspaces: [], assemble: { platforms } })
  return bundlePackage({ folder: pkg, out: join(top, 'sources'), root: top, ...(hosts ? { hosts } : {}) })
}
// The handler's own, its manifest entry its step bundle's result.
const handled = async flags => {
  const exec = standInExec()
  await bundle(exec, { args: [pkg], flags: { root: top, out: join(top, 'handled'), ...flags } })
  return resultOf(exec.entries, 'bundle')
}

test('bundled for the root\'s platforms, the hosts given over them', async (t) => {
  const one = (await bundled([platform])).addons.length
  const all = (await bundled(listed)).addons.length
  t.ok(one > 0, 'the root\'s one platform: its addons')
  t.ok(all > one, 'the root\'s every platform: more')
  t.is((await bundled(listed, [platform])).addons.length, one, 'the hosts given: theirs, not the root\'s')
  put(top, 'package.json', { workspaces: [], assemble: { platforms: [platform] } })
  t.is((await handled()).addons.length, one, 'the handler: the root\'s')
})

test('the package\'s organisation its folder\'s, none given; given, the one given', async (t) => {
  const entry = await bundled([platform])
  t.is(entry.file, 'an-org/stand-in.bundle', 'its file: under its folder\'s organisation')
  t.ok(readJson(join(top, 'sources', 'an-org', 'manifest.json')).packages['an-org/stand-in'], 'its manifest entry: <org>/<package>')
  t.is((await handled()).file, 'an-org/stand-in.bundle', 'the handler: its folder\'s')
  t.is((await handled({ org: 'another' })).file, 'another/stand-in.bundle', 'the handler, --org given: that one')
})

hook('removed', () => {
  rmSync(root, { recursive: true, force: true })
  rmSync(top, { recursive: true, force: true })
})
