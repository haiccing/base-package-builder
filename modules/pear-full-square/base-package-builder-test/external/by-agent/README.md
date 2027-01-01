# by-agent

A test's handler: a rule put to an agent, a call a page, its verdicts the result.

## Function

- **Form**: `byAgent(exec, { input, uri, args, flags })`, `uri` the record's path, `input` a record's, where it is a test's handler.
- **Its input**: `{ request, examples, linked }`, the rule's question, its examples' folder in the bag, and, for a rule on links, `linked` true; the rule its record's name.
- **The agent**: `internal/agent/`'s, the request, the page and the examples given, its answer ending in a verdict line.
- **A verdict**: the last line, `PASS` alone or `FAIL: <why>`, nothing else on it; any other last line, both words in it among them, no verdict.
- **The examples apart**: `examples/good-<n>.md` and `bad-<n>.md` in the bag's folder, no `README.md`, so no page, linked nowhere.
- **The examples first**: each judged as a page is, in order, the good ones then the bad, the others given and not itself; a verdict that is not its name's a failure, and no verdict always one, so a rule its agent cannot tell is seen before its pages.
- **Linked pages**: with `linked`, each page its `## See also` leads to is given after the page, under a line `=== <path>`, one not there said so, its link the page check's to fail; an example of such a rule holds its page and its linked pages in one file, in that form.
- **Without a See also**: with `linked`, a page that has none is not judged; none left, the test passes, saying so.
- **A call a page**: every page of the package its menus reach, those under `modules/` apart, judged, one call each, a brittle test each, its verdict its assert.
- **Pages given**: in a changed run only the pages named in the unit's environment, `HAICC_CHANGED_PAGES`, are judged, the examples not.
- **Several at once**: a fixed number of calls run at a time, the results in the pages' order.
- **Dormant pages**: those the dormant mark covers (`internal/pages/`) not judged.
- **An override**: a `- **Known issue**: ...` line naming the rule with its bag, `<bag>/<rule>`, on the page judged turns its failure into a pass, said as overridden; the name whole, not a part of a longer one.
- **Skipped without `claude`**: no agent on the machine, the unit's test skipped, brittle's `# SKIP`, not failed.

## Boundary

- **Checked once**: its input, as its form says; refused otherwise.

## Dry run

- **Nothing asked**: the examples and the pages it would judge, a line each.

## Known issues

- **Known issue**: no model is named to `claude -p`, so a change of its default can change the verdicts.
- **Known issue**: with no `claude` on the machine the test is skipped, so a run can pass with nothing judged.
