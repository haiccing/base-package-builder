// The folders and their owners (lib/generic.js): a package's named folders
// and their owners down a base chain, and the base folders a package
// pushes and takes, on stand-ins in a stand-in root (stand-in.js): a
// builder package, a base on it, a package on that base; a file's exec bit
// compared and written; a folder left empty removed. Removed after.
import test, { hook } from 'brittle'
import { rmSync, existsSync, mkdirSync, chmodSync, statSync } from 'bare-fs'
import { join } from 'bare-path'
import { chainOf, holdsBase, ownerOf, ownersOf, filesOf, inBase, changes, hidden, writeChanges } from '../../index.js'
import { standIn, put } from '../stand-in.js'

const { root } = standIn('generic-')

// The three package.json's, the builder declaring its top folders, the
// base hiding the builder's protocols/, the package its own subfolders.
const BUILDER = { name: 'base-package-builder', owns: ['handlers/', 'protocols/', 'test/', 'test-reports/'] }
const BASE = { name: 'base-middle', base: 'haiccing/base-package-builder', owns: ['protocols/'] }
const PKG = { name: 'base-own', base: 'haiccing/base-middle', owns: ['handlers/mapping/', 'protocols/cpi/', 'test/package-builder/atomic/pre-release/', 'test-reports/full/'] }
const PJS = { 'haiccing/base-package-builder': BUILDER, 'haiccing/base-middle': BASE }
const read = name => PJS[name] ?? null

// A package's folder: its package.json and its files ({ path: text }).
function pkg (name, pj, files) {
  const dir = join(root, name)
  put(dir, 'package.json', pj)
  for (const [p, v] of Object.entries(files)) put(dir, p, v)
  return dir
}
const B = s => Buffer.from(s)

test('owners: each named folder\'s owner down a base chain, a folder declared lower hiding the one above; one with none refused', (t) => {
  const chain = chainOf(PKG, read)
  t.alike(chain, [
    { name: 'base-own', owns: ['handlers/mapping', 'protocols/cpi', 'test/package-builder/atomic/pre-release', 'test-reports/full'] },
    { name: 'base-middle', owns: ['protocols'] },
    { name: 'base-package-builder', owns: ['handlers', 'protocols', 'test', 'test-reports'] }
  ], 'the chain from the package down, each its owns without its trailing /')
  const dir = pkg('owning', PKG, {
    'README.md': '# owning\n',
    'handlers/README.md': '# handlers/\n',
    'handlers/mapping/mapping.json': '{}',
    'protocols/bundle/README.md': '# bundle\n',
    'protocols/cpi/task/README.md': '# cpi/task\n',
    'test/package-builder/atomic/documentation/info/run.js': '',
    'test/package-builder/atomic/pre-release/own/run.js': '',
    'test-reports/full/full.json': '{}',
    'modules/pear-full-square/m/index.js': '',
    'modules/node_modules/x/index.js': '',
    'node_modules/y/index.js': '',
    'stray/deeper/file.md': ''
  })
  const { owners, refused } = ownersOf(dir, chain)
  t.alike(owners, {
    handlers: 'base-package-builder',
    'handlers/mapping': 'base-own',
    protocols: 'base-middle',
    'protocols/bundle': 'base-middle',
    'protocols/cpi': 'base-own',
    'protocols/cpi/task': 'base-own',
    test: 'base-package-builder',
    'test/package-builder': 'base-package-builder',
    'test/package-builder/atomic': 'base-package-builder',
    'test/package-builder/atomic/documentation': 'base-package-builder',
    'test/package-builder/atomic/documentation/info': 'base-package-builder',
    'test/package-builder/atomic/pre-release': 'base-own',
    'test/package-builder/atomic/pre-release/own': 'base-own',
    'test-reports': 'base-package-builder',
    'test-reports/full': 'base-own'
  }, 'each named folder its owner: downward, a folder declared lower hiding the one above (the base\'s protocols/ the builder\'s)')
  t.alike(refused, ['stray', 'stray/deeper'], 'a folder with none: refused; modules/ and node_modules apart')
  t.is(ownerOf('', chain), 'base-own', 'the root: the package\'s own')
  t.is(ownerOf('modules/pear-full-square/m', chain), null, 'modules/: apart, no owner')
})

test('base folders: a base\'s folders less those the package declares owned, the owned subfolders kept, `modules/` apart', (t) => {
  t.ok(inBase('handlers/README.md', PKG.owns) && inBase('test/package-builder/atomic/documentation/info/run.js', PKG.owns) && inBase('protocols/bundle/README.md', PKG.owns), 'a file in a base folder')
  t.absent(inBase('README.md', PKG.owns) || inBase('handlers/mapping/mapping.json', PKG.owns) || inBase('test/package-builder/atomic/pre-release/own/run.js', PKG.owns) || inBase('modules/pear-full-square/m/index.js', PKG.owns), 'a root file, a file in a folder the package owns, a module\'s: not')
  const ours = {
    'README.md': B('# ours\n'),
    'handlers/README.md': B('# handlers, changed\n'),
    'handlers/mapping/mapping.json': B('{"ours":1}'),
    'test/README.md': B('# test/\n'),
    'test/package-builder/atomic/documentation/info/run.js': B('// info\n'),
    'test/package-builder/atomic/documentation/new/run.js': B('// new\n'),
    'test/package-builder/atomic/pre-release/own/run.js': B('// own\n'),
    'modules/pear-full-square/m/index.js': B('// m, changed\n')
  }
  const theirs = {
    'README.md': B('# theirs\n'),
    'handlers/README.md': B('# handlers\n'),
    'handlers/mapping/mapping.json': B('{"theirs":1}'),
    'test/README.md': B('# test/\n'),
    'test/package-builder/atomic/documentation/info/run.js': B('// info\n'),
    'test/package-builder/atomic/documentation/gone.md': B('gone\n'),
    'test/package-builder/atomic/documentation/kept/run.js': B('// a folder ours does not carry\n'),
    'test/package-builder/atomic/pre-release/theirs/run.js': B('// theirs\n'),
    'howto/README.md': B('# howto/\n'),
    'modules/pear-full-square/m/index.js': B('// m\n')
  }
  t.alike(changes(ours, theirs, PKG.owns), { added: ['test/package-builder/atomic/documentation/new/run.js'], removed: ['test/package-builder/atomic/documentation/gone.md'], changed: ['handlers/README.md'] }, 'added, removed, changed: a folder the one does not carry left alone, not compared; the owned, the root and modules/ apart')
  t.alike(hidden(ours, theirs, PKG.owns), ['handlers/mapping', 'test/package-builder/atomic/pre-release'], 'the owned folders the other has, where the two differ')
  t.alike(hidden(theirs, theirs, PKG.owns), [], 'the same: none')
  const dir = join(root, 'written')
  for (const [p, v] of Object.entries(theirs)) put(dir, p, v.toString())
  writeChanges(dir, ours, changes(ours, theirs, PKG.owns))
  const after = filesOf(dir)
  t.alike(changes(ours, after, PKG.owns), { added: [], removed: [], changed: [] }, 'written: nothing left to change')
  t.is(after['test/package-builder/atomic/documentation/kept/run.js'].toString(), '// a folder ours does not carry\n', 'a folder not carried: as it was')
  t.is(after['handlers/mapping/mapping.json'].toString(), '{"theirs":1}', 'an owned subfolder: kept')
  t.is(after['README.md'].toString(), '# theirs\n', 'the root: kept')
  t.absent(existsSync(join(dir, 'test/package-builder/atomic/documentation/gone.md')), 'removed: deleted')
})

test('the exec bit: a file whose bit alone differs changed, and written with it, set or cleared; a bundle\'s file, which holds none, its bit not compared, and left as it is there', (t) => {
  const bit = (dir, p) => (statSync(join(dir, p)).mode & 0o111) !== 0
  const folder = (name, files, exec) => {
    const dir = join(root, name)
    for (const [p, v] of Object.entries(files)) put(dir, p, v)
    for (const p of exec) chmodSync(join(dir, p), 0o755)
    return dir
  }
  const files = { 'lib/set.sh': 'echo a\n', 'lib/cleared.sh': 'echo b\n', 'lib/same.sh': 'echo c\n', 'lib/README.md': '# lib/\n' }
  const from = folder('exec-from', { ...files, 'lib/new.sh': 'echo d\n' }, ['lib/set.sh', 'lib/same.sh', 'lib/new.sh'])
  const to = folder('exec-to', files, ['lib/cleared.sh', 'lib/same.sh'])
  const d = changes(filesOf(from), filesOf(to), [])
  t.alike(d, { added: ['lib/new.sh'], removed: [], changed: ['lib/cleared.sh', 'lib/set.sh'] }, 'the bit set or cleared, a change')
  writeChanges(to, filesOf(from), d)
  t.alike(['lib/set.sh', 'lib/cleared.sh', 'lib/same.sh', 'lib/new.sh', 'lib/README.md'].map(p => bit(to, p)), [true, false, true, true, false], 'written: each file\'s bit, an added one\'s too')
  t.alike(changes(filesOf(from), filesOf(to), []), { added: [], removed: [], changed: [] }, 'nothing left to change')
  const bundled = Object.fromEntries(Object.entries({ ...files, 'lib/new.sh': 'echo d\n' }).map(([p, v]) => [p, B(v)]))
  t.alike(changes(bundled, filesOf(to), []), { added: [], removed: [], changed: [] }, 'a bundle\'s files: the bit not compared')
  bundled['lib/set.sh'] = B('echo changed\n')
  writeChanges(to, bundled, changes(bundled, filesOf(to), []))
  t.ok(bit(to, 'lib/set.sh'), 'a bundle\'s file written: the bit as it was there')
})

test('an emptied folder: removed with its last file, each folder above it left empty too; one still holding a file kept', (t) => {
  const dir = join(root, 'emptied')
  for (const p of ['lib/a/b/one.js', 'lib/a/b/two.js', 'lib/kept/c/three.js', 'lib/kept/own.js', 'top/four.js', 'five.js']) put(dir, p, '')
  const there = p => existsSync(join(dir, p))
  const removing = (...removed) => writeChanges(dir, {}, { added: [], removed, changed: [] })
  removing('lib/a/b/one.js')
  t.ok(there('lib/a/b/two.js'), 'a folder still holding a file: kept')
  removing('lib/a/b/two.js', 'lib/kept/c/three.js', 'top/four.js')
  t.absent(there('lib/a') || there('lib/kept/c') || there('top'), 'its last file removed: the folder, and each above it left empty')
  t.ok(there('lib/kept/own.js'), 'a folder above still holding a file: kept')
  removing('lib/kept/own.js', 'five.js')
  t.absent(there('lib'), 'its last folder and its last file removed: removed')
  t.ok(existsSync(dir), 'the folder written into: kept, empty')
})

test('the builder: its top folders declared, no base', (t) => {
  t.alike(chainOf(BUILDER, read), [{ name: 'base-package-builder', owns: ['handlers', 'protocols', 'test', 'test-reports'] }], 'its chain: itself')
  const dir = pkg('base-package-builder', BUILDER, { 'handlers/README.md': '', 'protocols/bundle/README.md': '', 'test/package-builder/atomic/documentation/info/run.js': '', 'test-reports/README.md': '' })
  mkdirSync(join(dir, '.git'), { recursive: true })
  t.alike(ownersOf(dir, chainOf(BUILDER, read)).refused, [], 'every named folder its own; .git aside')
  t.absent(holdsBase(BUILDER, dir), 'no base: holds none')
  const middle = pkg('base-middle', BASE, {})
  t.ok(holdsBase(BASE, dir), 'a folder holding the base it names')
  t.absent(holdsBase(PKG, dir) || holdsBase(BASE, middle), 'a folder holding another')
})

hook('the stand-ins removed', () => { rmSync(root, { recursive: true, force: true }) })
