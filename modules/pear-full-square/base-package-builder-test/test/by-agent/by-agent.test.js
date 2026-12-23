// external/by-agent, a test's handler, on a stand-in package (stand-in.js)
// with pages of its own, a record and its examples; a stand-in claude, a
// script first on the PATH answering a fixed verdict by the page it is
// given (FAIL where the page says it breaks the rule, PASS otherwise),
// each request it is given kept. Its unit run in its own process, bare
// main.js /test/<record path>: a pass, a failure, an override, skipped
// without claude; its input refused; a dry run. Removed after.
import test, { hook } from 'brittle'
import { rmSync, readFileSync, existsSync, mkdirSync, chmodSync } from 'bare-fs'
import { join } from 'bare-path'
import os from 'bare-os'
import { byAgent } from '../../index.js'
import { standIn, put, indexed, main, standInExec } from '../stand-in.js'

const { top, pkg } = await standIn('test-by-agent-')
const RECORD = 'stand-in/atomic/documentation-rules/what-and-why'
put(pkg, `test/${RECORD}.json`, { handler: 'pear-full-square/base-package-builder-test/byAgent', input: { request: 'Does this page say what and why?', examples: 'examples' } })
put(pkg, 'test/stand-in/atomic/documentation-rules/examples/good-1.md', '# good\n\nWhat and why.\n')
put(pkg, 'test/stand-in/atomic/documentation-rules/examples/bad-1.md', '# bad\n\nHow, step by step.\n')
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
// asked/, a file each.
const bin = join(top, 'bin')
const asked = join(top, 'asked')
mkdirSync(asked, { recursive: true })
put(top, 'bin/claude', `#!/bin/sh\nn=$(ls "${asked}" | wc -l)\nprintf '%s' "$2" > "${asked}/$n"\nif printf '%s' "$2" | grep -q '^BREAKS'; then echo 'Thinking.'; echo 'FAIL: it breaks the rule'; else echo 'PASS'; fi\n`)
chmodSync(join(bin, 'claude'), 0o755)
const PATH = os.hasEnv('PATH') ? os.getEnv('PATH') : ''
const run = (path = `${bin}:${PATH}`) => main(pkg, [`/test/${RECORD}`], { env: { PATH: path } })
const requests = () => { const out = []; for (let n = 0; existsSync(join(asked, String(n))); n++) out.push(readFileSync(join(asked, String(n)), 'utf8')); rmSync(asked, { recursive: true, force: true }); mkdirSync(asked); return out }

test('a pass: every page its menus reach judged, one call each, a test each, its verdict its assert; its examples given; those under modules/ apart', async (t) => {
  pages('What and why.', 'What and why, deeper.')
  const r = await run()
  t.is(r.code, 0, 'exit 0')
  t.ok(r.out.includes('# tests = 3/3 pass'), 'a test a page: README.md, docs/, docs/deep/')
  const said = requests()
  t.is(said.length, 3, 'one call a page')
  t.ok(said.every(s => s.startsWith('Does this page say what and why?')), 'the rule\'s request first')
  t.ok(said.every(s => s.includes('How, step by step.') && s.includes('What and why.\n')), 'its good and bad examples given')
  t.ok(said.some(s => s.includes('The page to judge, docs/deep/README.md:')), 'a page reached through two menus')
  t.absent(said.some(s => s.includes('The page to judge, modules/') || s.includes('The page to judge, unreached/')), 'modules/ and a page no menu reaches: not judged')
})

test('a failure: its verdict FAIL, its why the assert\'s', async (t) => {
  pages('What and why.', 'BREAKS: how, step by step.')
  const r = await run()
  t.is(r.code, 1, 'exit 1')
  t.ok(r.out.includes('# tests = 2/3 pass'), 'that page\'s test failed')
  t.ok(r.out.some(l => l.includes('not ok 1 - what-and-why: it breaks the rule')), 'its why, named by the rule')
  requests()
})

test('an override: a known issue on the page naming the rule turns its failure into a pass, said as overridden', async (t) => {
  pages('What and why.', 'BREAKS: how, step by step.\n\n## Known issues\n\n- **Known issue**: this page breaks what-and-why until its code holds the detail.')
  let r = await run()
  t.is(r.code, 0, 'exit 0')
  t.ok(r.out.some(l => l.includes('ok 1 - what-and-why: overridden by its known issue: it breaks the rule')), 'said as overridden')
  pages('What and why.', 'BREAKS: how, step by step.\n\n## Known issues\n\n- **Known issue**: another rule, not this one.')
  r = await run()
  t.is(r.code, 1, 'a known issue naming another rule: no override')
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

test('its input refused: its request, its examples, its record\'s path; a dry run, the pages said, nothing asked', async (t) => {
  await t.exception(() => byAgent(standInExec(), { uri: [RECORD], input: { examples: 'examples' }, flags: {} }), /Refused: by-agent, its input \{ request, examples \}/, 'no request: refused')
  await t.exception(() => byAgent(standInExec(), { input: { request: 'r', examples: 'examples' }, flags: {} }), /Refused: by-agent/, 'no record\'s path: refused')
  const said = (await byAgent(standInExec(), { uri: ['package-builder/atomic/documentation-rules/what-and-why'], input: { request: 'r', examples: 'examples' }, flags: { 'dry-run': true } })).split('\n')
  t.ok(/^Dry run: what-and-why, \d+ pages to judge, nothing asked\.$/.test(said[0]), 'the outcome first, its rule named')
  t.ok(said.includes('Page: README.md') && said.slice(1).every(l => l.startsWith('Page: ') && !l.startsWith('Page: modules/')), 'a page a line, none under modules/')
})

hook('the scratch folder removed', () => { rmSync(top, { recursive: true, force: true }) })
