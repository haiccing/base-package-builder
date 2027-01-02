# test/report/

The tests of `lib/report.js` and the run's reading of brittle's output: the report rendered, its failures read.

## Tests

- **render's footer read from content**: with it the pre-release's, naming <name>.json; without it a development run's.
- **render without content**: no Content row.
- **render's known issues**: a table by page, a `|` in one kept in its cell; none, or an older report without them, no section.
- **render with no unit**: passed, nothing run said; not passed, a name's that does not exist, not.
- **summary**: each failure a record, its test and its failed asserts with their actual and expected.
- **summary**: a test that died keeps its failed asserts; a passing test carries none on; a failed test with none of its own.
