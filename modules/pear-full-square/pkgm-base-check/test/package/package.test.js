// The package check on packages written here, in the one layout, a folder
// per package, test/<family>/: well formed ones, and ones that break each
// rule.
import test from 'brittle'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'bare-fs'
import { join, dirname } from 'bare-path'
import { tmpdir } from 'bare-os'
import { checkOwn, provides, familyOf, bagsOf, testsOf, compositesOf, folderOf } from '../../index.js'

function write (dir, files) { for (const [p, t] of Object.entries(files)) { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), typeof t === 'string' ? t : JSON.stringify(t)) } }
const within = async (files, fn) => { const d = mkdtempSync(join(tmpdir(), 'package-')); try { write(d, files); return await fn(d) } finally { rmSync(d, { recursive: true, force: true }) } }
const details = async d => (await checkOwn(d)).map(p => p.detail).sort()

// A test of a package folder, test/<family>/atomic/<subject>/<test>/: its
// run.js running its test file, its page listing its titles; its subject's
// page listing it (bag: every test of a subject, a page each).
const unit = (family, subject, name, titles = [`${name} works`]) => ({
  [`test/${family}/atomic/${subject}/${name}/run.js`]: `import './${name}.test.js'\n`,
  [`test/${family}/atomic/${subject}/${name}/${name}.test.js`]: titles.map(n => `test('${n}', (t) => { t.pass() })\n`).join(''),
  [`test/${family}/atomic/${subject}/${name}/README.md`]: `# ${name}\n\n## Tests\n\n${titles.map(n => `- ${n}\n`).join('')}`
})
const bag = (family, subject, tests) => ({
  [`test/${family}/atomic/${subject}/README.md`]: `# ${subject}\n\n## Tests\n\n${tests.map(n => `- **${n}**: what it tests.\n`).join('')}`,
  ...Object.assign({}, ...tests.map(n => unit(family, subject, n)))
})
const composite = (family, name, tests) => ({ [`test/${family}/composite/${name}.json`]: { description: `${name}.`, tests } })
// The base's folder, as base-update brings it: two bags, its composite.
const builder = { ...bag('package-builder', 'code', ['code']), ...bag('package-builder', 'package', ['package', 'ignored']), ...composite('package-builder', 'build', ['package-builder/code', 'package-builder/package/package']) }
const base = {
  'README.md': '# p\n',
  'test-reports/README.md': '# test-reports/\n',
  LICENSE: 'MIT\n',
  'package.json': { name: 'base-p', description: 'Package: p.', license: 'MIT', type: 'module', main: 'main.js', modules: ['org/m'] },
  'modules/org/m/package.json': { name: 'm' },
  ...builder
}
// Its own folder, test/p/: a bag of its own, in a composite of its own.
const own = (subject = 'own', tests = ['anything']) => ({ ...bag('p', subject, tests), ...composite('p', 'build', [`p/${subject}`]) })
// A run.js's imports, each path as given (written as a template, so the
// code rules read none of them as this file's own)
const imports = (...paths) => paths.map(p => `import '${p}'\n`).join('')
const PROTOCOL = 'export const protocols = { p: { actions: { a: {} } }, q: { actions: {} } }\nexport const actions = {}\n'

test('a package well formed: its folder, its bags and composites, its pages: none', async (t) => {
  await within({ ...base, 'protocol.js': PROTOCOL, ...own() }, async d => {
    t.alike(await provides(d), { template: false, docs: false, protocols: ['p', 'q'], run: false, deploy: false, hooks: false, list: false, modules: true }, 'what it provides, read from its files')
    t.is(familyOf(d), 'p', 'its family: its name without base-')
    t.alike(bagsOf(d).map(b => b.uri), ['p/own', 'package-builder/code', 'package-builder/package'], 'every package folder\'s bags')
    t.alike(testsOf(d).map(b => b.uri), ['p/own/anything', 'package-builder/code/code', 'package-builder/package/ignored', 'package-builder/package/package'], 'every package folder\'s tests')
    t.alike(compositesOf(d), [{ name: 'build', family: 'p', tests: ['p/own'] }, { name: 'build', family: 'package-builder', tests: ['package-builder/code', 'package-builder/package/package'] }], 'every package folder\'s composites, as they are')
    t.is(folderOf(d, 'p/own/anything'), join(d, 'test', 'p', 'atomic', 'own', 'anything'), 'a test\'s folder by its URI')
    t.is(folderOf(d, 'p/own'), join(d, 'test', 'p', 'atomic', 'own'), 'a bag\'s')
    t.alike(await details(d), [])
  })
  const templated = { ...base, 'protocol.js': PROTOCOL, ...own('own', ['anything']) }
  templated['test/p/atomic/own/anything/anything.test.js'] = 'for (const n of [\'split\', \'mixed\']) test(`${n}: it works`, (t) => { t.pass() })\n'
  templated['test/p/atomic/own/anything/README.md'] = '# anything\n\n## Tests\n\n- split: it works\n- it works\n'
  await within(templated, async d => t.alike(await details(d), [], 'a title written as a template: its names, its short one'))
})

test('it tests what it provides: protocols, a program, hooks, a list, and no test of its own', async (t) => {
  await within({ ...base, 'protocol.js': PROTOCOL }, async d => {
    t.alike(await details(d), ['it provides the p protocol, the q protocol: no test of its own (test/p/)'], 'protocols untested: said, each named')
  })
  await within({ ...base, 'run.js': '', 'mrepo/runtime/hooks/boot.haicc': 'a/b', 'mrepo/packages/.layer.json': { packages: ['org/p'] } }, async d => {
    t.alike(await details(d), ['it provides a program (run.js), hooks, an mrepo of its own (its list of packages): no test of its own (test/p/)'], 'what it brings named')
  })
  await within({ ...base, 'run.js': '', ...builder }, async d => {
    t.alike(await details(d), ['it provides a program (run.js): no test of its own (test/p/)'], 'the base\'s tests not its own')
  })
  await within({ ...base, 'protocol.js': 'export const protocols = (', ...own() }, async d => {
    t.alike(await details(d), ['protocol.js: could not be loaded, its protocols unknown'], 'a protocol.js that does not load: said, not passed over')
  })
})

test('a package that unpacks itself (deploy.js): it provides deploy, a deployed test of its own asked for', async (t) => {
  const asked = 'it provides deploy (deploy.js): no deployed test of its own (test/p/atomic/<subject>/deployed/), deployed in an install of its own'
  await within({ ...base, 'deploy.js': '' }, async d => {
    t.is((await provides(d)).deploy, true, 'deploy.js: it provides deploy')
    t.alike(await details(d), [asked, 'it provides deploy (deploy.js): no test of its own (test/p/)'], 'no test of its own: the deployed test asked for, and what it brings named')
  })
  await within({ ...base, 'deploy.js': '', ...own() }, async d => {
    t.alike(await details(d), [asked], 'a test of its own, not deployed: the deployed test asked for')
  })
  await within({ ...base, 'deploy.js': '', ...own('install', ['deployed']) }, async d => {
    t.alike(await details(d), [], 'its deployed test, in any subject: none')
  })
  await within({ ...base, 'run.js': '', ...own() }, async d => {
    t.alike(await details(d), [], 'no deploy.js: no deployed test asked for')
  })
})

test('every test has its folder: a composite naming a bag or a test without one', async (t) => {
  await within({ ...base, ...own(), ...composite('p', 'full', ['p/own', 'p/own/anything', 'p/gone', 'p/own/later', 'package-builder/code/code', 'other/x']) }, async d => {
    t.alike(await details(d), [
      'test/p/composite/full.json: other/x: no such bag or test',
      'test/p/composite/full.json: p/gone: no such bag or test',
      'test/p/composite/full.json: p/own/later: no such bag or test'
    ], 'each name without its folder said; a base\'s bag and test found')
  })
})

test('a package providing nothing of its own: no folder of its own, none', async (t) => {
  const docs = { ...base, 'package.json': { name: 'base-d', description: 'Docs package: d.', license: 'MIT', type: 'module', docs: true, modules: ['org/m'] } }
  await within(docs, async d => {
    t.alike(await details(d), [], 'the base\'s folder alone: none')
  })
})

test('the template itself: no test of its own asked, its folder documenting one left alone', async (t) => {
  await within({ ...base, 'package.json': { name: 'base-docs-package', description: 'Docs package: the template.', license: 'MIT', type: 'module', docs: true, modules: ['org/m'] }, 'run.js': '', 'test/docs-package/atomic/name/name/README.md': '# name\n' }, async d => {
    t.alike(await details(d), [])
  })
})

test('a package that breaks each: its files, its composites, a test that is not a unit', async (t) => {
  await within({
    'package.json': { name: 'p', type: 'commonjs' },
    'run.js': '',
    'modules/org/m/package.json': { name: 'm' },
    ...own(),
    'test/p/composite/bad.json': '{',
    'test/p/composite/none.json': { tests: 'all' },
    'test/p/atomic/own/lone/notes.txt': 'x',
    'test/p/atomic/own/README.md': '# own\n\n## Tests\n\n- **anything**: it.\n- **lone**: alone.\n',
    'test/q/atomic/x/README.md': '# x\n'
  }, async d => {
    const bad = (await details(d)).find(p => p.startsWith('test/p/composite/bad.json: '))
    t.ok(bad, 'a composite that does not read: said')
    t.alike((await details(d)).filter(p => p !== bad), [
      'LICENSE: not there',
      'README.md: not there',
      'package.json: modules, the list of the modules the unit starts from',
      'package.json: no description',
      'package.json: no license',
      'package.json: type commonjs (module)',
      'test-reports/: not there, or without its README.md',
      'test/p/atomic/own/lone: no README.md',
      'test/p/atomic/own/lone: no run.js',
      'test/p/composite/none.json: no description',
      'test/p/composite/none.json: tests, a list of URIs',
      'test/q/: no composite/',
      'test/q/atomic/x: a subject with no test, refused'
    ].sort())
  })
})

test('its pages: a subject\'s page without a test, a test\'s page without a title, each said', async (t) => {
  const files = { ...base, ...own('own', ['anything', 'other']) }
  files['test/p/atomic/own/README.md'] = '# own\n\n## Tests\n\n- **anything**: it.\n- **gone**: none.\n'
  files['test/p/atomic/own/anything/anything.test.js'] = "test('it works', (t) => { t.pass() })\ntest('it also works', (t) => { t.pass() })\n"
  files['test/p/atomic/own/anything/README.md'] = '# anything\n\n## Tests\n\n- it works\n- it worked\n'
  delete files['test/package-builder/atomic/code/README.md']
  await within(files, async d => {
    t.alike(await details(d), [
      'test/p/atomic/own/README.md: listed, no such test: gone',
      'test/p/atomic/own/README.md: not listed: other',
      'test/p/atomic/own/anything/README.md: listed, no such test: it worked',
      'test/p/atomic/own/anything/README.md: not listed: it also works',
      'test/package-builder/atomic/code: no README.md'
    ], 'each difference said, a base\'s page too')
  })
  const carried = { ...base, ...own(), 'modules/org/m/validate/m.test.js': "test('m holds', (t) => { t.pass() })\n" }
  carried['test/p/atomic/own/anything/run.js'] = imports('../../../../../modules/org/m/validate/m.test.js', './gone.test.js')
  await within(carried, async d => {
    t.alike(await details(d), [
      'test/p/atomic/own/anything/README.md: listed, no such test: anything works',
      'test/p/atomic/own/anything/README.md: not listed: m holds',
      'test/p/atomic/own/anything/run.js: test/p/atomic/own/anything/gone.test.js: not there'
    ], 'a carried module\'s titles read where its run.js runs them; a test file not there said')
  })
  const none = { ...base, ...own() }
  none['test/p/atomic/own/anything/run.js'] = imports('../../../../../main.js')
  none['test/p/atomic/own/anything/README.md'] = '# anything\n\n## Tests\n\n- each module\'s tests\n'
  await within(none, async d => t.alike(await details(d), [], 'a run.js running no test file: what it runs listed, none'))
  none['test/p/atomic/own/anything/README.md'] = '# anything\n'
  await within(none, async d => t.alike(await details(d), ['test/p/atomic/own/anything/README.md: no tests listed, what its run.js runs'], 'nothing listed: said'))
})

test('its principal modules: a list of those it carries, each the one package it is implemented for', async (t) => {
  const pj = principal => ({ 'package.json': { ...base['package.json'], principal } })
  await within({ ...base, ...pj(['org/m']) }, async d => t.alike(await details(d), [], 'one it carries'))
  await within({ ...base, ...pj(['org/other']) }, async d => t.alike(await details(d), ['package.json: principal org/other: not a module it carries (modules/org/other)'], 'one it does not carry: said'))
  await within({ ...base, ...pj('org/m') }, async d => t.alike(await details(d), ['package.json: principal, a list of <org>/<module>, the modules it is the principal of'], 'not a list: said'))
})

test('no pin asked: package.json\'s template, an old one left alone or none, none', async (t) => {
  await within({ ...base }, async d => t.alike(await details(d), [], 'none: none'))
  const pinned = { 'package.json': { ...base['package.json'], template: { repository: 'haiccing/base-docs-package', commit: 'a'.repeat(40) } } }
  await within({ ...base, ...pinned }, async d => t.alike(await details(d), [], 'an old pin: none, harmless'))
})

test('the old layouts refused: test/generic/, test/specific/, a test in test/ itself, a set file', async (t) => {
  await within({
    ...base,
    'test/generic/info/run.js': '',
    'test/specific/own/run.js': '',
    'test/own/run.js': '',
    'test/own/README.md': '# own\n',
    'test/lone/lone.test.js': '',
    'test/full.json': { description: 'Every test.', tests: ['info'] },
    'test/run.js': '',
    'test/README.md': '# test/\n'
  }, async d => {
    t.alike(await details(d), [
      'test/full.json: a set file, refused (test/<family>/composite/full.json)',
      'test/generic/: the old layout, refused (test/<family>/atomic/<subject>/<test>/)',
      'test/lone/: a test in test/ itself, refused (test/<family>/atomic/<subject>/lone/)',
      'test/own/: a test in test/ itself, refused (test/<family>/atomic/<subject>/own/)',
      'test/specific/: the old layout, refused (test/<family>/atomic/<subject>/<test>/)'
    ], 'each said; its runner and its page not')
    t.alike(bagsOf(d).map(b => b.uri), ['package-builder/code', 'package-builder/package'], 'no bag read from them')
  })
})

test('a package folder without atomic/, or without composite/: said', async (t) => {
  await within({ ...base, ...composite('p', 'build', []), ...bag('q', 'x', ['y']) }, async d => {
    t.alike(await details(d), ['test/p/: no atomic/', 'test/q/: no composite/'], 'each folder missing said')
  })
})

test('a subject folder with no test: refused', async (t) => {
  await within({ ...base, ...own(), 'test/p/atomic/empty/README.md': '# empty\n\n## Tests\n' }, async d => {
    t.alike(await details(d), ['test/p/atomic/empty: a subject with no test, refused'], 'its page there, no test in it: refused')
  })
  await within({ ...base, ...own(), 'test/p/atomic/empty/notes.txt': 'x\n' }, async d => {
    t.alike(await details(d), ['test/p/atomic/empty: a subject with no test, refused', 'test/p/atomic/empty: no README.md'], 'no page either: both said')
  })
})
