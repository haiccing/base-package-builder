// agent: the agent on the machine found, a request put to it (README.md
// beside it), one call of claude -p. The request on its standard input, not
// an argument: an argument's length is limited, a package's pages are not;
// so spawn, bare-subprocess's spawnSync never closing the input it is given.
// Its working folder an empty one, made for the call and removed after it.
import os from 'bare-os'
import { existsSync, statSync, mkdtempSync, rmSync } from 'bare-fs'
import { spawn } from 'bare-subprocess'
import { join, resolve } from 'bare-path'

const NAME = 'claude'

// The first claude on the PATH, a file; null: none.
export function agentOf () {
  const dirs = os.hasEnv('PATH') ? os.getEnv('PATH').split(':').filter(Boolean) : []
  return dirs.map(d => join(d, NAME)).find(p => existsSync(p) && statSync(p).isFile()) ?? null
}

// What a run that failed says last: its standard error's last line, its
// standard output's where it has none, how it ended where neither.
function lastWords (code, signal, out, err) {
  const last = text => text.trim().split('\n').at(-1).trim()
  return last(err) || last(out) || (signal ? `ended by ${signal}` : `exit ${code}`)
}

// The agent run to its end in a folder. -> { code, signal, out, err }
function run (agent, request, cwd) {
  return new Promise(done => {
    const child = spawn(agent, ['-p'], { cwd, stdio: ['pipe', 'pipe', 'pipe'] })
    const kept = stream => { const parts = []; stream.on('data', d => { parts.push(d) }); return () => Buffer.concat(parts).toString() }
    const out = kept(child.stdout)
    const err = kept(child.stderr)
    // an agent ending before it read its request: how it ended says why
    child.stdin.on('error', () => {})
    child.on('close', (code, signal) => done({ code, signal, out: out(), err: err() }))
    child.stdin.end(request)
  })
}

// The agent run in an empty folder, removed however it ended; its path made
// absolute, one found by a relative PATH being the caller's folder's.
async function runApart (agent, request) {
  const folder = mkdtempSync(join(os.tmpdir(), 'agent-'))
  try { return await run(resolve(agent), request, folder) } finally { rmSync(folder, { recursive: true, force: true }) }
}

// A request put to the agent. -> { ok, answer, why }
export async function ask (agent, request) {
  try {
    const { code, signal, out, err } = await runApart(agent, request)
    const ok = code === 0
    return { ok, answer: out, why: ok ? '' : lastWords(code, signal, out, err) }
  } catch (err) { return { ok: false, answer: '', why: err.message } } // catch: it did not run, said
}
