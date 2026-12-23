# test/package-builder/atomic/documentation-rules/

The package's pages judged against the documentation rules, a page at a time.

## Tests

- **what-and-why**: a page keeps no detail that stays in the code, the rule's detail half; by an agent, its examples in `examples/`.

## what-and-why checks

- **The rule**: a page says what and why, and the detail stays in the code; the test judges the detail half.
- **Its handler**: `by-agent`, a page at a time, its examples given.

## Its run

- **In no composite**: until its test is stable, run on its own, `test/run-bag documentation-rules`.

## Its examples

- **good-<n>.md, bad-<n>.md**: pages that hold the rule and pages that break it, no page of their own.
