// run: test/run <URI>, the tests a path selects run, a bag or a test, its
// report the answer (README.md beside it; lib/run.js, the run).
//   <family>/atomic/<bag>          a bag: each of its records
//   <family>/atomic/<bag>/<test>   a test: its record
// Its report test-reports/<URI>/, written by the run. A dormant bag not
// run, said. A path that selects nothing: no such bag or test, thrown; none
// given refused, thrown. A dry run: its units, their handlers' answers to one
// beneath, a dormant bag said, nothing run, nothing written, neither's report.
import { filesOf, unitsOfPath, answerOf, refused } from '../../lib/run.js'

const USAGE = 'usage: test/run <family>/atomic/<bag>[/<test>]'

export async function run (exec, { args, flags }) {
  const [uri] = args
  const dry = flags['dry-run'] === true
  const f = await filesOf()
  const selected = await exec.step('read', s => `${uri}: ${s?.units.length ?? 0} units.`, () => unitsOfPath(f, uri))
  if (!selected) await refused(uri, uri ? `No such bag or test: ${uri} (${USAGE}).` : `Refused: test/run needs a bag's or a test's path (${USAGE}).`, dry)
  return answerOf(exec, `test/run ${uri}`, uri, selected, dry)
}
