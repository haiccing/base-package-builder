# test/uri/

The tests of mycelium-uri's absolute URIs: validated, checked, parsed, formatted, joined and split.

## Tests

- **isSegment**: a segment accepted or refused by the rules.
- **validate**: canonical URIs pass unchanged.
- **validate**: accepted deviations are fixed.
- **validate**: broken rules throw.
- **validate**: star steps.
- **sameName**: a stored name matched to a canonical step whatever its case.
- **isUri**: canonical only.
- **parse**: a URI to its segments, anything not canonical thrown.
- **format**: segments to a URI.
- **join**: a URI joined with parts of one or more segments.
- **parent**: a URI's parent, the root's thrown.
- **split**: a URI split at its branch, no branch or an overlap thrown.
