# /packages

The code the mrepo runs, as bundles, linked from the work folder's store.

The layer is replicated: committed; the bundles themselves are not in
it but linked, each from the work folder's store, into the mrepo's
folder, `<dir>/packages/`, for Bare to run. Its `.layer.json` lists the
packages, in order; its manifest, one topic, records each one's hash
and entry points.

```
<dir>/packages/<org>/<package>.bundle   linked from the store
<dir>/packages/addons/<sha256>          native addons, by hash, shared
/packages/manifest/<13 digits>.json     a record: the packages, the hashes, the sources, the store
```

## Design

Built: the manifest a topic (`/packages/manifest`), its
value a `package-manifest` (declared by `base-package-boot`, whose
deploy writes it: `place`, a record appended at each deploy and each
boot), its packages an array in deploy order, each `{ name, sha256, id,
entries, addons }`; each field's reader named in the type (`id`,
`addons`: read by nothing yet). Read by its latest record
(`mrepo-base-request`'s `manifestOf`, by what it is given): through
`exec.xpath` by the actions, `runtime/run` (its situ a map by name),
the boot's origin, the registry's sources, `info/extract`;
hardcoded by the runtime's own, the runtime's protocols at its start,
the boot program on a second boot; and by `haicc/mrepos`, an action
reading another mrepo's repository (reads of another mrepo: not built
through XPath yet).

- **Sources**, in order, the first that has a package wins: `folder
  <path>`, local and offline. Other sources, such as GitHub, are not built
  yet.
- **Checked**: each bundle against its hash in its source's manifest.
- **Linked**: a bundle is one file in the work folder's store,
  `<work>/packages/<org>/<package>.bundle`, hard linked into each mrepo's
  `packages/`. The layer commits the manifest, not the bytes.
  Never edited in place.
- **Each linked individually**, the bundle and each addon: the mrepo runs
  only the packages registered for it, at the versions it pins.
- **What a child is made of**: the target package's
  `mrepo/packages/.layer.json`, in order. Each package's `mrepo/` part is
  laid in, a later file replacing an earlier one.
- **The last package of a list defines the mrepo**: a list ends with its
  own package. Runtime config, what a package drops into the runtime
  layer, the link to the schema registry (`avro/registry/`) and the
  links' index (`links/`) are laid in from that last package only. A protocol package's own
  counts only when it is itself the one deployed.
- **Documentation packages**, marked `docs` in their `package.json`, bring no structure,
  only READMEs, pages of the info; the docs mrepo documents them from
  the sources, beside every other package there.
- **Put in place by `boot deploy`**, the parent's, and for the initial
  boot mrepo by the boot component's program, the same way. Changing them
  is a `redeploy`.
- **The runtime is started from here**, by the mrepo's directory:
  `bare <dir>/packages/haiccing/base-package-runtime.bundle <dir>`.
- **Its tests run from here**: `runtime/run .
  packages/<org>/<package>/test/<set>`, through the package's dispatcher,
  in a floating instance; the result is the request's output.
- **What each package contributes**: `base-package-runtime` the engine,
  in every mrepo; `base-package-protocol` the activation of protocols;
  `base-package-info` the info; `base-package-boot` the `boot` protocol, in an mrepo that
  deploys others; a component, such as `base-component-boot`, the list
  and the runtime config of the mrepo it defines; the `base-docs-*`
  packages the documentation; an application's package its `main` and its protocol.

## See also

- [mrepo-definition](../../howto/package-builder/mrepo-definition/): A package that defines an mrepo: its list, the packages that mrepo is made of.
