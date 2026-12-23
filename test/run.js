// The package's test runner, the builder's fixed runner, the same in every
// package, not generated (docs: test/README.md). A name or a URI, from this
// point the whole lifecycle, through the package's dispatcher (main.js,
// bundle/test <name or URI>, a standalone run: HAICC_BUILD set; each unit
// its own process, its results read from brittle's summary).
//   bare test/run.js [<name or URI>]   a composite by its name (build by
//       default), a bag or a test by its URI: each unit's lines on standard
//       error, the answer last (one line, { target, ok, message,
//       attachments }, the result its report), exit 0 passed, 1 failed, 2 refused
import os from '../modules/node_modules/bare-os/index.js'
import process from '../modules/node_modules/bare-process/index.js'
import { run } from '../main.js'

if (!os.hasEnv('HAICC_BUILD')) os.setEnv('HAICC_BUILD', '1')
const name = process.argv.slice(2).find(a => !a.startsWith('-')) ?? 'build'
const r = await run('bundle/test', { args: [name] })
console.log(JSON.stringify(r))
process.exit(r.refused ? 2 : r.ok ? 0 : 1)
