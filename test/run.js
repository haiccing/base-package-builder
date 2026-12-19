// The package's test runner, the builder's fixed generic runner, the same in
// every package, not generated (docs: test/README.md). A test set, from this
// point the whole lifecycle, through the package's dispatcher (main.js,
// bundle/test <set>, a standalone run: HAICC_BUILD set; each unit its own
// process, its results read from brittle's summary).
//   bare test/run.js [<set>]   a set (validate by default): each unit's lines
//       on standard error, the answer last (one line, { target, ok, message,
//       attachments }, the result its report), exit 0 passed, 1 failed, 2 refused
import os from '../modules/node_modules/bare-os/index.js'
import process from '../modules/node_modules/bare-process/index.js'
import { run } from '../main.js'

if (!os.hasEnv('HAICC_BUILD')) os.setEnv('HAICC_BUILD', '1')
const set = process.argv.slice(2).find(a => !a.startsWith('-')) ?? 'validate'
const r = await run('bundle/test', { args: [set] })
console.log(JSON.stringify(r))
process.exit(r.refused ? 2 : r.ok ? 0 : 1)
