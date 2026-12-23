# handler-mapping

A package declaring its actions: a record each, the mapping generated from them, requested as `<protocol>/<action>`.

Pattern: handler-mapping

The record joins the action to its handler, a function a carried module
exports by its own name; its flags say where it runs: `build` from the
bundle on its own, `runtime` in the runtime's mapping. Assembly writes the
mapping from the records, the dispatcher reads it at run time; its own,
`bundle/run` and `bundle/deploy`, come with it
(`pear-full-square/base-package-builder`, "Protocols and handlers"). First built in
`haiccing/base-package-builder`: `bundle/validate`, `package/diff`,
`bundle/compare`.

## Steps

**In development**: these steps act on the packages where they are built, not inside an install: an `sh` procedure, no `steps.haicc`; their check is the pre-release.

```sh
# the action's handler: a function exported by its own name, (exec, form), in a module the package carries
$EDITOR pear-full-square/<module>/external/<action>/index.js
# its action's folder: its page, what goes in and what comes out, and its record: handler <org>/<module>/<function>, build, runtime, input, output
$EDITOR haiccing/<package>/protocols/<protocol>/<action>/README.md haiccing/<package>/protocols/<protocol>/<action>/action.json
# the mapping generated from the records, its check run; expect: an action without its record refused
bare base-package-builder.bundle package/assemble haiccing/<package>
# the check: its pre-release (the howto README's "Written where"); an entry refused names itself
# run standalone from its bundle; expect: the one answer, exit 0
HAICC_BUILD=1 bare <build>/haiccing/<package>.bundle <protocol>/<action> [args] [--x=y]
# its dry run; expect: the handler's dry run, nothing written
HAICC_BUILD=1 bare <build>/haiccing/<package>.bundle <protocol>/<action> [args] --dry-run
# what it offers; expect: every entry and its flags
bare <build>/haiccing/<package>.bundle bundle/ --dry-run
```

## Notes

- **Both flags stated**, at least one true; `bundle/run` and
  `bundle/deploy` reserved.
- **An entry runs standalone only with `build` true** (`HAICC_BUILD`
  set); the runtime's mapping, from the `runtime` entries, not built
  yet.
- **dry-run global**: every action implements it, saying what it would do and writing nothing.
- **No action calls an action**: inside a handler, a code path may use another handler where it makes sense.
- **`protocol.js` meanwhile**: a package keeps it until the runtime
  reads the mapping.
