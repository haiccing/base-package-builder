# /avro

The mrepo's register of the types and variants it uses: a cache, this machine's.

The types a runtime uses are here, in its own mrepo. Non-atomic, on
disk, never replicated: what it holds comes from the runtime package and
from the schema registry, so it is rebuilt, not copied. Three base
folders, and the shortcuts:

| folder | |
|---|---|
| `types/` | the types the mrepo holds, one topic (`/avro/types`): its value a `held-types` (the registry component's type), the document of the types by URI, each `{ text }`, its schema; none laid in at deploy ("Its types"), each requested of the schema registry where a value is written by it, a new record by the update helper, committed as requested (for now) |
| `registry/` | the link to the schema registry, what a type not held is asked through: one topic, `registry/link`, its value a `link`, `{ "uri": "local/avro-registry" }`, a laid record (`mrepo/avro/registry/link/first.json`) of a package's setup, from the package that defines the mrepo only; the registry has none |
| `variants/` | a variant where it is in use, `variants/<position>.json`, the position as it is addressed (`variants/haicc/inbox.json`): `{ "type": <URI> }`, the type of what is there, the structure registered at that position for code that does not know it (`base-docs-avro`, "Data shapes"); a package's setup, of the layers it brings, the runtime package's: the three request topics' (`haicc/inbox`, `haicc/outbox`, `request/done`, each `haiccing/base-package-runtime/request/stream/record`, a stream's record), `xpath/log` (`.../xpath-request/stream/record`), the runtime layer's (`runtime/identity`, `.../identity/record`; `runtime/service-state`, `haiccing/base-package-service/service-state/record`; `runtime/hooks`, `.../hooks/record`), `protocols` (`haiccing/base-package-protocol/active-protocols/record`), `packages/manifest` (`haiccing/base-package-boot/package-manifest/record`), `links` (`.../link-index/record`), `avro/types` (`haiccing/base-component-avro-registry/held-types/record`), `avro/registry/link` (`.../link/record`); the registry component's, its `main` (`.../held-types/record`); a link's at its mount point (`main/host`, `haiccing/base-package-runtime/link`), written by the runtime's internal handler as a deploy makes it, removed by its teardown; a node's kind at its position in `main` (`main/swarms/swarm-1`, `haiccing/base-package-swarm/swarm`; `haiccing/base-package-howto/howtos`), written by the package that owns the node (the swarm and how-to packages, when brought over; never crud); none for `request/pending/default` nor `request/execute`, folders; read at runtime by XPath (a topic recognised by its variant), so by every action that reads a topic, never by the runtime's own code, which knows its own |
| `shortcuts/` | a shortcut where a position is one, in `main` today (`base-docs-hdlc`, `known-issues`: structure for the other layers to come), `shortcuts/<layer>/<position>.json` (`shortcuts/main/host.json`), the position as it is addressed: `{ "mrepo": <its unique URI> }`, the mrepo its data comes from (the runtime package's type `shortcut`), beside the variant at the same position naming `link`; written with that variant, in one commit, by the runtime's internal handler `exec.runtime.link(position, mrepo)`, as `boot/deploy` makes the link, and removed with it by `boot/teardown` (`mrepo`, "The rules"; the option that best fits happy path execution); read by XPath's walk (a link ends a URI's chunk there); one link a mount; laid by no package |

## Its types

- **Nothing preloaded** (`base-docs-avro`, "Build time and runtime
  apart"): the bootstrapping structures (the record, the request, an
  attachment's wrapper, the registry's answer) are fixed in code,
  checked against their declared types at build time. Built: no
  package lays types into the layer (the structure check refuses
  `mrepo/avro/types/`); the inbox checks no type (`base-docs-avro`,
  "Internal is trusted"); the registry's answer read by a fixed reader
  (`mrepo-base-runtime`, `schemaRead`).
- **There is always bootstrapping** (the line in the vision holds after
  boot and runtime commissioning), and nothing in place for it (no
  skeleton schema registry nor type folders put in place before the
  registry's deploy): a runtime needs nothing in place to start; what
  it bootstraps by is fixed in its code.
- **Dynamic** (applies to all mrepos): any other type is asked of the
  schema registry, the authoritative point for schemas, and kept here
  once given. A single pathway, once the schema aware code is running:
  a type comes from the registry, always; no second route through an
  mrepo's own packages, no fallback. Requested where a value is written
  (`mrepo-base-runtime`, `requestTypes`); reading a value of a type not
  held is not built yet.

## Design

- **Local**: `mycelium-git` keeps the layer on this machine's disk
  under every storage (`isLocal`).
- **No folder is empty**: `variants/` comes with what fills it; `types/`
  with the first type requested.
- **The mrepo's internal use**: types cached from the registry
  checkpointed, variants committed. The rules for checkpointing and
  committing are a later piece of work, once the functionality runs.
- **The design**: `base-docs-vision`, "Type system"; the boot's
  layers and stages, `base-docs-haicc`, `boot`.

## See also

- [variants](../../howto/package-builder/variants/): A package's setup laying variants into an mrepo's avro layer: what is at a position, by its type's URI.
