// internal/pages on packages written here, their files in memory, as
// lib/run.js's filesOf gives them: pages read, the dormant mark, and a good
// and a bad page a rule.
import test from 'brittle'
import { filesFrom } from '../files-from.js'
import { pagesOf, readPage, targetOf, dormantAt, checkPages } from '../../internal/pages/index.js'

const page = (name, ...rest) => [`# ${name}`, '', `What ${name} is.`, ...rest.flatMap(r => ['', r]), ''].join('\n')
const menu = (...tos) => `## Links\n\n${tos.map(to => `- [${to.replace(/\/$/, '')}](${to})`).join('\n')}`
const seeAlso = (...tos) => `## See also\n\n${tos.map(to => `- [how](${to}): How.`).join('\n')}`
// A package every rule holds on: folders without a page passed over, a
// module, how-tos, a See also.
const good = {
  'package.json': '{ "name": "base-p" }',
  'README.md': page('p', menu('a/', 'howto/', 'modules/', 'deep/er/'), '## Usage\n\nUsed.', seeAlso('howto/p/one/')),
  'a/README.md': page('a', menu('b/'), '## `file.js`\n\nIts file.', seeAlso('../howto/p/one/', '../howto/p/two/')),
  'a/b/README.md': page('b'),
  'deep/er/README.md': page('er'),
  'howto/README.md': page('howto', menu('p/')),
  'howto/p/README.md': page('p', menu('one/', 'two/')),
  'howto/p/one/README.md': page('one'),
  'howto/p/two/README.md': page('two'),
  'modules/README.md': page('modules', menu('org/m/')),
  'modules/org/m/README.md': page('m'),
  'modules/org/m/index.js': '',
  'modules/node_modules/x/README.md': 'not a page of the package'
}
// The problems of the good package with these files changed, null a file
// gone: '<page>: <check>: <detail>'.
const problems = (changes = {}) => checkPages(filesFrom(Object.fromEntries(Object.entries({ ...good, ...changes }).filter(([, v]) => v !== null))))
  .flatMap(c => c.problems.map(p => `${c.page}: ${p.check}: ${p.detail}`))
const LIST = 'mrepo/packages/.layer.json'
const top = (...sections) => page('p', menu('a/', 'howto/', 'modules/', 'deep/er/'), ...sections)

test('a package every rule holds on: none, each of its pages checked, modules/node_modules/ apart', (t) => {
  t.alike(problems(), [])
  const pages = Object.keys(good).filter(p => p.endsWith('README.md') && !p.includes('node_modules')).sort()
  t.alike(pagesOf(filesFrom(good)), pages, 'its pages, sorted')
  t.alike(checkPages(filesFrom(good)).map(c => c.page), pages, 'one entry a page')
  t.alike(pagesOf(filesFrom({ 'a/README.md': '', 'a-b/README.md': '' })), ['a-b/README.md', 'a/README.md'], 'sorted by path, not by folder')
})

test('a page read: its one-liner, its summary, its sections, its two lists of links, its known issues, its mark', (t) => {
  const text = ['# p', '', 'What `p.js` is. More of it.', '', 'A second paragraph.', '', '## Links', '', '- [a](a/): What a is.', '- [b](b/)', '', '## Usage', '', '```', '## Not a heading', '- **Known issue**: not one.', '```', '', '## Known issues', '', '- **Known issue**: slow.', '', '## See also', '', '- [one](howto/p/one/): How one is done.', ''].join('\n')
  t.alike(readPage(text), {
    oneLiner: 'What `p.js` is.',
    summary: 'What `p.js` is. More of it.\n\nA second paragraph.',
    sections: [
      { title: 'Links', text: '- [a](a/): What a is.\n- [b](b/)' },
      { title: 'Usage', text: '' },
      { title: 'Known issues', text: '- **Known issue**: slow.' },
      { title: 'See also', text: '- [one](howto/p/one/): How one is done.' }
    ],
    links: [{ name: 'a', to: 'a/', oneLiner: 'What a is.' }, { name: 'b', to: 'b/', oneLiner: null }],
    seeAlso: [{ name: 'one', to: 'howto/p/one/', oneLiner: 'How one is done.' }],
    knownIssues: ['slow.'],
    dormant: false
  })
  t.is(readPage('# p\n\nWhat `a. b` is. More.\n').oneLiner, 'What `a. b` is.', 'a full stop in inline code, no end')
  t.is(readPage('# p\n\n```\na\n\nb.\n```\n\nWhat p is.\n').oneLiner, 'What p is.', 'a code block, no prose')
  t.ok(readPage(page('p', '- **Known issue**: dormant.')).dormant, 'the mark')
  t.absent(readPage(page('p', '```\n- **Known issue**: dormant.\n```')).dormant, 'the mark in a code block, not one')
  t.absent(readPage(page('p', '- **Known issue**: dormant parts are slow.')).dormant, 'another known issue, not the mark')
})

test('oneliner: one sentence ending in a full stop, at most 120 characters, no parentheses', (t) => {
  const b = one => problems({ 'a/b/README.md': `# b\n\n${one}\n` })
  t.alike(b(`${'x'.repeat(119)}.`), [], '120 characters')
  t.alike(b(`${'x'.repeat(120)}.`), ['a/b/README.md: oneliner: 121 characters'])
  t.alike(b('What b (the b) is.'), ['a/b/README.md: oneliner: parentheses'])
  t.alike(b('What b is'), ['a/b/README.md: oneliner: not one sentence: "What b is"'])
  t.alike(b('- a list'), ['a/b/README.md: oneliner: none'])
})

test('summary: at most 100 words, a table\'s lines not counted', (t) => {
  const b = n => problems({ 'a/b/README.md': page('b', 'word '.repeat(n), `| ${'cell '.repeat(50)} |`) })
  t.alike(b(97), [], '100 words, a table beside them')
  t.alike(b(98), ['a/b/README.md: summary: 101 words'])
})

test('sections: at most three words, no punctuation but an apostrophe, or a file\'s name', (t) => {
  t.alike(problems({ 'a/b/README.md': page('b', '## The three words', '## The package\'s own', '## `a.test.js`', '## a.test.js', '## what-and-why checks') }), [])
  t.alike(problems({ 'a/b/README.md': page('b', '## More than three words', '## Usage: how') }), ['a/b/README.md: sections: More than three words', 'a/b/README.md: sections: Usage: how'])
  for (const title of ['Why this?', 'Read me!', 'Read/write "it"', 'Usage.', 'Usage - how', 'Its `file.js` here']) t.alike(problems({ 'a/b/README.md': page('b', `## ${title}`) }), [`a/b/README.md: sections: ${title}`], title)
})

test('transient: no reference to where it was made', (t) => {
  t.alike(problems({ 'a/b/README.md': page('b', 'Its documents, its next steps.') }), [])
  // its words put together here, so that this file holds none of them
  const made = [['docs', 'design/b.md'].join('/'), ['dev', 'repo'].join('-')]
  t.alike(problems({ 'a/b/README.md': page('b', `See ${made[0]}, in the ${made[1]}.`) }), [`a/b/README.md: transient: ${made.join(', ')}`])
})

test('links: the menu first, each link to one of the nearest pages below, a folder without a page passed over; no page linking below without a menu', (t) => {
  const a = (...rest) => problems({ 'a/README.md': page('a', ...rest) })
  t.alike(a('## Usage', menu('b/')), ['a/README.md: links: ## Links is not its first section'])
  t.alike(a(menu('b/', 'c/')), ['a/README.md: links: c/: nothing there'])
  t.alike(a(menu('b/', '../')), ['a/README.md: links: ../: not a page below'], 'an ancestor')
  t.alike(a(menu('b/', '../deep/er/')), ['a/README.md: links: ../deep/er/: not a page below'], 'a page beside it')
  t.alike(a(menu('b/', 'b/README.md')), ['a/README.md: links: b/README.md: linked twice'])
  t.alike(problems({ 'a/b/README.md': page('b', '## Links\n\nNone.') }), ['a/b/README.md: links: ## Links without a link'])
  t.alike(a(menu('b/', 'b/c/d/')).concat(problems({ 'a/README.md': page('a', menu('b/', 'b/c/d/')), 'a/b/README.md': page('b', menu('c/d/')), 'a/b/c/d/README.md': page('d') })), ['a/README.md: links: b/c/d/: nothing there', 'a/README.md: links: b/c/d/: passes over a/b/README.md'], 'a jump link')
  const loose = ['a/README.md: links: links, not a menu (## Links)', 'a/b/README.md: reached: no menu leads to it']
  t.alike(a('It has [b](b/).'), loose)
  t.alike(a('It has [`b`](b/ "b").'), loose, 'its name in code, a title')
  t.alike(a('It has `[b](b/)`.', '```\n[b](b/)\n```', '## Usage\n\n```\n[b](b/)\n```'), loose.slice(1), 'in inline code, in a code block: no link')
})

// A link to the page above in every form but the one.
const OTHER = ['Also [up](../).', '- See [up](../)', '- **[up](../)**: Up.', '- [up](../ "t")', '1. [up](../)', '+ [up](../)', '* [up](../)', '  - [up](../)', '- [up](../) Up.', '- <a href="../">up</a>', '- <https://up.org>']

test('one form: in ## Links and ## See also a link a line of its own; any other form, or a second section, a problem', (t) => {
  const a = links => problems({ 'a/README.md': page('a', links) })
  const b = links => problems({ 'a/b/README.md': page('b', links) })
  const how = seeAlso('../../howto/p/one/')
  for (const line of OTHER) {
    t.alike(a(`${menu('b/')}\n${line}`), [`a/README.md: links: a link in another form: ${line.trim()}`], `Links: ${line}`)
    t.alike(b(`${how}\n${line}`), [`a/b/README.md: see-also: a link in another form: ${line.trim()}`], `See also: ${line}`)
  }
  t.alike(a('## Links\n\n- [b](b/): What b is, [up](../).'), ['a/README.md: links: a link in another form: - [b](b/): What b is, [up](../).'], 'Links: a second link on a good line')
  t.alike(b(`${how} [up](../)`), ['a/b/README.md: see-also: a link in another form: - [how](../../howto/p/one/): How. [up](../)'], 'See also: a second link on a good line')
  t.alike(a('## Links\n\n- [b](b/): What `[b](b/)` and ``a ` [b](b/)`` are.\n\n```\n+ [up](../)\n```'), [], 'in inline code, in a code block: no link')
  t.alike(problems({ 'a/README.md': page('a', menu('b/'), menu('b/')) }), ['a/README.md: links: a second ## Links'])
  t.alike(problems({ 'a/b/README.md': page('b', how, how) }), ['a/b/README.md: see-also: ## See also is not its last section', 'a/b/README.md: see-also: a second ## See also'])
})

test('reached: a menu leads to every page from README.md, said on its own page; a carried module without a page, on modules/README.md', (t) => {
  t.alike(problems({ 'c/README.md': page('c', menu('d/')), 'c/d/README.md': page('d') }), ['c/README.md: reached: no menu leads to it', 'c/d/README.md: reached: no menu leads to it'])
  t.alike(problems({ 'modules/org/n/index.js': '' }), ['modules/README.md: reached: org/n: no README.md'])
})

test('included: the package\'s list but itself, in deploy order; a list that cannot be read, said', (t) => {
  const list = '{ "packages": ["org/base-x", "org/base-y", "org/base-p"] }'
  const included = (...names) => top(`## Included packages\n\n${names.map(n => `- [${n}](../${n}/)`).join('\n')}`)
  t.alike(problems({ [LIST]: list, 'README.md': included('base-x', 'base-y') }), [])
  t.alike(problems({ [LIST]: '{ "packages": ["org/base-p"] }' }), [], 'itself alone: no section')
  t.alike(problems({ [LIST]: list }), ['README.md: included: no ## Included packages: its list has 2'])
  t.alike(problems({ [LIST]: list, 'README.md': included('base-y', 'base-x') }), ['README.md: included: not its list, in deploy order: base-y, base-x'])
  t.alike(problems({ 'README.md': included('base-x') }), ['README.md: included: not its list, in deploy order: base-x'], 'no list')
  t.alike(problems({ [LIST]: '{ "packages": 1 }' }), [`README.md: included: ${LIST}: packages, not a list`])
  t.ok(problems({ [LIST]: '{' })[0]?.startsWith(`README.md: included: ${LIST}: `), 'not JSON')
})

test('see-also: the last section, each link to a how-to that is there; none on a page under modules/', (t) => {
  const b = (...rest) => problems({ 'a/b/README.md': page('b', ...rest) })
  t.alike(b(seeAlso('../../howto/p/one/'), '## Usage'), ['a/b/README.md: see-also: ## See also is not its last section'])
  t.alike(b(seeAlso('../../howto/p/three/')), ['a/b/README.md: see-also: ../../howto/p/three/: nothing there'])
  t.alike(b(seeAlso('../../deep/er/', '../', '../../howto/', '../../howto/p/')), ['../../deep/er/', '../', '../../howto/', '../../howto/p/'].map(to => `a/b/README.md: see-also: ${to}: not a how-to`), 'a page with none below it, one with, howto/ itself, a package\'s folder of them')
  const none = { 'howto/README.md': page('howto'), 'howto/p/README.md': null, 'howto/p/one/README.md': null, 'howto/p/two/README.md': null, 'a/README.md': page('a', menu('b/')) }
  t.alike(problems({ ...none, 'README.md': top(seeAlso('howto/')) }), ['README.md: see-also: howto/: not a how-to'], 'howto/ itself, none below it')
  t.alike(b('## See also\n\nNone.'), ['a/b/README.md: see-also: ## See also without a link'])
  t.alike(problems({ 'modules/org/m/README.md': page('m', seeAlso('../../../howto/p/one/')) }), ['modules/org/m/README.md: see-also: ## See also on a page under modules/'])
})

test('report: no link to a report file', (t) => {
  const b = line => problems({ 'a/b/README.md': page('b', line) })
  t.alike(b('Its page: [test-reports](../../test-reports/README.md), `[full](../../test-reports/full/full.md)`.\n\n```\n[full](../../test-reports/full/full.md)\n```'), [], 'the folder\'s page; a link in code')
  t.alike(b('It passed: [md](../../test-reports/full/full.md), [`json`](../../test-reports/full/full.json).'), ['a/b/README.md: report: ../../test-reports/full/full.md', 'a/b/README.md: report: ../../test-reports/full/full.json'])
})

test('dormant: a marked page and every page below it not judged, a link to it still checked; judged again once the mark is gone', (t) => {
  const bad = { 'a/b/README.md': '# b\n\nWhat b is\n' }
  const marked = page('a', menu('b/', 'gone/'), '- **Known issue**: dormant.')
  const files = filesFrom({ ...good, ...bad, 'a/README.md': marked })
  t.alike(checkPages(files).filter(c => c.dormant), [{ page: 'a/README.md', dormant: true, problems: [] }, { page: 'a/b/README.md', dormant: true, problems: [] }], 'covered, without problems')
  t.alike(problems({ ...bad, 'a/README.md': marked }), [], 'neither failing')
  t.alike(['a/README.md', 'a/b/README.md', 'a/b', 'README.md', 'deep/er', ''].map(p => dormantAt(files, p)), [true, true, true, false, false, false], 'by path, a page\'s or a folder\'s')
  t.alike(problems({ 'a/README.md': marked, 'deep/er/README.md': page('er', menu('../../a/')) }), ['deep/er/README.md: links: ../../a/: not a page below'], 'a link to it, said on the page that has it')
  t.alike(problems({ ...bad, 'a/README.md': marked.replace('- **Known issue**: dormant.', '') }), ['a/README.md: links: gone/: nothing there', 'a/b/README.md: oneliner: not one sentence: "What b is"'], 'the mark gone')
})

test('a link\'s target: the page it leads to, a folder\'s or a file\'s, there or not', (t) => {
  t.alike([targetOf('README.md', 'a/'), targetOf('a/b/README.md', '../../howto/p/x'), targetOf('a/README.md', '../b.md'), targetOf('a/README.md', '../')], ['a/README.md', 'howto/p/x/README.md', 'b.md', 'README.md'])
})
