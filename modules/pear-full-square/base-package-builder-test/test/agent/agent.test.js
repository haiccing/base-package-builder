// internal/agent, on a stand-in claude, a script the test writes in a
// scratch folder: the PATH set to find it and put back; its arguments and
// what it is given on its standard input kept; its working folder said, the
// temporary folder set to one of the test's and put back. Removed after.
import test, { hook } from 'brittle'
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, realpathSync, existsSync, rmSync, chmodSync } from 'bare-fs'
import { join, relative } from 'bare-path'
import os from 'bare-os'
import { agentOf, ask } from '../../internal/agent/index.js'
import { put } from '../stand-in.js'

const top = mkdtempSync(join(os.tmpdir(), 'test-agent-'))
const script = (dir, body, mode = 0o755) => { put(top, `${dir}/claude`, `#!/bin/sh\n${body}\n`); chmodSync(join(top, dir, 'claude'), mode); return join(top, dir, 'claude') }

test('found: the first claude on the PATH, a file; none, null', (t) => {
  const first = script('first', 'exit 0')
  script('second', 'exit 0')
  mkdirSync(join(top, 'folder', 'claude'), { recursive: true })
  mkdirSync(join(top, 'empty'))
  const PATH = os.getEnv('PATH')
  const on = dirs => { os.setEnv('PATH', dirs.map(d => join(top, d)).join(':')); return agentOf() }
  const found = [on(['empty', 'folder', 'first', 'second']), on(['empty', 'folder'])]
  os.setEnv('PATH', PATH)
  t.is(found[0], first, 'the first, a folder of the name passed over')
  t.is(found[1], null, 'none: null')
})

test('asked: claude -p, the request on its standard input, longer than an argument may be; its answer returned', async (t) => {
  const agent = script('asked', `echo "$#:$1" > "${top}/args"\ncat > "${top}/stdin"\necho 'Its answer.'`)
  const request = 'A line, é.\n'.repeat(40000)
  t.alike(await ask(agent, request), { ok: true, answer: 'Its answer.\n', why: '' }, 'its answer')
  t.is(readFileSync(join(top, 'args'), 'utf8'), '1:-p\n', '-p alone its argument')
  t.ok(readFileSync(join(top, 'stdin'), 'utf8') === request, `the request whole, ${Buffer.byteLength(request)} bytes`)
})

test('failed: exit not 0, its last words, whichever stream it said them on; one that does not run, why', async (t) => {
  const failing = body => ask(script('failing', `cat > /dev/null\n${body}`), 'a request')
  let r = await failing('echo part\necho first >&2\necho \'Not logged in\' >&2\nexit 1')
  t.alike([r.ok, r.why], [false, 'Not logged in'], 'its standard error\'s last line')
  r = await failing('echo \'Credit too low\'\nexit 1')
  t.alike([r.ok, r.why], [false, 'Credit too low'], 'its standard output\'s, where it has none')
  r = await ask(script('unread', 'echo \'No access\' >&2\nexit 1'), 'A line.\n'.repeat(100000))
  t.alike([r.ok, r.why], [false, 'No access'], 'ended before it read its request: the same')
  r = await failing('exit 3')
  t.alike([r.ok, r.why], [false, 'exit 3'], 'silent: its exit')
  r = await ask(script('not-run', 'exit 0', 0o644), 'a request')
  t.absent(r.ok, 'not run: not ok')
  t.ok(r.why, `why: ${r.why}`)
})

test('in an empty folder: under the temporary folder, not the run\'s, made for the call, gone after it, answered, failed or not started', async (t) => {
  const tmp = join(top, 'tmp')
  mkdirSync(tmp)
  const had = os.hasEnv('TMPDIR') ? os.getEnv('TMPDIR') : null
  os.setEnv('TMPDIR', tmp)
  try {
    // its folder, how many are in it, then a file left there
    const SAYS = 'cat > /dev/null\npwd -P\nls -A | wc -l\necho left > left'
    const folders = []
    for (const [what, exit, ok] of [['answered', 0, true], ['failed', 1, false]]) {
      const r = await ask(script('says', `${SAYS}\nexit ${exit}`), 'a request')
      const [folder, held] = r.answer.trim().split('\n').map(l => l.trim())
      folders.push(folder)
      t.alike([r.ok, held], [ok, '0'], `${what}: nothing in it`)
      t.ok(folder.startsWith(`${realpathSync(tmp)}/`), `${what}: under the temporary folder, not the run's`)
      t.alike([existsSync(folder), readdirSync(tmp)], [false, []], `${what}: gone after, what it left too`)
    }
    t.not(folders[0], folders[1], 'one a call')
    const r = await ask(script('not-started', 'exit 0', 0o644), 'a request')
    t.alike([r.ok, readdirSync(tmp)], [false, []], 'not started: gone too')
    const found = relative(os.cwd(), script('says', SAYS))
    t.ok((await ask(found, 'a request')).ok, 'an agent by a relative path: the run\'s folder\'s, started')
  } finally { had === null ? os.unsetEnv('TMPDIR') : os.setEnv('TMPDIR', had) }
})

hook('the scratch folder removed', () => { rmSync(top, { recursive: true, force: true }) })
