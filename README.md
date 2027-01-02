# base-package-builder

The one-package tools: a package assembled, bundled and pre-released, its actions; the base of every package.

## Links

- [dispatcher](dispatcher/): The dispatcher's code: a package's `main.js`, the same in every package.
- [handlers](handlers/): A structural component, the builder's: a package's actions joined to their handlers.
- [protocols](protocols/): This package's protocols, a folder per context, an action's folder its page and its record, `action.json`.
- [test](test/): A structural component, the builder's: the package's tests, a folder per package, each its bags and its composites.
- [test-reports](test-reports/): A structural component, the builder's: the proof of how the package's tests ran, its release's in full.
- [modules](modules/): The package's code: its modules and the third-party code they use.
- [howto](howto/): How each pattern of the base family is implemented: a how-to a pattern, its steps as typed commands.
- [mrepo](mrepo/): The mrepo: what a package lays in, by layers, and what each layer holds and does when it runs.
- [example](example/): Examples, a folder each, each a structure unit, the collection itself not a unit.
- [name](name/): A further unit, named by its URI part name, with the same structure as the package.

## Usage

- **Assemble**: `bare base-package-builder.bundle package/assemble <package folder> [--root=<folder>]`.
- **Bundle**: `bare base-package-builder.bundle package/bundle <package folder> [--out=<folder>] [--org=<org>] [--root=<folder>] [--hosts=<platform>,...]`.
- **Pre-release**: `bare base-package-builder.bundle package/test <package folder>... [--out=<folder>] [--force] [--root=<folder>] [--hosts=<platform>,...] [--changed=<release folder>]`.
- **An action**: `bare base-package-builder.bundle <protocol>/<action> <args>`, each action's page at `protocols/<protocol>/<action>/`.
- **The root**: `--root=<folder>`, the root the packages are built from, its workspaces, platforms, `node_modules` and lockfile, its `sources/` the default out; the current folder by default.
- **The hosts**: `--hosts`, the platforms a bundle's addons are resolved for, the root's by default.
- **The organisation**: `--org`, a bundle's organisation, the package's folder's by default.
- **An action's answer**: one answer.
- **An action that does not exist**: answered so, `No such action: <name>`, not ok, exit 1.
- **A standalone run**: with `HAICC_BUILD` set, an action's `build` flag checked.

## Package

- **main.js**: the dispatcher, the bundle's main, the same in every package, copied from `dispatcher/main.js`.
- **include.js**: every own `.js` file imported, written at assembly, the bundle packed from it.
- **No program**: it has no `run.js`, its tools its actions.
- **What it carries**: its module, `base-package-builder-test` (its module's own), and the test modules, `mrepo-base-info` and `pkgm-base-check`, as every package carrying its module carries them; and `base-package-builder-logging`, carried by another package where that names it.
- **Principal**: of its module, of `base-package-builder-test`, of `base-package-builder-logging` and of `pkgm-base-check`.
- **The base of all**: every package's base, down its chain; it names no base of its own.
- **Its folders**: it declares its top folders owned, `dispatcher/`, `handlers/`, `protocols/`, `test/`, `test-reports/`, `howto/`, `mrepo/`, `example/` and `name/`.
- **dispatcher/**: the dispatcher's code, every package's copy by its base update.
- **The rules**: how a package takes those folders and sends a change back, `base-package-builder`, its README.
- **The tools**: what each tool does, `base-package-builder`, its README.
- **No mrepo side**: an app is not linked into an mrepo.
- **Known issue**: a package that declares `handlers/mapping/` owned keeps its hand-written mapping, its bases' entries hidden, until it is brought to records.

## Package specification

- **Moved from `base-docs-package`**: the base family's package specification, moved as it was, its contradictions with the builder's pages replaced by them.
- **Every organisation's packages follow it**: haiccing's and each platform's (`myctral`, `myctrans`, `splectral`; `base-docs-haicc`, "Platforms"), a platform's packages very similar, their input source the platform's own organisation.
- **The specification's folders**: `howto/`, `mrepo/`, `example/` and `name/` document the specification, moved as they were, not the builder's own parts, `howto/package-builder/` its how-tos on it.
- **Known issue**: the moved specification, this section and its four folders, is not yet restructured into title and summary nor brought throughout to the builder's pages, its references to other documentation packages and `example/hello/`'s layout among it.
- **Known issue**: the method page form here (`Signature`, `Arguments`, `Returns`, `Errors`) differs from the builder's handler pages.

### A structure unit

A folder, at any level: a package, a further unit inside it, a test, an
example. Every part is optional; a part present gives the unit what it
is for.

| part | the unit then |
|---|---|
| `run.js` | can be executed on its own: `bare run.js [arguments]` |
| `main.js` | its dispatcher, the bundle's main (the builder's, the same in every package): its handler mapping requested, `<protocol>/<action>` (`pear-full-square/base-package-builder`, "Protocols and handlers"), the tests by `test/run` and `test/run-bag` ([test/](test/)), and meanwhile the `/` forms as before (`/run`, `/protocol`, `/deploy <folder>`, `/test/<name>`); imported, nothing runs |
| `deploy.js` | unpacks itself into a deployment, `bare <bundle> /deploy <folder>`: what it is called with and what it answers, [dispatcher/](dispatcher/); a package with one has a `deployed` test of its own ([test/](test/)) |
| `include.js` | every own `.js` file imported, written at assembly: the bundle packed from it, never run |
| `dispatcher/` | the dispatcher's code, `main.js`'s, from its base |
| `handlers/` | its handler mapping, `mapping/mapping.json`, generated from its actions' records (`pear-full-square/base-package-builder`, "Protocols and handlers") |
| `protocol.js` | provides protocols: their configs and actions; linked into an mrepo, its protocols are loaded by the runtime; they are offered to the outside once activated; the handler mapping's to replace |
| `modules/`, `package.json` | carries its own dependencies |
| `mrepo/` | comes with an mrepo, by layers |
| `scripts/` | has scripts: lists of commands, a file each (`<name>.haicc`, a simple command a line), run by name where the `haicc` command points (`haicc/file`); a deploy places them in the work folder, `<work>/scripts/<org>/<package>/`, and runs none: what an mrepo does once deployed is its `commission` hook (`mrepo/runtime/hooks/`) |
| `types/` | declares core types: AVRO, a file each (`<name>.avsc`, a declared variant at any depth below its base's folder, `<variant>/<name>.avsc`), the type's base schema, named by its URI, `<org>/<package>/<name>`, a `doc` on it and on every field; a `README.md` beside them, a line each; checked in a test of the package's own (`base-docs-avro`, "In a package"; the how-to `types`) |
| `schemas/` | carries schemas: AVRO, a file each (`<name>.json`), named by its URI, `<org>/<package>/<name>`, its AVRO fullname by the data-name mapping; sealed in its bundle; the first build's form, no longer registered at deploy, a package brought to schemas declares `types/` (`base-docs-avro`, "In a package") |
| `howto/` | has how-tos: what can be done with it, a folder each in the folder of the package that creates it (`<package>/<name>/`, `<package>` its name without `base-`): its README the how-to, what it does and why, and its script, `steps.haicc`, its steps as typed after `haicc` with what each answers (`# expect:`), run where it is installed (`howto/run`), shown in the page's `## Steps` at info extraction; one at the machine or in development an `sh` procedure instead, its page saying so; a pattern's how-to names it, `Pattern: <name>` (the how-to `howto`); pages of the package, read with `info` |
| `test/` | has its tests: a folder per package, its bags, atomic and composite |
| `test-reports/` | holds the proof of how its tests ran: a folder per name run, its last run's report |
| `<name>/` | holds a further unit, by its URI part name |
| `example/` | has examples |
| `README.md` | says what it is; a page of an mrepo's info |

### The rules

- One structure, many purposes: a definition, documentation in place,
  examples, tests.
- A package depends only on packages.
- **Package self-containment, at build time**: a package carries its
  own copy of every module it uses and of its base folders, so it
  is built, tested and released on its own.
- A documentation package is marked `"docs": true` in its `package.json`:
  it brings no structure at deploy; its READMEs are pages of the info. Its
  tests run through the `test` protocol, as any package's.
- Entry points, each optional: `run.js` (executed on its own,
  `bundle/run`), `deploy.js` (the package unpacking itself,
  `bundle/deploy`), `handlers/` (its actions, by its mapping; `protocol.js`
  meanwhile).
- A collection folder (`example/`) holds units, a folder each; it is not
  a unit itself.
- Examples in `example/<name>/`, never a reference to another package.
- A package unpacks itself: what it puts in place is its `deploy.js`'s,
  from its own copies; the boot only places its bundle and calls it.
  Deployed in an install of its own and tested there by its `deployed`
  test.
- What a person reads is what the repository will hold: expanded folders,
  carried in the package's bundle and read from it by path.
- `modules/` is assembled, not edited by hand, but for a module a
  task changes (`pear-full-square/base-package-builder`, "Generated
  files").
- **Deployable on its own, tested where it runs**: a package carries
  what it needs to come up as an mrepo, its list (the packages it runs
  with, itself last) and its runtime config; deployed, its resources are
  reached and its tests run in it
  (`runtime/run . packages/<org>/<package>/test/release`; the how-to
  `test-in-situ`, `base-package-runtime`). A rule for what is written
  from now on: of today's packages, those with a list are deployable
  (the components, the solution, `base-package-runtime`, `-service`,
  `-howto`, `-splectral`); the other protocol packages are not yet, each
  given its list as it is brought over.
- **A package's list says what it depends on**: whoever builds a
  component or a solution with a package reads its list for the
  packages it needs with it; a package bringing variants has their
  type's package in it (`base-docs-vision`, "Type system").
- **Validation tests that run in situ**: its `release` composite, run
  in the running mrepo by a request, used to validate system health;
  beside the two its base gives (its info, its mrepo side), a test of what
  the package itself provides there. Safe to run at any time: it leaves
  the install as it found it, or does only what is idempotent. From
  package to package, as each is schema enabled, not all at once, to
  limit the testing surface.
- **READMEs cascade**: a unit's README links to the nearest pages
  below it, in its menu ("READMEs"), and each of those to theirs, so from
  the top every folder is reached. The exceptions: no README in a bag's `examples/` (its files examples, not pages); no README inside a layer of `mrepo/` in a package
  that brings structure (it would be committed into it; `mrepo/`'s own
  README covers its layers; here, the specification's `mrepo/`, each layer
  has its page), and
  `modules/<org>/<module>/` brings its own (linked from `modules/`'s,
  written when the modules are assembled).

### READMEs

Every README is read by people and is a page of an mrepo's info, read
with `info/get` by its keywords. Its shape:

```markdown
# <name>

<one-liner>

<summary>

## Links

<generated at assembly: a link a page below, its name and one-liner>

## Included packages

<a list of links, one a package of its list>

## <section>

## See also

<written by `package/see-also`: a link a how-to its reader needs>
```

1. **One-liner**: the first paragraph, one sentence of at most 120
   characters, saying what the item is. No parentheses, no references.
2. **Summary**: everything up to the first `##` heading, at most 100
   words: what it does and how it is used. Everything else goes into
   sections.
3. **Self-contained**: nothing of where it was made, a place of the
   moment: neither its notes (`docs/`, `steps/`), nor a link to it
   (`dev-env-<n>`), nor a mention of it (the code check finds the
   words). A README stands on its own or links within
   its package.
4. **Every README has a one-liner**, lists of tests included.
5. **Section titles are short, stable nouns** ("Usage", "API", "Tests",
   "Design"), at most three words, or a file's name, so a section can be
   asked for by name.
6. **The menu, `## Links`**, the first section, the child axis: a list of
   links to the nearest pages below, one each, a folder without a page
   passed over, no link to an ancestor and none passing over a page;
   generated at assembly from each page, its name and one-liner
   (`pear-full-square/base-package-builder`, "Links generated"). A README
   with no page below has no menu.
7. **Included packages, `## Included packages`**, after the menu, in the
   README of a package that defines an mrepo only: the packages of its
   list (`mrepo/packages/.layer.json`) but itself, in deploy order, each a
   link to its sibling, its name the label and `../<package>/` the
   target, as they stand beside each other
   here and in an mrepo's `packages/<org>/`.

8. **The keywords come from the menus**: the label is the keyword, in
   its URI form.
   A category is a page whose menu groups what is below it. Each `##`
   section is a keyword below its page. A keyword may reach several
   pages: each a choice.
9. **Every page is reached** by a menu from the top; a link leads to a
   README; a README without a menu is the old form.
10. **No link to a report file**: what is tested must not depend on a
    report (a package's content hash leaves its reports out).
11. **`## See also`**, the last section: links sideways, to how-tos only,
    a line each, `- [<name>](<path>/): <one-liner>`, the path from the
    page's folder. The system's, not the page's package's: written by
    `package/see-also`, never by hand, left out of a comparison with a
    base. No page under `modules/` has one, a module's page being the same
    in every package. A page no how-to is needed for has none.

The pages test, `documentation-pages`' `pages`, checks them in every package
(`pear-full-square/base-package-builder-test`, `internal/pages/`), but for
the pages a dormant mark covers.

### Schemas

A package's types, `types/` (and `schemas/`, the first build's form),
declared once, carried with it; gathered by the schema registry from
the install's sources: `base-docs-avro`, "In
a package" and "The registry".

### Modules

A unit's dependencies, two layers, the modules and the third-party code
they use, with the `package.json` listing the modules it starts from.
Assembled from those modules, all the way down; edited by hand only
where a task changes a module (`pear-full-square/base-package-builder`,
"Generated files").

```
modules/
  <org>/<module>/      the modules, each its repository as is
  node_modules/        the third-party code, and links to the modules by name
  third-party.json     each third-party module: its name, licence, where from
```

A bundle carries, of each third-party module it reaches, the licence
and notice files at its top.

The unit's code reaches it by relative path:
`./modules/<org>/<module>/index.js`. The modules find each other by name,
through `modules/node_modules/`.

All the way down: a module carried brings the modules it imports and
those its `package.json` names in its dependencies, so a module named
there by another is carried wherever that one is.

A module in `modules/` is its repository as is: its code, its
pages, its `LICENSE` and its state (`status`, `pending`); left out only
what is not the repository's: its git store, an installed
`node_modules/`, what a run leaves. A change of a module's state changes
the package's information, not its release ("package.json").

In a package, `modules/README.md` is generated when the modules are
assembled: it links to each module.

### Methods

Inside a module, a documented method is a directory: its
`index.js` and its `README.md`, under one of two folders.

- `external/`: the methods mounted as protocol actions, `(exec, form)`,
  each reached by its mapping entry (`pear-full-square/base-package-builder`, "Protocols and handlers"), meanwhile by
  `protocol.js`.
- `internal/`: the methods called by code, never requested.

Only the methods that matter are documented. Smaller ones live in the
method they belong to, listed in its README under "Also exported"; a
helper with nothing to document is a plain file. A method's README: the
one-liner, the summary, then `Signature`, `Arguments` for an action, `Returns`,
`Errors`, as they apply. The module's `index.js` exports its methods.

What an action answers, and what it writes, follows the rule on
structure and natural language (`base-docs-avro`, "Structure or
language"; the AI its judge): structured only
where something acts on it exactly and can be named, said otherwise, a
fact once. A rule for what is written from now on: today's answers are
not yet brought to it.

### Logging and handling

Checked by the code test, read from a module's own code (its tests
aside). What is decided in the code is said there, in a remark on the
line or right above it: `// log: ...`, `// catch: ...`, `// console: ...`,
`// time: ...`.

- **A request's log is its record.** An action logs through the
  execution context: `exec.log(level, event, line)`, and
  `exec.step(event, line, fn, level)` for a step, which the context
  measures (`level` `verbose` unless given; `line` a text, or a
  function of the step's result).
  Nothing is printed: a print that is meant says why (`// console:`).
- **Three levels of detail**: `info`, `verbose`, `debug`; `error` and
  `warn` are always kept. `info` is the request's standard, its metrics
  and its audit, made at the boundary for every action; an action adds
  at `info` only the meaning of what it did. Its steps go at `verbose`,
  its internals at `debug`.
- **Every function handed the execution context logs**, or says where
  its entries are, or why it has none (`// log:`): a decision, not a
  default.
- **What is the request's is not done by an action**: it takes no time
  itself (a step is measured for it), writes no entry of the boundary's
  kind (`request.*`, `train.*`), and does not return its own failure as
  a value: it throws, and the request records it.
- **An error is caught at the request.** In between, a catch has one of
  two reasons. To go on: it uses the error, or says what it expects
  (`// catch:`); for a file that may not be there, `exec.find` gives
  `null` and lets everything else through. To say more: the error it
  throws carries the one caught, `{ cause }`.

### package.json

npm's own format, no type declared for it, `private` always `true`.
The keys that are the family's:

- **`modules`**: the modules the unit starts from, a list of `<org>/<module>`; what they use is worked out from them ("Modules", above).
- **`base`**: the package this one is built on, `<org>/<package>`.
- **`owns`**: the folders this package declares its own, each a path ending in `/`, the rest its bases' (`pear-full-square/base-package-builder`, "Packages and bases").
- **`principal`**: a list as `modules`, the modules this package is the principal of, the one package each is implemented for, each one it carries.
- **`platform`**: a platform's package only, the organisation of its components (`base-docs-haicc`, "Platforms"); a list of that organisation is the platform's component, the pattern `<org>-component`.
- **`docs`**: `true` on a documentation package ("The rules", above).
- **`status`**, **`pending`**, **`signoff`**: its information, below.
- **`template`**: an old pin, asked for no more, harmless until the package's next task drops it.

A module's principal is chosen by its function, not by who lists it (a
minimal install can place a module in a package that is not its
concern; where its function does not decide, the principal is chosen
together): a protocol's module its protocol's package; the engine, the
request plane, the execution, XPath, storage and encoding, AVRO's
engine, URIs, the p2p layer, the runtime package's; the package check,
`base-package-builder`'s.

`status`: a package's and a module's state, one of:

- `planned`: decided, not yet built;
- `active`: brought to the current form, worked on and tested;
- `dormant`: at its last release, working, not worked on; the whole
  package's, not the dormant mark, a part's, on its top page
  (`- **Known issue**: dormant.`), which leaves that page and those below
  it out of the page checks, its bags not run;
- `deprecated`: to be removed;
- `unknown`: not yet assessed.

`pending`: a package's and a module's, a list of texts: the changes to
make when it is next worked on, its known issues among them; `[]` when
none. A text names nothing transient. A known issue of one page is a line
on that page instead, `- **Known issue**: <issue>`. A test run's report
lists both (`test-reports/`), the package's own, not its modules'.

`signoff`: a package's sign-offs (`base-docs-hdlc`, "Validation"), each
`{ "date": "YYYY-MM-DD", "commit": "<the full hash of the commit signed
off>" }` or `null`, written by whoever signs off:

- `package`: its development signed off: the tests of what changed passed and its
  closing cold review signed off;
- `integration`: its full run, then the packages whose minimal install
  includes it, tested and signed off after it;
- `regression`: its last full regression run over the active packages.

The three follow the other fields. With `description`, `status` and
`pending` they are a package's and a module's information, not its code
(`base-docs-hdlc`, "Validation"): updated at any time, without a
rebuild, they go into its next build; a change of them changes its
information state, not its release state.

### Requests and answers

- **Requested by `<protocol>/<action>`**: `bare <bundle> <protocol>/<action> [args] [--x=y]`, or imported, `run(target, { args, flags, exec, dryRun, env })`.
- **One answer**: `{ target, ok, message, attachments }`, `refused: true` for a refusal; an attachment `{ name, type, value }`.
- **What does not exist**: answered so, `ok` false, no refusal: `No such action: <name>`, `No action named` without one, `No such bag: <name>`, `No such bag or test: <path>`, each followed by where the names are, or the form they take.
- **Its streams**: one line on stdout, progress on stderr; exit 0 ok, 1 not, 2 refused; imported, an action's answer returned, never thrown.
- **The dispatcher's flags**: `--dry-run`; `--log=<level>`, an unknown level refused; `--x=y` a flag, `--x` true, the others arguments.
- **A standalone run's context**: `exec.log` and `exec.step`, each event `<protocol>.<action>.<event>`, dotted and camelCase (`bundle.basePush.done`), a line on stderr, `<level> <event>: <line>`.
- **`HAICC_BUILD` marks a standalone run**: an entry runs only if its `build` holds.
- **The `/` forms meanwhile**: `/run`, `/deploy`, `/protocol` as before, `/test/<name>` mapped onto `test/run-bag`, until every package has its mapping and its callers have moved.

### A new package

- **Built on a base**: a new package names the builder, or another package, as its `base`, declares the folders it owns, and takes its base folders by its update (`package/base-update`); the `package` how-to.

### Running

A package is released as one bundle, its main the dispatcher (`main.js`),
and run with Bare:

```sh
bare <package>.bundle [target] [arguments]
```

The target first: an entry, `<protocol>/<action>` (`bare
<package>.bundle bundle/test build`; `pear-full-square/base-package-builder`, "Protocols and handlers"), or meanwhile
a `/` form (`/run`, `/deploy <folder>`, `/protocol` its module's
exports, `/test/<name>`), anything else the program's, as before, or,
in a package without a `run.js`, an action that does not exist, answered
so. From its folder, the same: `bare main.js [target] [arguments]`. Imported, a bundle runs nothing: a runtime takes
its protocols (`run('/protocol')`), a deploy its structure (`mrepo/`,
read from the bundle). A package with a `deploy.js` reads its own: its
unpacking lays its `mrepo/` from its own bundle, the boot reading none
of it (the how-to `unpack`).

The boot is a bundle like the others. What has to be there before any
bundle can run, Bare and the sources, is put in place by the `haicc`
scripts (`haiccing/base-linux-haicc`), which are plain sh.

```sh
haicc boot/deploy
```

## Known issues

- **Known issue**: the page check does not check an included list's label, nor its target where that has no `../`.
- **Known issue**: the page check says nowhere that a carried module has no page when `modules/README.md` is missing too.
- **Known issue**: the page check passes a link whose target is written in angle brackets.
- **Known issue**: the page check tells a page without a menu that links to its own notes as having links.
- **Known issue**: the page check passes a section title that is empty or holds three dots, as `a...b`.
- **Known issue**: the Bare-safe check refuses a method whose dot ends a line, which no page says.
- **Known issue**: the Bare-safe check does not see `globalThis['process']`, nor a name starting with a non-ASCII letter.
- **Known issue**: a unit's own entry, `main.js /test/<record path>`, ignores `--dry-run` and asks the agent.
- **Known issue**: a dry run on a machine without `claude` lists pages the run itself would skip.
- **Known issue**: a judged test takes `PASS.` as `PASS`, which its page does not say.
- **Known issue**: `package/see-also` is slow on a page with Windows line ends and many blank lines.
- **Known issue**: a `steps.haicc` in a folder without a page, below a how-to, is taken for the how-to's own.
- **Known issue**: a newline in a `pending` text breaks its row in the report.
- **Known issue**: `bare-subprocess`'s `spawnSync` hangs on Bare when given `input`, never closing the child's standard input, and no Bare-safe rule refuses it.

## See also

- [package](howto/package-builder/package/): A new package, built on a base, with the folders it owns.
