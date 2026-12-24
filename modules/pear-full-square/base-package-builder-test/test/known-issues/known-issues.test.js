// internal/known-issues, the known issues within a package, on packages
// written for it.
import test from 'brittle'
import { knownIssuesOf } from '../../internal/known-issues/index.js'
import { filesFrom } from '../files-from.js'

const page = (...issues) => `# p\n\nWhat p is.\n\n## Known issues\n\n${issues.map(i => `- **Known issue**: ${i}`).join('\n')}\n`
const known = files => knownIssuesOf(filesFrom({ 'package.json': '{ "name": "base-p" }', ...files }))

test('collected: package.json\'s pending first, then each page\'s in path order, each in its own order; a line in a code block, and another list\'s, none', (t) => {
  t.alike(known({
    'b/README.md': page('z.', 'a.'),
    'a/c/README.md': page('deep.'),
    'README.md': '# p\n\nWhat p is.\n\n```\n- **Known issue**: in code.\n```\n\n- **Known**: not one.\n- **Known issue**: its own.\n',
    'package.json': '{ "name": "base-p", "pending": ["second.", "first."] }'
  }), [
    { page: 'package.json', issue: 'second.' }, { page: 'package.json', issue: 'first.' },
    { page: 'README.md', issue: 'its own.' }, { page: 'a/c/README.md', issue: 'deep.' },
    { page: 'b/README.md', issue: 'z.' }, { page: 'b/README.md', issue: 'a.' }
  ])
})

test('a dormant part: its mark an entry as any other, one for all it covers, the known issues below it collected too', (t) => {
  t.alike(known({ 'a/README.md': page('dormant.'), 'a/b/README.md': page('slow.'), 'a/c/README.md': '# c\n\nWhat c is.\n' }), [{ page: 'a/README.md', issue: 'dormant.' }, { page: 'a/b/README.md', issue: 'slow.' }])
})

test('not a module\'s: the pages under modules/ left out', (t) => {
  t.alike(known({ 'modules/README.md': page('x.'), 'modules/org/m/README.md': page('dormant.'), 'modules-guide/README.md': page('kept.') }), [{ page: 'modules-guide/README.md', issue: 'kept.' }])
})

test('none: a package without a known issue, pending there or not', (t) => {
  t.alike(known({ 'README.md': '# p\n\nWhat p is.\n' }), [])
  t.alike(known({ 'package.json': '{ "name": "base-p", "pending": [] }' }), [])
})

test('a pending that is not a list of texts refused, thrown, package.json named', (t) => {
  for (const pending of ['null', '"x"', '{}', '[1]']) t.exception(() => known({ 'package.json': `{ "name": "base-p", "pending": ${pending} }` }), /Refused: package\.json, its pending not a list of texts/, pending)
})
