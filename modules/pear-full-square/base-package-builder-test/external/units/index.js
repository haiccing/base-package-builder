// units: a test's handler, each module the package carries run by its own
// unit tests, a unit a module (README.md beside it). Its unit, <record's
// path>/<org>/<module>, its args the module: its test/*/*.test.js loaded
// one after another in this process, brittle's report its result; the run
// (lib/run.js) gives the record a unit a module with tests. Its boundary
// checked once: the package's modules/ a folder, the module one with
// tests; refused, thrown. A dry run: the units it would run, said.
import { filesOf, modulesOf, testFilesOf, urlOf } from '../../lib/run.js'

export async function units (exec, { uri, args, flags }) {
  const f = await filesOf()
  if (!f.dirs('modules').length) throw new Error('Refused: units, the package has no modules/ folder.')
  const modules = modulesOf(f)
  if (flags['dry-run'] === true) {
    exec.log('info', 'dryRun', `${modules.length} modules.`)
    return [`Dry run: ${modules.length} units, a module each, nothing run.`, ...modules.map(m => `Unit: ${uri?.[0] ?? 'units'}/${m}`)].join('\n')
  }
  const [m] = args
  if (!modules.includes(m)) throw new Error(`Refused: units, ${m}: not a carried module with unit tests (${modules.join(', ')}).`)
  for (const file of testFilesOf(f, m)) await exec.step('load', `Loaded ${file}.`, () => import(urlOf(f, file)))
  return `Ran: ${m}'s unit tests.`
}
