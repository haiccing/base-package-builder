# test/package-builder/atomic/documentation-rules/

The package's pages judged against the documentation rules, a call a page.

## Tests

- **what-and-why**: a page keeps no detail that stays in the code, the rule's detail half; by an agent, its examples in `examples/`.

## what-and-why checks

- **The rule**: a page says what and why, and the detail stays in the code; the test judges the detail half.
- **Its handler**: `by-agent`, a call a page, its examples given.

## Its run

- **In `full`**: run at a full pre-release, several pages at once; on its own, `test/run-bag documentation-rules`.
- **In a changed run**: the changed pages alone, all when the record or an example changed.
- **Not in `build`**: the default run, during development, asks no agent.

## Its examples

- **good-<n>.md, bad-<n>.md**: pages that hold the rule and pages that break it, no page of their own.
- **A recipe**: what the reader types or writes, shown as it is to be, holds the rule: it is theirs, not a copy of the code, `good-3.md`.
- **A rule for the reader**: a limit or a form the page's reader must keep to, said where they learn it, holds the rule, though a test checks it, `good-4.md`.
