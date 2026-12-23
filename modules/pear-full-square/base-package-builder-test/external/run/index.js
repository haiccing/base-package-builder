// run: test/run <URI>, the tests a path selects run, a bag or a test, its
// report the answer (README.md beside it; lib/run.js, the run).
//   <family>/atomic/<bag>          a bag: each of its records
//   <family>/atomic/<bag>/<test>   a test: its record
// Its report test-reports/<URI>/, written by the run. A path that selects
// nothing refused, thrown. A dry run: its units, nothing run, nothing
// written, a refusal's report neither.
import { filesOf, unitsOfPath, answerOf, refused } from '../../lib/run.js'

const USAGE = 'usage: test/run <family>/atomic/<bag>[/<test>]'

export async function run (exec, { args, flags }) {
  const [uri] = args
  const dry = flags['dry-run'] === true
  const f = await filesOf()
  const units = await exec.step('read', u => `${uri}: ${u?.length ?? 0} units.`, () => unitsOfPath(f, uri))
  if (!units) await refused(uri, `Refused: test/run ${uri ?? ''}, no such bag or test (${USAGE}).`, dry)
  return answerOf(exec, `test/run ${uri}`, uri, units, dry)
}
