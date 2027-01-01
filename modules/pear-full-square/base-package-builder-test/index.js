// base-package-builder-test: the builder's tests as data, its methods,
// exported (README.md beside it; lib/README.md, a line a file).
//   external/         the handlers, fn(exec, form): the test protocol's,
//                     run (test/run), runBag (test/run-bag) and
//                     runChanged (test/run-changed); and those a
//                     test's record names: script, byAgent, units
//   internal/agent/   the agent on the machine found and asked, agentOf
//                     and ask, base-package-builder's package/see-also too
//   lib/run.js        the run: the bags and records, the units each its own
//                     process, the report written; unit, a unit's process
//   lib/report.js     the report rendered to read, a failure's line
export { run } from './external/run/index.js'
export { runBag } from './external/run-bag/index.js'
export { runChanged } from './external/run-changed/index.js'
export { script } from './external/script/index.js'
export { byAgent } from './external/by-agent/index.js'
export { units } from './external/units/index.js'
export { agentOf, ask } from './internal/agent/index.js'
export { unit, summary } from './lib/run.js'
export { render, failureLine } from './lib/report.js'
