// byAgent: a test's handler, a rule put to an agent, a page at a time, its
// verdicts the result (README.md beside it). Run in the unit's own process:
// every page of the package its menus reach from its README.md, those
// under modules/ apart, judged by claude -p, one call each, a brittle test
// each, its verdict its assert.
//   input      { request, examples }: the rule's question, and its
//              examples' folder in the bag (good-<n>.md, bad-<n>.md)
//   the rule   its record's name, the last segment of its path (form.uri)
//   a verdict  its answer's last line PASS, or FAIL: <why>; anything else
//              a failure, its answer's start said
//   overridden a failure on a page with a - **Known issue**: line naming
//              the rule: a pass, said as overridden
//   skipped    no claude on the PATH: one test, the rule's, skipped
// Its input checked once: refused, thrown. A dry run: the pages it would
// judge, said, nothing asked.
import test from 'brittle'
import os from 'bare-os'
import { spawnSync } from 'bare-subprocess'
import { join, dirname } from 'bare-path'
import { filesOf } from '../../lib/run.js'

// The agent: the first claude on the PATH, a file; null: none.
function agentOf (fs) {
  const dirs = os.hasEnv('PATH') ? os.getEnv('PATH').split(':').filter(Boolean) : []
  for (const d of dirs) if (fs.existsSync(join(d, 'claude')) && fs.statSync(join(d, 'claude')).isFile()) return join(d, 'claude')
  return null
}

// The pages its menus reach from its README.md, each its folder's path
// from the package's top ('' the top), those under modules/ apart: a menu's
// link, a folder's, `](<path>/)`, in its ## Links section.
function pagesOf (f) {
  const found = []
  const visit = dir => {
    const page = dir ? `${dir}/README.md` : 'README.md'
    if (found.includes(dir) || dir === 'modules' || dir.startsWith('modules/') || !f.has(page)) return
    found.push(dir)
    const links = f.read(page).split(/^## /m).find(s => s.startsWith('Links\n')) ?? ''
    for (const [, to] of links.matchAll(/\]\(([^)#]+?)\/?\)/g)) visit(join(dir, to).replace(/\/$/, '').replace(/^\.$/, ''))
  }
  visit('')
  return found.map(d => d ? `${d}/README.md` : 'README.md')
}

// The request put to the agent: the rule's question, its examples, the
// page, and the answer asked for.
const requestOf = (request, examples, page, text) => [
  request,
  '',
  ...examples.flatMap(e => [`Example, ${e.name.startsWith('good-') ? 'holding to the rule' : 'breaking the rule'} (${e.name}):`, '', e.text, '']),
  `The page to judge, ${page}:`,
  '',
  text,
  '',
  'Answer with one line, last: PASS if the page holds to the rule, or FAIL: <why> if it does not.'
].join('\n')

// Its verdict: the last line PASS or FAIL: <why>. -> { pass, why }
function verdictOf (answer) {
  const last = answer.trim().split('\n').map(l => l.trim()).filter(Boolean).at(-1) ?? ''
  if (/^PASS\b/.test(last)) return { pass: true, why: '' }
  const m = last.match(/^FAIL:?\s*(.*)$/)
  return { pass: false, why: m ? m[1] || 'failed, no why given' : `no verdict: ${answer.trim().slice(0, 120) || 'no answer'}` }
}

export async function byAgent (exec, { uri, input, flags }) {
  const fs = await import('bare-fs')
  const f = await filesOf()
  const record = uri?.[0]
  if (typeof record !== 'string' || typeof input?.request !== 'string' || typeof input?.examples !== 'string') throw new Error('Refused: by-agent, its input { request, examples }, its record\'s path its uri.')
  const rule = record.split('/').at(-1)
  const folder = `test/${dirname(record)}/${input.examples}`
  const examples = f.files(folder).filter(n => /^(good|bad)-\d+\.md$/.test(n)).map(name => ({ name, text: f.read(`${folder}/${name}`) }))
  const pages = await exec.step('pages', p => `${p.length} pages, ${examples.length} examples.`, () => pagesOf(f))
  if (flags['dry-run'] === true) return [`Dry run: ${rule}, ${pages.length} pages to judge, nothing asked.`, ...pages.map(p => `Page: ${p}`)].join('\n')
  const agent = agentOf(fs)
  if (!agent) {
    exec.log('warn', 'skipped', `${rule}: no claude on the PATH.`)
    test(rule, { skip: true }, () => {})
    return `Skipped: ${rule}, no claude on the PATH.`
  }
  // the rule's override: a known issue on the page naming it
  const overriding = new RegExp(`^- \\*\\*Known issue\\*\\*:.*\\b${rule.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'm')
  for (const page of pages) {
    test(page, (t) => {
      const text = f.read(page)
      const ran = spawnSync(agent, ['-p', requestOf(input.request, examples, page, text)], { stdio: ['ignore', 'pipe', 'pipe'] })
      const { pass, why } = verdictOf(ran.stdout?.toString() ?? '')
      if (pass) t.pass(`${rule}: holds`)
      else if (overriding.test(text)) t.pass(`${rule}: overridden by its known issue: ${why}`)
      else t.fail(`${rule}: ${why}`)
    })
  }
  return `Judged: ${rule}, ${pages.length} pages.`
}
