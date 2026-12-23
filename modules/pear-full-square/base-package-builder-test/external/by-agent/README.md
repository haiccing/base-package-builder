# by-agent

A test's handler: a rule put to an agent, a page at a time, its verdicts the result.

## Function

- **Form**: `byAgent(exec, { input, uri, args, flags })`, `uri` the record's path, `input` a record's, where it is a test's handler.
- **Its input**: `{ request, examples }`, the rule's question and its examples' folder in the bag; the rule its record's name.
- **The agent**: `claude -p`, the request, the page and the examples given, its answer a verdict line, `PASS` or `FAIL: <why>`.
- **The examples apart**: `examples/good-<n>.md` and `bad-<n>.md` in the bag's folder, no `README.md`, so no page, linked nowhere.
- **A page at a time**: every page of the package its menus reach, those under `modules/` apart, judged, one call each, a brittle test each, its verdict its assert.
- **An override**: a `- **Known issue**: ...` line naming the rule, its record's name, on the page judged turns its failure into a pass, said as overridden.
- **Skipped without `claude`**: no agent on the machine, the unit's test skipped, brittle's `# SKIP`, not failed.

## Boundary

- **Checked once**: its input, as its form says; refused otherwise.

## Dry run

- **Nothing run**: what it would run, said.
