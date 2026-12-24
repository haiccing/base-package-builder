// external/by-agent, a test's handler, on a stand-in package (stand-in.js)
// with pages of its own, two records, a rule on a page and one on its
// links, and their examples; a stand-in claude, a script first on the PATH
// answering a fixed verdict by what it is given to judge on its standard
// input, below its heading (FAIL where that says it breaks the rule, no
// verdict where it is mute, the line it is told to say, PASS otherwise; failing where it says so),
// each request it is given kept. Its unit run in its own process, bare
// main.js /test/<record path>: a pass, the examples first, a wrong verdict
// on one, a failure, linked pages, none to judge, an override, skipped
// without claude; its input refused; a dry run. Removed after.
import test, { hook } from 'brittle'
import { rmSync, readFileSync, existsSync, mkdirSync, chmodSync } from 'bare-fs'
import { join } from 'bare-path'
import os from 'bare-os'
import { byAgent } from '../../index.js'
import { standIn, put, indexed, main, answerOf, standInExec } from '../stand-in.js'

const { top, pkg } = await standIn('test-by-agent-')
const RECORD = 'stand-in/atomic/documentation-rules/what-and-why'
const LINKED = 'stand-in/atomic/see-also-rules/see-also'
const REQUEST = 'Does this page say what and why?'
const handler = 'pear-full-square/base-package-builder-test/byAgent'
put(pkg, `test/${RECORD}.json`, { handler, input: { request: REQUEST, examples: 'examples' } })
put(pkg, `test/${LINKED}.json`, { handler, input: { request: 'Is each link needed?', examples: 'examples', linked: true } })
// A bag's examples, each its text; the first's by number, not by name.
const example = (bag, name, text) => put(pkg, `test/stand-in/atomic/${bag}/examples/${name}.md`, text)
const EXAMPLES = { 'good-1': '# one\n\nWhat and why.\n', 'good-2': '# two\n\nWhy and what.\n', 'good-10': '# ten\n\nWhat, then why.\n', 'bad-1': '# three\n\nBREAKS: how, step by step.\n', 'bad-2': '# four\n\nBREAKS: how, copied out.\n' }
const examples = (changed = {}) => { for (const [name, text] of Object.entries({ ...EXAMPLES, ...changed })) example('documentation-rules', name, text) }
examples()
example('see-also-rules', 'good-1', '# five\n\nA page.\n\n=== howto/p/z/README.md\n\n# z\n')
example('see-also-rules', 'bad-1', '# six\n\nBREAKS\n\n=== howto/p/z/README.md\n\n# z\n')
indexed(pkg)
// Its pages, reached by their menus from its README.md: docs/ and docs/deep/;
// a jump link into modules/, not judged; a folder with a page no menu reaches, not judged.
const page = (p, text) => put(pkg, p, text)
const pages = (docs, deep) => {
  page('README.md', '# stand-in\n\nA stand-in.\n\n## Links\n\n- [docs](docs/): Its docs.\n- [module](modules/pear-full-square/base-package-builder-test/)\n')
  page('docs/README.md', `# docs\n\n${docs}\n\n## Links\n\n- [deep](deep/): Deeper.\n`)
  page('docs/deep/README.md', `# deep\n\n${deep}\n`)
  page('unreached/README.md', '# unreached\n\nNo menu reaches it. BREAKS\n')
}

// The stand-in claude: bin/claude, first on the PATH; each request kept in
// asked/, a file each; its verdict on what is below the last heading.
const bin = join(top, 'bin')
const asked = join(top, 'asked')
mkdirSync(asked, { recursive: true })
put(top, 'bin/claude', `#!/bin/sh
n=$(ls "${asked}" | wc -l)
cat > "${asked}/$n"
judged() { sed -n '/^The page to judge/,$p' "${asked}/$n" | grep -q "$1"; }
if judged '^FAILS'; then echo 'Not logged in' >&2; exit 1; fi
if judged '^MUTE'; then echo 'FAILURE to tell.'
elif judged '^SAYS '; then sed -n '/^The page to judge/,$s/^SAYS //p' "${asked}/$n"
elif judged '^BREAKS'; then echo 'Thinking.'; echo 'FAIL: it breaks the rule'
else echo 'PASS'; fi
`)
chmodSync(join(bin, 'claude'), 0o755)
const PATH = os.hasEnv('PATH') ? os.getEnv('PATH') : ''
const run = (path = `${bin}:${PATH}`, record = RECORD) => main(pkg, [`/test/${record}`], { env: { PATH: path } })
const requests = () => { const out = []; for (let n = 0; existsSync(join(asked, String(n))); n++) out.push(readFileSync(join(asked, String(n)), 'utf8')); rmSync(asked, { recursive: true, force: true }); mkdirSync(asked); return out }
// What a request gives to judge, below its heading, and its page, null an example's.
const HEADING = /^The page to judge(?:, (.*))?:$/m
const pageOf = s => s.match(HEADING)[1] ?? null
const judgedIn = s => s.slice(s.search(HEADING))
const pagesAsked = () => requests().map(pageOf).filter(Boolean)
const line = (r, text) => r.out.some(l => l.includes(text))

test('a pass: every page its menus reach judged, one call each, a test each, its verdict its assert; its examples given; those under modules/ apart', async (t) => {
  pages('What and why.', 'What and why, deeper.')
  const r = await run()
  t.is(r.code, 0, 'exit 0')
  t.ok(r.out.includes('# tests = 8/8 pass'), 'a test an example, five, and a page: README.md, docs/, docs/deep/')
  const all = requests()
  t.is(all.length, 8, 'one call each')
  const said = all.filter(pageOf)
  t.alike(said.map(pageOf), ['README.md', 'docs/README.md', 'docs/deep/README.md'], 'the pages its menus reach; modules/ and a page no menu reaches not judged')
  t.ok(said.every(s => s.startsWith(REQUEST)), 'the rule\'s request first')
  t.ok(said.every(s => Object.values(EXAMPLES).every(e => s.includes(e))), 'its good and bad examples given')
  t.absent(said.some(s => s.includes('=== ')), 'no linked page, its input not asking')
})

test('the examples first: in order, the good ones then the bad, by their numbers; the others given and not itself, its name and its answer not told', async (t) => {
  pages('What and why.', 'What and why, deeper.')
  const r = await run()
  const order = ['good-1', 'good-2', 'good-10', 'bad-1', 'bad-2']
  const titles = r.out.flatMap(l => l.match(/^ok \d+ - (.*?) #/)?.[1] ?? [])
  t.alike(titles, [...order.map(n => `example ${n}.md`), 'README.md', 'docs/README.md', 'docs/deep/README.md'], 'its tests: the examples in order, then the pages')
  const said = requests()
  for (const [i, name] of order.entries()) {
    const own = EXAMPLES[name]
    const given = said[i].slice(0, said[i].search(HEADING))
    t.is(judgedIn(said[i]).split('\n').slice(0, 1)[0], 'The page to judge:', `${name}: its heading without its name`)
    t.ok(judgedIn(said[i]).includes(own) && !given.includes(own), `${name}: to judge, not among the examples given`)
    t.alike([...given.matchAll(/^Example, (holding to|breaking) the rule:\n\n(# \w+)/gm)].map(m => [m[1], m[2]]), order.filter(n => n !== name).map(n => [n.startsWith('good') ? 'holding to' : 'breaking', EXAMPLES[n].split('\n')[0]]), `${name}: the others given, in order, each with its answer`)
    t.absent(/(good|bad)-\d/.test(said[i]), `${name}: no example named`)
  }
})

test('a wrong verdict on an example, or none, a failure, the pages judged all the same', async (t) => {
  pages('What and why.', 'What and why, deeper.')
  const failing = async changed => { examples(changed); const r = await run(); examples(); return [r, r.out.filter(l => /^not ok/.test(l)).length, pagesAsked().length] }
  let [r, failed, judged] = await failing({ 'good-2': 'BREAKS\n' })
  t.alike([r.code, failed, judged], [1, 1, 3], 'a good one judged to break the rule: failed, the pages judged')
  t.ok(line(r, 'what-and-why: good-2.md: it breaks the rule'), 'its why said')
  ;[r, failed] = await failing({ 'bad-1': 'What and why.\n' })
  t.alike([r.code, failed, line(r, 'what-and-why: bad-1.md: judged to hold, breaking the rule')], [1, 1, true], 'a bad one judged to hold: failed, said')
  ;[r, failed] = await failing({ 'good-1': 'MUTE\n', 'bad-1': 'MUTE\n' })
  t.alike([r.code, failed, line(r, 'what-and-why: bad-1.md: no verdict: FAILURE to tell.')], [1, 2, true], 'no verdict: failed, a bad one\'s too')
  ;[r, failed] = await failing({ 'bad-2': 'FAILS\n' })
  t.alike([r.code, failed, line(r, 'what-and-why: bad-2.md: no verdict: Not logged in')], [1, 1, true], 'the agent failing on a bad one: failed, its last words')
})

test('a verdict: the last line, PASS alone or FAIL: <why>; any other none, a failure, on a page, a good example and a bad one', async (t) => {
  // the answer's effect on each: [the page, the good example, the bad one] passed
  const said = async answer => {
    pages('What and why.', `SAYS ${answer}`)
    examples({ 'good-1': `SAYS ${answer}\n`, 'bad-1': `SAYS ${answer}\n` })
    const r = await run()
    requests()
    const passed = title => r.out.some(l => l.startsWith('ok ') && l.includes(` - ${title} `))
    return [[passed('docs/deep/README.md'), passed('example good-1.md'), passed('example bad-1.md')], r]
  }
  for (const none of ['PASS or FAIL: I cannot tell', 'PASS / FAIL', 'PASS, but the second link breaks the rule: FAIL', 'FAIL or PASS, I cannot tell', 'PASS: it holds', 'FAIL', 'FAIL:', 'The verdict is PASS']) {
    const [passed, r] = await said(none)
    t.alike([r.code, passed], [1, [false, false, false]], `${none}: none, a failure on each`)
    t.ok(line(r, `what-and-why: bad-1.md: no verdict: ${none}`), 'said')
  }
  for (const pass of ['PASS', 'PASS.']) t.alike((await said(pass))[0], [true, true, false], `${pass}: holds`)
  const [passed, r] = await said('FAIL: it does not PASS the rule')
  t.alike([passed, line(r, 'what-and-why: it does not PASS the rule')], [[false, false, true], true], 'a why naming PASS: FAIL')
  examples()
})

const linkedPages = (docs = '') => {
  pages(`What and why.${docs}`, 'What and why, deeper.')
  page('howto/p/x/README.md', '# x\n\nThe how-to x.\n')
  page('howto/p/y/README.md', '# y\n\nThe how-to y.\n\n## Known issues\n\n- **Known issue**: dormant.\n')
}
// docs/ with a See also: its own section after its menu, the last
const withSeeAlso = (...lines) => put(pkg, 'docs/README.md', `# docs\n\nWhat and why.\n\n## Links\n\n- [deep](deep/): Deeper.\n\n## See also\n\n${lines.join('\n')}\n`)

test('linked pages: with linked, each page its See also leads to given after it, under its path; a page without a See also not judged; an example given as it is', async (t) => {
  linkedPages()
  withSeeAlso('- [x](../howto/p/x/): X.', '- [y](../howto/p/y/): Y.')
  let r = await run(undefined, LINKED)
  t.alike([r.code, r.out.includes('# tests = 3/3 pass')], [0, true], 'two examples, one page')
  const said = requests()
  t.alike(said.map(pageOf), [null, null, 'docs/README.md'], 'the page with a See also alone judged, after the examples')
  const own = readFileSync(join(pkg, 'docs/README.md'), 'utf8')
  t.ok(judgedIn(said[2]).includes(`${own}\n=== howto/p/x/README.md\n\n# x\n\nThe how-to x.\n\n=== howto/p/y/README.md\n\n# y\n\nThe how-to y.\n`), 'the page, then each how-to, a dormant one too, under its path')
  t.ok(judgedIn(said[0]).includes('# five\n\nA page.\n\n=== howto/p/z/README.md\n\n# z\n'), 'an example: its page and its linked pages in one file')
  put(pkg, 'howto/p/x/README.md', '# x\n\nBREAKS\n')
  r = await run(undefined, LINKED)
  t.alike([r.code, line(r, 'not ok 1 - see-also: it breaks the rule')], [1, true], 'its verdict on what it links to')
  requests()
  r = await run()
  t.absent(requests().some(s => s.includes('=== ')), 'a rule whose input does not ask: none given')
  withSeeAlso('- [gone](../howto/p/gone/): Gone.')
  await run(undefined, LINKED)
  t.ok(requests().at(-1).includes('=== howto/p/gone/README.md\n\nNo page there.'), 'one not there: said to the agent')
})

test('none to judge: no page with a See also, or each dormant, a pass, said, nothing asked, without claude too', async (t) => {
  linkedPages()
  const empty = join(top, 'none')
  mkdirSync(empty, { recursive: true })
  const none = 'see-also: no page with a See also to judge, nothing asked.'
  let r = await run(undefined, LINKED)
  t.alike([r.code, line(r, `ok 1 - ${none}`), requests()], [0, true, []], 'no See also: passed, said')
  r = await run(empty, LINKED)
  t.alike([r.code, line(r, `ok 1 - ${none}`), line(r, '# SKIP')], [0, true, false], 'no claude: the same, not skipped')
  withSeeAlso('- [x](../howto/p/x/): X.')
  put(pkg, 'docs/README.md', readFileSync(join(pkg, 'docs/README.md'), 'utf8').replace('## See also', '## Known issues\n\n- **Known issue**: dormant.\n\n## See also'))
  r = await run(undefined, LINKED)
  t.alike([r.code, line(r, `ok 1 - ${none}`), requests()], [0, true, []], 'its one page with a See also dormant: the same')
  withSeeAlso('- [x](../howto/p/x/): X.')
  t.is(answerOf(await main(pkg, ['test/run', LINKED, '--dry-run'])).message.split('\n')[2], '  Dry run: see-also, 2 examples and 1 page to judge, nothing asked.', 'one page: 1 page')
  linkedPages()
  const dry = answerOf(await main(pkg, ['test/run', LINKED, '--dry-run'])).message.split('\n')
  t.is(dry[2], '  Dry run: see-also, no page with a See also to judge, nothing asked.', 'a dry run: said')
})

test('dormant: a page the mark covers, its own or one above it, not judged; judged once the mark is gone', async (t) => {
  const mark = '\n\n## Known issues\n\n- **Known issue**: dormant.'
  pages(`What and why.${mark}`, 'BREAKS: how, step by step.')
  let r = await run()
  t.is(r.code, 0, 'the page below the mark breaking the rule: exit 0')
  t.alike(pagesAsked(), ['README.md'], 'neither the marked page nor the one below it asked')
  pages('What and why.', `BREAKS: how, step by step.${mark}`)
  r = await run()
  t.alike([r.code, pagesAsked()], [0, ['README.md', 'docs/README.md']], 'its own mark: itself alone left out')
  pages('What and why.', 'BREAKS: how, step by step.')
  r = await run()
  t.alike([r.code, pagesAsked()], [1, ['README.md', 'docs/README.md', 'docs/deep/README.md']], 'the mark gone: judged, failed')
})

test('a failure: its verdict FAIL, its why the assert\'s; no verdict, its answer; the agent failing, its last words', async (t) => {
  pages('What and why.', 'BREAKS: how, step by step.')
  let r = await run()
  t.is(r.code, 1, 'exit 1')
  t.ok(r.out.includes('# tests = 7/8 pass'), 'that page\'s test failed')
  t.ok(r.out.some(l => l.includes('not ok 1 - what-and-why: it breaks the rule')), 'its why, named by the rule')
  pages('What and why.', 'FAILS')
  r = await run()
  t.is(r.code, 1, 'the agent failing: exit 1')
  t.ok(r.out.some(l => l.includes('not ok 1 - what-and-why: no verdict: Not logged in')), 'its last words said')
  pages('What and why.', 'MUTE')
  r = await run()
  t.alike([r.code, line(r, 'not ok 1 - what-and-why: no verdict: FAILURE to tell.')], [1, true], 'no verdict: exit 1, its answer said')
  requests()
})

test('an override: a known issue on the page naming the rule with its bag, <bag>/<rule>, turns its failure into a pass, said as overridden', async (t) => {
  pages('What and why.', 'BREAKS: how, step by step.\n\n## Known issues\n\n- **Known issue**: this page breaks `documentation-rules/what-and-why` until its code holds the detail.')
  let r = await run()
  t.is(r.code, 0, 'exit 0')
  t.ok(r.out.some(l => l.includes('ok 1 - what-and-why: overridden by its known issue: it breaks the rule')), 'said as overridden')
  pages('What and why.', 'BREAKS: how, step by step.\n\n## Known issues\n\n- **Known issue**: it breaks documentation-rules/what-and-why. Until later.')
  t.is((await run()).code, 0, 'a full stop ending its sentence after the name: overridden')
  const others = { 'the rule alone, the old form': 'this page breaks what-and-why.', 'another rule': 'another rule, not this one.', 'the rule in another bag': 'breaks see-also-rules/what-and-why.', 'a longer name': 'breaks documentation-rules/what-and-why-not.', 'a longer rule after a full stop': 'breaks documentation-rules/what-and-why.v2.', 'a longer bag': 'breaks x.documentation-rules/what-and-why.', 'its record\'s path': `breaks ${RECORD}.` }
  for (const [what, issue] of Object.entries(others)) {
    pages('What and why.', `BREAKS: how, step by step.\n\n## Known issues\n\n- **Known issue**: ${issue}`)
    r = await run()
    t.is(r.code, 1, `${what}: no override`)
  }
  requests()
})

test('skipped without claude: the rule\'s test skipped, not failed', async (t) => {
  pages('What and why.', 'BREAKS: how, step by step.')
  const empty = join(top, 'empty')
  mkdirSync(empty, { recursive: true })
  const r = await run(empty)
  t.is(r.code, 0, 'exit 0')
  t.ok(r.out.some(l => /^ok 1 - what-and-why # SKIP/.test(l)), 'its test skipped, brittle\'s # SKIP')
  t.alike(requests(), [], 'nothing asked')
})

test('its input refused: its request, its examples, its record\'s path; a dry run, the examples and the pages said, nothing asked', async (t) => {
  await t.exception(() => byAgent(standInExec(), { uri: [RECORD], input: { examples: 'examples' }, flags: {} }), /Refused: by-agent, its input \{ request, examples, linked \}/, 'no request: refused')
  await t.exception(() => byAgent(standInExec(), { uri: [RECORD], input: { request: 'r', examples: 'examples', linked: 'yes' }, flags: {} }), /Refused: by-agent/, 'linked not true or false: refused')
  await t.exception(() => byAgent(standInExec(), { input: { request: 'r', examples: 'examples' }, flags: {} }), /Refused: by-agent/, 'no record\'s path: refused')
  const said = (await byAgent(standInExec(), { uri: ['package-builder/atomic/documentation-rules/what-and-why'], input: { request: 'r', examples: 'examples' }, flags: { 'dry-run': true } })).split('\n')
  t.ok(/^Dry run: what-and-why, \d+ examples and \d+ pages to judge, nothing asked\.$/.test(said[0]), 'the outcome first, its rule named')
  const listed = said.filter(l => l.startsWith('Example: '))
  t.alike([listed[0], said.slice(1, listed.length + 1)], ['Example: good-1.md', listed], 'the examples first, a line each')
  const judged = said.slice(listed.length + 1)
  t.ok(judged.includes('Page: README.md') && judged.every(l => l.startsWith('Page: ') && !l.startsWith('Page: modules/')), 'a page a line, none under modules/')
  pages('What and why.', 'What and why, deeper.')
  const beneath = answerOf(await main(pkg, ['test/run', RECORD, '--dry-run'], { env: { PATH: `${bin}:${PATH}` } })).message.split('\n')
  t.alike(beneath.slice(1), [`Unit: ${RECORD}`, '  Dry run: what-and-why, 5 examples and 3 pages to judge, nothing asked.', ...['good-1', 'good-2', 'good-10', 'bad-1', 'bad-2'].map(n => `  Example: ${n}.md`), ...['README.md', 'docs/README.md', 'docs/deep/README.md'].map(p => `  Page: ${p}`)], 'through test/run: beneath its unit')
  t.alike(requests(), [], 'nothing asked, claude there')
})

hook('the scratch folder removed', () => { rmSync(top, { recursive: true, force: true }) })
