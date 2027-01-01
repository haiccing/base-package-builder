# test/by-agent/

The tests of `by-agent`: a rule judged, a call a page, by a stand-in `claude` first on the PATH.

## Tests

- **a pass**: every page its menus reach judged, one call each, a test each, its verdict its assert; its examples given; those under modules/ apart.
- **the examples first**: in order, the good ones then the bad, by their numbers; the others given and not itself, its name and its answer not told.
- **a wrong verdict on an example, or none**: a failure, the pages judged all the same.
- **a verdict**: the last line, `PASS` alone or `FAIL: <why>`; any other none, a failure, on a page, a good example and a bad one.
- **linked pages**: with `linked`, each page its See also leads to given after it, under its path; a page without a See also not judged; an example given as it is; none given without the input's ask.
- **pages given**: those alone judged, the examples not; a dormant one, or one under modules/, not.
- **several at once**: more than one call under way, never more than the fixed number, the results in the pages' order whichever ends first.
- **none to judge**: no page with a See also, or each dormant, a pass, said, nothing asked, without claude too.
- **dormant**: a page the mark covers, its own or one above it, not judged, its failure none; judged once the mark is gone.
- **a failure**: its verdict FAIL, its why the assert's; no verdict, its answer; the agent failing, its last words.
- **an override**: a known issue on the page naming the rule with its bag, `<bag>/<rule>`, turns its failure into a pass, said as overridden; the rule's name alone, another bag's, a longer one or its record's path, none.
- **skipped without claude**: the rule's test skipped, not failed.
- **its input refused**: its request, its examples, its record's path; a dry run, the examples and the pages said, nothing asked, through `test/run` beneath its unit.
