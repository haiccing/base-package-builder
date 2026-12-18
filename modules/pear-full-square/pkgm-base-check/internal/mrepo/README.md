# mrepo

Checks the integrity of a package's mrepo side: its structure, its protocols, what it carries.

## Signature

- **checkStructure**: `checkStructure(pkg)`: its `mrepo/` part.
- **Its list**: its list of packages ends with the package itself, the last package of a list defining the mrepo.
- **Its hooks**: in their place, `runtime/hooks/<transition>.haicc`, a file a transition, each line a command.
- **The hidden-name rule, enforced**: every name it lays in is a URI's name, and then data, or hidden, a name starting with a dot, and then one of those there are, `mycelium-uri`'s `HIDDEN`.
- **A streaming layer's variant**: a layer that streams, `haicc/inbox`, `haicc/outbox`, `request/done`, `xpath/log`, has its variant, a stream's record, `avro/variants/<layer>.json`, `<...>/stream/record`, for code that does not know it.
- **The runtime**: keeps it hardcoded in any case.
- **Without the variant**: XPath reads the layer as a folder.
- **No structure**: no `.layer.json` says a `structure`; how a layer is stored is its type's.
- **The avro layer**: brought by the runtime package alone, its `.layer.json`.
- **Variants**: a package lays its variants there, `avro/variants/<position>.json`, each `{ type }`, one rule, `mrepo-base-request`'s `laid`; which layers it brings is not checked.
- **No types**: no package lays types there, `avro/types/`: nothing is preloaded.
- **The registry link**: a package with a list may lay the link to the schema registry there, `avro/registry/link/first.json`, a laid record, and nothing else.
- **Runtime topics**: a runtime topic a package lays, any `mrepo/runtime/<folder>/` but `hooks/`, and the registry link's, hold laid records only, each the first of its topic, stamped with its offset as it is laid, `mrepo-base-request`'s `laying`.
- **A laid record**: a JSON object, its `topic` a string, its `offset` null, its value's type in `headers.valueType`, a `value`.
- **Its own rule**: a package's files are checked by this rule of its own, not by shared code.
- **No identity**: `mrepo/runtime/identity/` refused, the identity made at deploy.
- **checkProtocol**: `checkProtocol(pkg)`: its `protocol.js`, imported; asynchronous.
- **A documented method**: every action is one: the function mounted is the one `external/<action>/` of a carried module exports, its README with `Signature`, `Returns`, `Errors`, and `Arguments` where the config names any.
- **checkCarried**: `checkCarried(pkg)`: its `package.json` and `modules/third-party.json` against what is there.
- **pkg**: the package's folder.

## Returns

- **Problems**: `[{ check, detail }]`, `check` being `structure`, `protocol` or `carried`; none expected.

## Also exported

- **leaves**: `leaves(root)`: the leaves of a structure, each folder holding a `.layer.json`, by its path.
- **contributions**: `contributions(root)`: the files it adds to layers it does not define.
