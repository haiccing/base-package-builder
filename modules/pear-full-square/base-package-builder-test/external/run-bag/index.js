// runBag: test/run-bag <name>, every bag of a name run, across the
// families, atomic and composite alike, test/bags.json its lookup, its
// report the answer (README.md beside it; lib/run.js, the run). Its report
// test-reports/<name>/, written by the run. A name with no bag refused,
// thrown, its report a failure. A dry run: its units, nothing run, nothing
// written, a refusal's report neither.
import { filesOf, bagsOf, unitsOfName, answerOf, refused } from '../../lib/run.js'

export async function runBag (exec, { args, flags }) {
  const [name] = args
  const dry = flags['dry-run'] === true
  const f = await filesOf()
  const bags = bagsOf(f)
  const units = await exec.step('read', u => `${name}: ${u?.length ?? 0} units.`, () => unitsOfName(f, name, bags))
  if (!units) await refused(name, name ? `Refused: test/run-bag ${name}, no such bag (test/run-bag takes ${Object.keys(bags).join(', ')}).` : `Refused: test/run-bag needs a bag's name: ${Object.keys(bags).join(', ')}.`, dry)
  return answerOf(exec, `test/run-bag ${name}`, name, units, dry)
}
