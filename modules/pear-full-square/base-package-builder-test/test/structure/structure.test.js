// The structure check on packages written here, in the one layout, a folder
// per package, test/<family>/, its bags atomic and composite: well formed
// ones, the old layouts, and ones that break each rule.
import test from 'brittle'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'bare-fs'
import { join, dirname } from 'bare-path'
import { tmpdir } from 'bare-os'
import { checkStructure } from '../../internal/structure/index.js'

function write (dir, files) { for (const [p, t] of Object.entries(files)) { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), typeof t === 'string' ? t : JSON.stringify(t)) } }
const within = async (files, fn) => { const d = mkdtempSync(join(tmpdir(), 'structure-')); try { write(d, files); return await fn(d) } finally { rmSync(d, { recursive: true, force: true }) } }
const details = async d => (await checkStructure(d)).map(p => p.detail).sort()

const SCRIPT = 'pear-full-square/base-package-builder-test/script'
// An atomic bag, test/<family>/atomic/<bag>/: a script record a test, its
// file beside it, its page listing it and its titles.
const atomic = (family, name, tests, titles = t => [`${t} works`]) => ({
  [`test/${family}/atomic/${name}/README.md`]: `# ${name}\n\n## Tests\n\n${tests.map(t => `- **${t}**: what it tests.\n`).join('')}\n${tests.map(t => `## ${t} tests\n\n${titles(t).map(n => `- ${n}\n`).join('')}\n`).join('')}`,
  ...Object.fromEntries(tests.flatMap(t => [
    [`test/${family}/atomic/${name}/${t}.json`, { handler: SCRIPT, input: { file: `test/${family}/atomic/${name}/${t}.test.js` } }],
    [`test/${family}/atomic/${name}/${t}.test.js`, titles(t).map(n => `test('${n}', (t) => { t.pass() })\n`).join('')]
  ]))
})
// A composite bag, test/<family>/composite/<bag>/: its page, its members.
const composite = (family, name, bags) => ({
  [`test/${family}/composite/${name}/README.md`]: `# ${name}\n\n## Members\n\n${bags.map(b => `- **${b}**: what it runs.\n`).join('')}`,
  [`test/${family}/composite/${name}/members.json`]: { bags }
})
// The base's folder, as base-update brings it: two bags, its composite.
const builder = { ...atomic('package-builder', 'code-rules', ['rules']), ...atomic('package-builder', 'package-structure', ['structure', 'ignored']), ...composite('package-builder', 'build', ['code-rules', 'package-structure']) }
const base = {
  'README.md': '# p\n',
  'test-reports/README.md': '# test-reports/\n',
  LICENSE: 'MIT\n',
  'package.json': { name: 'base-p', description: 'Package: p.', license: 'MIT', type: 'module', main: 'main.js', modules: ['org/m'] },
  'modules/org/m/package.json': { name: 'm' },
  'test/README.md': '# test/\n',
  'test/run.js': '',
  'test/bags.json': { build: ['package-builder/composite/build'] },
  ...builder
}
// Its own folder, test/p/: a bag of its own, in a composite of its own.
const own = (name = 'own-bag', tests = ['anything']) => ({ ...atomic('p', name, tests), ...composite('p', 'build', [name]) })
const PROTOCOL = 'export const protocols = { p: { actions: { a: {} } }, q: { actions: {} } }\nexport const actions = {}\n'

test('the new layout: its bags, their records and pages, its composites: none', async (t) => {
  await within({ ...base, 'protocol.js': PROTOCOL, ...own() }, async d => t.alike(await details(d), []))
  const agent = { ...base, ...own() }
  agent['test/p/atomic/judged/README.md'] = '# judged\n\n## Tests\n\n- **what-and-why**: by an agent.\n'
  agent['test/p/atomic/judged/what-and-why.json'] = { handler: 'pear-full-square/base-package-builder-test/by-agent', input: { request: 'r' } }
  agent['test/p/atomic/judged/examples/good-1.md'] = '# good\n'
  agent['test/p/composite/full/README.md'] = '# full\n\n## Members\n\n- **build**: both.\n- **judged**: its own.\n'
  agent['test/p/composite/full/members.json'] = { bags: ['build', 'judged'] }
  await within(agent, async d => t.alike(await details(d), [], 'another handler\'s test by its Tests line alone, its examples/; a composite naming a composite'))
  const carried = { ...base, ...own(), 'modules/org/m/validate/m.test.js': "test('m holds', (t) => { t.pass() })\n" }
  carried['test/p/atomic/own-bag/anything.json'] = { handler: SCRIPT, input: { file: 'modules/org/m/validate/m.test.js' } }
  delete carried['test/p/atomic/own-bag/anything.test.js']
  carried['test/p/atomic/own-bag/README.md'] = '# own-bag\n\n## Tests\n\n- **anything**: m.\n\n## anything tests\n\n- m holds\n'
  await within(carried, async d => t.alike(await details(d), [], 'a script record naming a carried module\'s file, its titles read there'))
  const templated = { ...base, ...own() }
  templated['test/p/atomic/own-bag/anything.test.js'] = 'for (const n of [\'split\', \'mixed\']) test(`${n}: it works`, (t) => { t.pass() })\n'
  templated['test/p/atomic/own-bag/README.md'] = '# own-bag\n\n## Tests\n\n- **anything**: it.\n\n## anything tests\n\n- split: it works\n- it works\n'
  await within(templated, async d => t.alike(await details(d), [], 'a title written as a template: its names, its short one'))
})

test('the old layouts refused: the flat one, the folder a test, a composite a file, test/generic/, test/specific/, a set file', async (t) => {
  await within({
    ...base,
    'test/generic/info/run.js': '',
    'test/specific/own/run.js': '',
    'test/own/run.js': '',
    'test/own/README.md': '# own\n',
    'test/lone/lone.test.js': '',
    'test/full.json': { description: 'Every test.', tests: ['info'] }
  }, async d => {
    t.alike(await details(d), [
      'test/full.json: a set file, refused (test/<family>/composite/<bag>/members.json)',
      'test/generic/: the old layout, refused (test/<family>/atomic/<bag>/)',
      'test/lone/: a test in test/ itself, refused (test/<family>/atomic/<bag>/<test>.json)',
      'test/own/: a test in test/ itself, refused (test/<family>/atomic/<bag>/<test>.json)',
      'test/specific/: the old layout, refused (test/<family>/atomic/<bag>/)'
    ], 'each said; the runner, the page and bags.json not')
  })
  await within({
    ...base,
    'run.js': '',
    'test/p/atomic/own/README.md': '# own\n\n## Tests\n\n- **anything**: it.\n',
    'test/p/atomic/own/anything/run.js': "import './anything.test.js'\n",
    'test/p/atomic/own/anything/anything.test.js': "test('it works', (t) => { t.pass() })\n",
    'test/p/atomic/own/anything/README.md': '# anything\n\n## Tests\n\n- it works\n',
    'test/p/composite/build.json': { description: 'Build.', tests: ['p/own'] }
  }, async d => {
    t.alike(await details(d), [
      'it provides a program (run.js): no test of its own (test/p/)',
      'test/p/atomic/own/README.md: listed, no such test: anything',
      'test/p/atomic/own/anything/: a test\'s folder with a run.js, the old layout, refused (test/p/atomic/own/anything.json, a record)',
      'test/p/atomic/own: a bag with no record, refused',
      'test/p/composite/build.json: the old composite, refused (test/p/composite/build/members.json)'
    ].sort(), 'the folder-a-test layout: its test folders, its composite files, refused; no test of its own read from it')
  })
})

test('its files: README, LICENSE, package.json and its fields, test-reports/', async (t) => {
  await within({ ...own(), 'package.json': { name: 'p', type: 'commonjs' } }, async d => {
    t.alike(await details(d), [
      'LICENSE: not there',
      'README.md: not there',
      'package.json: modules, the list of the modules the unit starts from',
      'package.json: no description',
      'package.json: no license',
      'package.json: type commonjs (module)',
      'test-reports/: not there, or without its README.md'
    ])
  })
})

test('its principal modules: a list of those it carries', async (t) => {
  const pj = principal => ({ 'package.json': { ...base['package.json'], principal } })
  await within({ ...base, ...pj(['org/m']) }, async d => t.alike(await details(d), [], 'one it carries'))
  await within({ ...base, ...pj(['org/other']) }, async d => t.alike(await details(d), ['package.json: principal org/other: not a module it carries (modules/org/other)'], 'one it does not carry: said'))
  await within({ ...base, ...pj('org/m') }, async d => t.alike(await details(d), ['package.json: principal, a list of <org>/<module>, the modules it is the principal of'], 'not a list: said'))
})

test('an old pin: package.json\'s template left alone', async (t) => {
  const pinned = { 'package.json': { ...base['package.json'], template: { repository: 'haiccing/base-docs-package', commit: 'a'.repeat(40) } } }
  await within({ ...base, ...pinned }, async d => t.alike(await details(d), []))
})

test('a family without atomic/, or without composite/: said', async (t) => {
  await within({ ...base, ...composite('p', 'build', ['code-rules']), ...atomic('q', 'x-y', ['y']) }, async d => {
    t.alike(await details(d), ['test/p/: no atomic/', 'test/q/: no composite/'])
  })
})

test('a bag\'s page: there, listing each record or member, and nothing that is not there', async (t) => {
  const files = { ...base, ...own('own-bag', ['anything', 'other']) }
  files['test/p/atomic/own-bag/README.md'] = '# own-bag\n\n## Tests\n\n- **anything**: it.\n- **gone**: none.\n\n## anything tests\n\n- anything works\n\n## other tests\n\n- other works\n'
  files['test/p/composite/build/README.md'] = '# build\n\n## Members\n\n- **gone**: none.\n'
  delete files['test/package-builder/atomic/code-rules/README.md']
  delete files['test/package-builder/composite/build/README.md']
  await within(files, async d => {
    t.alike(await details(d), [
      'test/p/atomic/own-bag/README.md: listed, no such test: gone',
      'test/p/atomic/own-bag/README.md: not listed: other',
      'test/p/composite/build/README.md: listed, no such member: gone',
      'test/p/composite/build/README.md: not listed: own-bag',
      'test/package-builder/atomic/code-rules: no README.md',
      'test/package-builder/composite/build: no README.md'
    ], 'each difference said, a base\'s bag too')
  })
})

test('an atomic bag\'s records: its handler and input, a script record\'s file there, a bag with no record refused', async (t) => {
  const files = { ...base, ...own() }
  files['test/p/atomic/own-bag/README.md'] = '# own-bag\n\n## Tests\n\n- **anything**: it.\n- **bad**: x.\n- **list**: x.\n- **nameless**: x.\n- **noinput**: x.\n- **nofile**: x.\n- **gone**: x.\n\n## anything tests\n\n- anything works\n'
  files['test/p/atomic/own-bag/bad.json'] = '{'
  files['test/p/atomic/own-bag/list.json'] = []
  files['test/p/atomic/own-bag/nameless.json'] = { handler: 'script', input: {} }
  files['test/p/atomic/own-bag/noinput.json'] = { handler: 'org/m/f' }
  files['test/p/atomic/own-bag/nofile.json'] = { handler: SCRIPT, input: {} }
  files['test/p/atomic/own-bag/gone.json'] = { handler: SCRIPT, input: { file: 'test/p/atomic/own-bag/gone.test.js' } }
  files['test/p/atomic/empty-bag/README.md'] = '# empty-bag\n\n## Tests\n'
  await within(files, async d => {
    const all = await details(d)
    const bad = all.filter(p => p.startsWith('test/p/atomic/own-bag/bad.json: '))
    t.is(bad.length, 1, 'a record that does not read: said')
    t.alike(all.filter(p => !bad.includes(p)), [
      'test/p/atomic/empty-bag: a bag with no record, refused',
      'test/p/atomic/own-bag/gone.json: test/p/atomic/own-bag/gone.test.js: not there',
      'test/p/atomic/own-bag/list.json: not a record, { handler, input }',
      'test/p/atomic/own-bag/nameless.json: handler, <org>/<module>/<function>',
      'test/p/atomic/own-bag/nofile.json: input.file, a path from the package\'s root',
      'test/p/atomic/own-bag/noinput.json: input, an object ({} where it takes none)'
    ])
  })
})

test('a test\'s titles: a script record\'s, read from its file, under ## <test> tests', async (t) => {
  const files = { ...base, ...own() }
  files['test/p/atomic/own-bag/anything.test.js'] = "test('it works', (t) => { t.pass() })\ntest('it also works', (t) => { t.pass() })\n"
  files['test/p/atomic/own-bag/README.md'] = '# own-bag\n\n## Tests\n\n- **anything**: it.\n\n## anything tests\n\n- it works\n- it worked\n'
  await within(files, async d => {
    t.alike(await details(d), [
      'test/p/atomic/own-bag/README.md: anything tests: listed, no such test: it worked',
      'test/p/atomic/own-bag/README.md: anything tests: not listed: it also works'
    ])
  })
})

test('what a bag holds besides: a script record\'s file and examples/, its one subfolder', async (t) => {
  const files = { ...base, ...own() }
  files['test/p/atomic/own-bag/notes.txt'] = 'x\n'
  files['test/p/atomic/own-bag/stray.test.js'] = ''
  files['test/p/atomic/own-bag/examples/bad-1.md'] = '# bad\n'
  files['test/p/atomic/own-bag/fixtures/a.txt'] = 'x\n'
  files['test/p/composite/build/notes.txt'] = 'x\n'
  files['test/p/composite/build/more/a.json'] = {}
  await within(files, async d => {
    t.alike(await details(d), [
      'test/p/atomic/own-bag/fixtures/: not a bag\'s, refused (examples/, its one subfolder)',
      'test/p/atomic/own-bag/notes.txt: not a bag\'s, refused (its page, its records, a script record\'s file, examples/)',
      'test/p/atomic/own-bag/stray.test.js: not a bag\'s, refused (its page, its records, a script record\'s file, examples/)',
      'test/p/composite/build/more/: not a composite\'s, refused (its page, members.json)',
      'test/p/composite/build/notes.txt: not a composite\'s, refused (its page, members.json)'
    ])
  })
})

test('a composite\'s members: its members.json, { bags }, at least one, each a bag in some family', async (t) => {
  await within({ ...base, ...own(), ...composite('p', 'full', ['build', 'own-bag', 'code-rules', 'gone']) }, async d => {
    t.alike(await details(d), ['test/p/composite/full/members.json: gone: no such bag'], 'a bag of its own, a base\'s, a composite: found; one in none: said')
  })
  const files = { ...base, ...own() }
  files['test/p/composite/none/README.md'] = '# none\n'
  files['test/p/composite/empty/README.md'] = '# empty\n'
  files['test/p/composite/empty/members.json'] = { bags: [] }
  files['test/p/composite/form/README.md'] = '# form\n'
  files['test/p/composite/form/members.json'] = { tests: ['p/own-bag'] }
  files['test/p/composite/bad/README.md'] = '# bad\n'
  files['test/p/composite/bad/members.json'] = '{'
  await within(files, async d => {
    const all = await details(d)
    const bad = all.filter(p => p.startsWith('test/p/composite/bad/members.json: '))
    t.is(bad.length, 1, 'a members.json that does not read: said')
    t.alike(all.filter(p => !bad.includes(p)), [
      'test/p/composite/empty/members.json: { "bags" }, at least one bag\'s name',
      'test/p/composite/form/members.json: { "bags" }, at least one bag\'s name',
      'test/p/composite/none: no members.json'
    ])
  })
})

test('the package template: no test of its own asked, its own family\'s folder unchecked', async (t) => {
  await within({ ...base, 'package.json': { name: 'base-docs-package', description: 'Docs package: the template.', license: 'MIT', type: 'module', docs: true, modules: ['org/m'] }, 'run.js': '', 'test/docs-package/atomic/name/notes.txt': 'x\n' }, async d => {
    t.alike(await details(d), [])
  })
})

test('its protocols read: its own protocol folders, owned under protocols/, and its protocol.js; its bases\' folders not', async (t) => {
  const pj = owns => ({ 'package.json': { ...base['package.json'], owns } })
  const folders = { 'protocols/example/README.md': '# example\n', 'protocols/package/README.md': '# package\n' }
  await within({ ...base, ...folders, ...pj(['protocols/example/', 'test/p/']) }, async d => {
    t.alike(await details(d), ['it provides the example protocol: no test of its own (test/p/)'], 'its own folder read, its base\'s not')
  })
  await within({ ...base, ...folders, ...pj(['protocols']) }, async d => {
    t.alike(await details(d), ['it provides the example protocol, the package protocol: no test of its own (test/p/)'], 'protocols/ owned: every folder its own')
  })
  await within({ ...base, ...folders, ...pj(['protocols/example/']), 'protocol.js': PROTOCOL }, async d => {
    t.alike(await details(d), ['it provides the example protocol, the p protocol, the q protocol: no test of its own (test/p/)'], 'its folders and its protocol.js, each named')
  })
  await within({ ...base, 'protocol.js': 'export const protocols = (', ...own() }, async d => {
    t.alike(await details(d), ['protocol.js: could not be loaded, its protocols unknown'], 'a protocol.js that does not load: said')
  })
})

test('what it provides, tested: protocols, a program, hooks, a list, and no test of its own', async (t) => {
  await within({ ...base, 'run.js': '', 'mrepo/runtime/hooks/boot.haicc': 'a/b', 'mrepo/packages/.layer.json': { packages: ['org/p'] } }, async d => {
    t.alike(await details(d), ['it provides a program (run.js), hooks, an mrepo of its own (its list of packages): no test of its own (test/p/)'], 'what it brings named; the base\'s tests not its own')
  })
  await within({ ...base, 'run.js': '', ...own() }, async d => t.alike(await details(d), [], 'a test of its own: none'))
})

test('a deployed test: a package with a deploy.js, a test named deployed in a bag of its own folder', async (t) => {
  const asked = 'it provides deploy (deploy.js): no deployed test of its own (test/p/atomic/<bag>/deployed.json), deployed in an install of its own'
  await within({ ...base, 'deploy.js': '' }, async d => {
    t.alike(await details(d), [asked, 'it provides deploy (deploy.js): no test of its own (test/p/)'], 'no test of its own: both said')
  })
  await within({ ...base, 'deploy.js': '', ...own() }, async d => t.alike(await details(d), [asked], 'a test of its own, not deployed: asked'))
  await within({ ...base, 'deploy.js': '', ...own('install-bag', ['deployed']) }, async d => t.alike(await details(d), [], 'its deployed test, in any bag of its own: none'))
})

test('nothing of its own: no folder of its own needed', async (t) => {
  await within({ ...base, 'package.json': { name: 'base-d', description: 'Docs package: d.', license: 'MIT', type: 'module', docs: true, modules: ['org/m'] } }, async d => {
    t.alike(await details(d), [], 'the base\'s folder alone: none')
  })
})
