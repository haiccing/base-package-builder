// The package's test runner, the builder's fixed runner, the same in every
// package, not generated (docs: test/README.md). A bag's name, from this
// point the whole lifecycle, through the package's dispatcher (main.js,
// test/run-bag <name>, a standalone run: HAICC_BUILD set; each unit its own
// process, its results read from brittle's summary).
//   bare test/run.js [<name>] [--dry-run] [--x=y]   every bag of the name
//       (build by default), its flags passed on to the request as the
//       command line gives them (--dry-run: its units, nothing run): each
//       unit's outcome on standard error, the answer last (one line, {
//       target, ok, message, attachments }, the result its report), exit 0
//       passed, 1 failed, or what does not exist answered so (a bag of no such
//       name, by test/run-bag; test/run-bag itself, by the dispatcher), 2
//       refused by the dispatcher (an entry not run standalone)
import os from '../modules/node_modules/bare-os/index.js'
import process from '../modules/node_modules/bare-process/index.js'
import { run } from '../main.js'

if (!os.hasEnv('HAICC_BUILD')) os.setEnv('HAICC_BUILD', '1')
const argv = process.argv.slice(2)
const name = argv.find(a => !a.startsWith('-')) ?? 'build'
const given = argv.filter(a => a.startsWith('--') && a !== '--dry-run')
const flags = Object.fromEntries(given.map(a => a.includes('=') ? [a.slice(2, a.indexOf('=')), a.slice(a.indexOf('=') + 1)] : [a.slice(2), true]))
const r = await run('test/run-bag', { args: [name], flags, dryRun: argv.includes('--dry-run') })
console.log(JSON.stringify(r))
process.exit(r.refused ? 2 : r.ok ? 0 : 1)
