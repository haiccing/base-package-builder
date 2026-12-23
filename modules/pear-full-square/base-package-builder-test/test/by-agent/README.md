# test/by-agent/

The tests of `by-agent`: a rule judged a page at a time, by a stand-in `claude` first on the PATH.

## Tests

- **a pass**: every page its menus reach judged, one call each, a test each, its verdict its assert; its examples given; those under modules/ apart.
- **a failure**: its verdict FAIL, its why the assert's.
- **an override**: a known issue on the page naming the rule turns its failure into a pass, said as overridden.
- **skipped without claude**: the rule's test skipped, not failed.
- **its input refused**: its request, its examples, its record's path; a dry run, the pages said, nothing asked.
