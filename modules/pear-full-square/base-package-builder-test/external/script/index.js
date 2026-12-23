// script: a test's handler, its record's file run in the unit's own
// process, its brittle summary its result (README.md beside it). The file,
// a path from the package's top, imported where the package runs: its
// tests run as it loads. Its input checked once: { file }, a file the
// package has; refused, thrown. A dry run: the file, said, nothing run.
import { filesOf, urlOf } from '../../lib/run.js'

export async function script (exec, { input, flags }) {
  const f = await filesOf()
  const file = input?.file
  if (typeof file !== 'string' || !f.has(file)) throw new Error(`Refused: script, its input { file }, a file of the package: ${file}.`)
  if (flags['dry-run'] === true) {
    exec.log('info', 'dryRun', `${file}.`)
    return `Dry run: ${file} to run, nothing run.`
  }
  await exec.step('load', `Loaded ${file}.`, () => import(urlOf(f, file)))
  return `Ran: ${file}.`
}
