# unpack

A package unpacking itself into a deployment: its deploy.js behind /deploy, the unpacking module, its runtime last.

Pattern: unpack

A package with a `deploy.js` puts its deployment in place itself, from
its own copies: the minimal boot places its bundle and calls `bare
<bundle> /deploy <dir>`. Deploy is build: every step before the runtime,
the runtime started last on the complete folder. Each step is a command,
its record in the runtime plane's done.

## Steps

**In development**: these steps act on the packages where they are built, not inside an install: an `sh` procedure, no `steps.haicc`; their check is the pre-release.

```sh
# cloned from a package that unpacks itself (the package how-to)
cp -a haiccing/base-runtime-minimal haiccing/<new>
# deploy.js: a few lines, its copy of base-package-unpack, naming itself
$EDITOR haiccing/<new>/deploy.js
# its list, haiccing/base-runtime-minimal in it: the runtime started last
$EDITOR haiccing/<new>/mrepo/packages/.layer.json
# its deployed test: an install of its own from SOURCES, the minimal boot run on it
$EDITOR haiccing/<new>/test/deployed/deployed.test.js
# the check: its pre-release, its deployed test among its full set
tools/bare pear-full-square/base-package-builder/package-test.js haiccing/<new>
```

## Notes

- **`deploy.js`**: `export const deploy = ({ dir, from, bare, print,
  printError }) => unpack({ pkg: '<org>/<package>', dir, from, bare,
  print, printError })`, `unpack` from its own
  `modules/pear-full-square/base-package-unpack/`; the dispatcher calls
  it for `/deploy <dir>` (the structure table), its answer the exit
  code.
- **The steps**, each a command, a line, a record: `unpack/plane` (the
  runtime plane's folders, `runtime/inbox/`, `runtime/done/`, each its
  `.layer.json`), `unpack/place` (its list's bundles from
  `<work>/sources/` into `<dir>/packages/`), `unpack/lay` (its own
  `mrepo/` layers as folders, its list not one), `unpack/commit` (each
  layer folder committed as its branch, p2p-git in `<dir>/.git`),
  `unpack/start` (the runtime, `bare <bundle> <dir>`, ready when its
  `runtime/start` is committed).
- **The records**: in `<dir>/runtime/done/`, a file each by its offset,
  in buckets; the request record (`command`, its `form`, its
  `processing`, what it `returned`); committed on the `runtime/done`
  branch, the runtime's own (`runtime/start`, `runtime/stop`) after
  them. Its `form.uri`, `["main", "."]`, is where a request stands, the
  deployment itself: a form's standing place, not a branch (this
  deployment has no `main` layer).
- **Again**: its runtime running (its lock, `<dir>/runtime.lock`,
  held), `Deployed already: its runtime running.`, nothing done; not
  running, every step again, each idempotent, its runtime started.
- **Its deployed test** (`test/deployed/`): the package check asks one of
  a package with a `deploy.js`; its deployed test is its deploy test.

## See also

- [package](../package/): A new package, built on a base, with the folders it owns.
