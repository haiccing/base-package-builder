# mycelium-uri

Our URIs: parse, validate, and split at known prefixes.

## Links

- [lib](lib/)
- [test](test/)

## URIs

- **Generic**: no git, no dependencies.
- **A URI**: absolute and `/`-separated, without scheme, query or fragment; its canonical form is lowercase.
- **In a request**: a URI is relative, the same segments, no leading slash.

## Design

- **The rules**: those a URI follows are the base family's URI documentation, `haiccing/base-docs-uri`; here, how they are kept.
- **One validator**: at the boundary, for names and URIs alike.
- **Any case**: a URI in any case finds external content through the boundary's lookup, `sameName`, the canonical form lowercase.

## API

- **At the boundary**: validation is at the boundary, `validate` where a URI comes in; the other functions work on valid values and don't check again.
- **validate**: `validate(uri)` gives the canonical URI, fixing accepted deviations and throwing when the rules are broken.
- **Accepted deviations**: uppercase, which folds to lowercase, and empty parts, `//` and a trailing `/`; `''` is the root.
- **An example**: `validate('/Main//README.md/')` gives `'/main/readme.md'`.
- **Star steps**: with `{ star: true }` a step may also be `*`, for paths that select.
- **sameName**: `sameName(name, step)`, a boolean: is a stored name the one a canonical step names, case-insensitive.
- **sameName at the boundary**: for the boundary only, it finds the stored names of an external URI once; inside, stored names match exactly.
- **isUri**: `isUri(uri)`, a boolean: is it a canonical URI.
- **isSegment**: `isSegment(s)`, a boolean.
- **isHidden**: `isHidden(s)`, a boolean: a name starting with a dot, no URI's, what a container keeps beside its data.
- **HIDDEN**: the ones there are, in one place: `.layer.json`, `.keep`, `.lock`, `.pointer.json`.
- **.keep**: empty, it keeps a position's folder in git.
- **.pointer.json**: a shortcut and a node's kind are structure, in the `avro` layer; a node's data its topic's records.
- **parse**: `parse(uri)` gives segments, `'/a/b'` gives `['a', 'b']`, `'/'` gives `[]`.
- **parse strict**: it throws on anything not canonical, naming the canonical form.
- **format**: `format(segments)` gives a uri.
- **join**: `join(uri, ...parts)` gives a uri; a part may hold several segments, `a/b`.
- **parent**: `parent(uri)` gives a uri; it throws for the root.
- **split**: `split(uri, branches)` gives `{ branch, path }`, where `branches` is any iterable of branch names.
- **split throws**: when no branch matches, or when more than one does, the rule that no name is both a branch and a prefix broken.

## Not instrumented

- **Pure**: the functions' result depends only on their arguments.
- **A rerun**: a run records the invocation of the unit they are part of, and a rerun reproduces every call inside it.

## Tests

- **Run**: `brittle-bare test/*/*.test.js`, Bare installed.
- **What they check**: names and data names, a URI validated, parsed and formatted, joined and split, relative URIs and their filters, a URI as data.
- **Their names**: each test by its name in its folder.

## Relative

- **The rules**: how a URI is written, relative, its parts, a part that selects, data names: the base family's URI documentation, `haiccing/base-docs-uri`; here, the functions.
- **relative**: `relative(uri)` gives its canonical form.
- **relative throws**: on a leading slash, saying the URI as it is written now, on a segment that is not a name, and on a form that is not canonical.
- **A selecting part**: a part may be `*`, for a URI that selects, and may carry filters, `[...]`, a query, read by `mycelium-xpath`.
- **A part's name**: checked as any name part.
- **A filter**: kept as written, and checked for its brackets and quotes and for the URI's own rule.
- **The URI's rule**: what is no quoted value in a filter is lowercase, as a name part is, `public-key`, not `publicKey`.
- **A filter without a name**: it filters the position itself, in front only: `[state='started']`.
- **stepsOf**: `stepsOf(uri)` gives its parts, split at the slashes outside filters, a filter with its part.
- **stepsOf example**: `a/*[x='b/c']/d` gives `a`, `*[x='b/c']`, `d`.
- **selects**: `selects(uri)`, whether it selects: a part that is `*`, or a filter.
- **from**: `from(at, uri)` gives the URI written at a position, from that position's start: `from('main', 'host')` is `main/host`.
- **within**: `within(at, uri)` the other way, `host`; `.` for the position itself; `null` when the URI is not at or below it.
- **slashed, unslashed**: `slashed(uri)` and `unslashed(path)`, to and from the slash-led paths the code still reads and writes by: `.` is `/`.
- **ROOT**: `.`.

## Segments

- **A URI as data**: an array of segments, each a relative URI of one or more name parts: `["main", "host"]`, `["main", "swarms/swarm-1"]`.
- **The segments**: the fixed chunks it is made of, a prefix, then the URI as it was written.
- **A string**: how one segment is written.
- **segmented**: `segmented(uri)` gives the array, checked: at least one segment, each a relative URI in its canonical form.
- **joined**: `joined(uri)` gives the one relative URI the segments make, `main/host`; `["main", "."]` is `main`.
- **positionOf**: `positionOf(uri)` gives its segments without those that are `.`: where it points, as the prefix for what is written there.
