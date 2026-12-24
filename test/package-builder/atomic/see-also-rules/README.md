# test/package-builder/atomic/see-also-rules/

The package's See also links judged, a page at a time, by an agent other than the one that placed them.

## Tests

- **see-also**: each link of a page's `## See also` is one its reader needs; by an agent, its examples in `examples/`.

## see-also checks

- **The rule**: what `package/see-also` tells its agent, in the same words: a link only where one is highly confident that the page's reader needs that how-to, one how-to to another only where the second is needed to carry out the first. Changed there, changed here.
- **Its handler**: `by-agent`, a page at a time, the how-tos it links to given with it.
- **Not judged**: a page without a See also; a page the dormant mark covers, so the links on dormant pages are not reviewed.
- **Not seen**: a link that is missing; `package/see-also` run again shows it.

## Its run

- **In no composite**: until its test is stable, run on its own, `test/run-bag see-also-rules`.

## Its examples

- **good-<n>.md, bad-<n>.md**: a page, then each how-to it links to under a line `=== <path>`; the files no page of their own.
