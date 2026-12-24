# mrepo/

The mrepo: what a package lays in, by layers, and what each layer holds and does when it runs.

An mrepo is a repository that runs: its data in layers, git branches,
and a runtime executing the requests posted to it. A package's `mrepo/`
is its part of an mrepo, laid out by layers as the repository will hold
them; the URIs are the same, `mrepo/main/…` is `/main/…`. Here each
folder documents a layer.

## Links

- [main](main/): The mrepo's data, what it is for: atomic, written by the runtime a commit at a time, only through a request's execution.
- [runtime](runtime/): The runtime's data: the mrepo's identity, its hooks, and the service state where it has a service.
- [packages](packages/): The code the mrepo runs, as bundles, linked from the work folder's store.
- [protocols](protocols/): The mrepo's external API: the protocols that are active, one topic, the document of their configs by name.
- [info](info/): The mrepo's pages, extracted from the packages it links: each page once, addressed by keywords from the top down.
- [links](links/): Every link of this mrepo, one topic, the index: what this machine knows of each, atomic, for the mrepo's own use.
- [haicc](haicc/): The `haicc` plane, the management plane: its inbox and its outbox, through which an mrepo is managed.
- [request](request/): The requests as they move, non-atomic: a request one document, in one of the layers at a time, named by its offset.
- [execute](execute/): Execution branches: a request's own, by its number, holding its work until it is squashed into its target.
- [xpath](xpath/): The XPath machinery's own layers: what assists a query operationally, apart from the mrepo's data and its requests.
- [avro](avro/): The mrepo's register of the types and variants it uses: a cache, this machine's.

## A package's part

```
mrepo/
  main/                     .layer.json  the mrepo's content
  runtime/                  .layer.json  the runtime's data: its identity, service state and hooks topics
  packages/                 .layer.json  the packages to source, in its .layer.json; the manifest a topic
  <layer>/                  .layer.json  any other layer the package brings
```

- **A leaf** is a folder holding a `.layer.json`; the folders above it
  only group. A leaf's files are committed with it, `.layer.json` too, so
  no folder is empty.
- **`.layer.json`**: `{ "mode": "atomic", "description": "..." }`, its mode
  below. Hidden, as everything a container keeps beside its data: a name
  starting with a dot is no URI's, so a query never selects it and
  nothing from outside can name it. The hidden names there are:
  `.layer.json`, a position's `.keep` (empty: it keeps the folder in git), a
  streaming folder's `.lock`, a consumer's `.pointer.json`; any other
  fails a package's structure check. Beside them in
  `request/pending/default` the runtime keeps its own, `.next-<number>`,
  the number the next request admitted is given: never in a package.
- **No README inside a layer** of a package that brings structure: it
  would be committed into it. A layer explains itself in its
  `.layer.json`, and here.

## The rules

- Every path starts with its layer, from the root: `/main/notes/a.json`.
- A URI in a request is relative, without a leading slash: "Requests",
  below.
- Layers are disjoint, never merged into each other.
- One writer per branch.
- The repository is the truth; a folder on disk is a view of a commit.
- Writes are commits only, never files edited in place.
- **The request realm is external facing; management is internal**:
  what a request's action may write (its targets: `main`, `runtime`,
  `info`, `protocols`, `links`) is the exposed side; the layers of
  internal concern (`avro` among them) are written by internal handlers
  only (the runtime's, laying, commissioning), never opened to a
  request. A deploy action that creates a link calls the runtime's
  internal handler for its structure (the option that best fits happy
  path execution), `exec.runtime.link(position, mrepo)`: the variant
  there naming `link` and the shortcut beside it,
  `{ mrepo }`, written in one commit; `mrepo` null removes both.
- No log of its own: a request is its own record, its `log` in it,
  `request/done` the history. What the physical side did for it is
  apart, in the `xpath` layers.

## Modes and storage

Each layer has a mode, in its `.layer.json`:

| mode | written | layers |
|---|---|---|
| atomic | one commit at a time, by the runtime | `main`, `runtime`, `protocols`, `info`, `links` |
| replicated | as atomic; its bundles linked into the mrepo's folder, `<dir>/packages/` (the layer holds the manifest, not the bytes) | `packages` |
| non-atomic | its own writers, in parallel | `haicc/inbox`, `haicc/outbox`, `request/*`, `execute/*`, `xpath/*`, `avro` |

Where the layers are stored:

| storage | |
|---|---|
| `filesystem` | p2p-git, every layer on the filesystem, in the mrepo's own folder: `<dir>/.git` |
| `p2p` | atomic and replicated layers in a Corestore (replicated to peers), the others on the filesystem |
| `git` | native git, on the filesystem |

Request and execute layers are always on the filesystem, whatever the
storage, the `haicc` plane's boxes too; so are `xpath/*` and `avro`,
this machine's own.

## The mrepo's folder

An mrepo is a folder, `<dir>`. The first, the boot mrepo, put in place by
`base-component-boot`, is `<work>/mrepos/boot/`; every other is placed by its
unique URI, side by side with it: `<work>/mrepos/<unique URI>/` (the
host: `mrepos/local/host/`). The mrepo that deployed it has its
position in `main`, a folder kept by an empty `.keep`, nothing of its
data; in its `avro` layer the variant at that mount point naming `link`
and its shortcut; and the link in its `links` layer's
index, at its mount point: where it is on this machine: the managing
mrepo's, in forward visibility only. The install's registry, for its system
administration, is the work folder's `mrepos/` itself, made at the
initial boot with `scripts/` beside it: nothing in an mrepo copies it.
A running mrepo sees only forward
(a URI has no `..`); outside is reached through a mapping (the work
folder's package store, named in its packages manifest).

Every mrepo has a unique URI in its runtime layer, a path: its namespace,
then its name (`<swarm>/<peer>`). What the boot mrepo creates is
`local/<name>`: the boot mrepo is `local/boot`, the host `local/host`.
A request is addressed to it by it (`to`), and an answer to its plane
outbox (`/local/host/haicc/outbox`); its boxes' records' topics are the
plane's positions (`/haicc/inbox`, `/haicc/outbox`: [haicc](haicc/)). An mrepo deployed
below `main` is in its parent's namespace, unless a node above it is a
namespace by its kind, the type its variant names in the `avro` layer
(`base-docs-haicc`, "kind"), the nearest:

- **A swarm**, `haiccing/base-package-swarm/swarm`: its name the namespace. A swarm's peer
  is deployed at `swarms/<swarm>/<name>`, below its swarm's node:
  `swarm-1/peer-1`, placed at `<work>/mrepos/swarm-1/peer-1/`.
- **A `howtos` node**, `haiccing/base-package-howto/howtos`: the root of a namespace, the
  path below it the unique URI; a how-to's key, `<org>/<package>/howto/<name>`,
  then its mrepo's name: `howtos/haiccing/base-package-crud/howto/notes/boot`
  is `haiccing/base-package-crud/howto/notes/boot`, placed at
  `<work>/mrepos/haiccing/base-package-crud/howto/notes/boot/`.
  What that mrepo deploys is in its namespace, beside it
  (`.../howto/notes/host`), a swarm's peers too.

**The rule**: a unique URI is never a prefix of another's (`swarm-1` is a
prefix of `swarm-1/peer-1`, and no mrepo): no mrepo's folder inside
another's. A deploy that would break it is refused, nothing built.

A swarm's peer can have a replica in a container, made by the
`container` protocol (`base-package-container`): a second mrepo, its
unique URI the peer's with `container` behind it
(`swarm-1/peer-1/container`), its folder beside the mrepos:
`<work>/containers/<unique URI>/`, the one folder its container can
write. The peer on the host, the bridgehead, links it at the position
`container` and reaches it through its inbox and outbox folders, as any
linked mrepo.

A peer run in a container on its own haicc install, a pair (the boot
protocol's deploy with the flag `container`), is not here now: the flag
and the pair's deploy and teardown come back with the container
package, when it is brought over.

```
<dir>/
  .git/          its layers
  haicc/inbox/   input through the filesystem: a record written here is committed
  haicc/outbox/  output: each record committed is written here too (there from the start)
  xpath/log/     the XPath log: an XPathRequest completed, written here, committed at a checkpoint
  packages/      its packages, hard linked, for Bare to run
  runtime.sock   its runtime's local connection (status, stop)
  runtime.failed why its runtime bailed out as it started (its boot hook failed); gone at its next start
```

No other layer has a folder: it is read from the repository (the `avro`
layer among them: local, in the repository only; no types laid in, its
variants from the runtime package's setup: [avro](avro/)).

## Records

Scope: the data the platform produces and keeps as records:
configuration, audit, metrics, data change records, state
(`base-docs-vision`, "Mycelium").

- **Records first** (`base-docs-avro`, "Records first everywhere,
  documents as views"): every datum a topic of data change records, a
  document a view of its latest record, a setting its topic's latest
  record. In `base`, nothing inside an mrepo is kept as a file: a
  package's files cross in as records (`base-docs-avro`, "`base` runs on
  data change records"). Built: the `runtime` layer's
  identity, service state and hooks topics; the packages manifest; the
  active protocols; the links' index; the registry link; the types held
  (an mrepo's `avro/types`, the registry's `main`). The `info` layer's,
  not yet.
- **The elementary data container is a Kafka record**, compatible with
  Kafka's record. Partial for now: only the properties needed so far,
  each added later with Kafka's name and meaning.
- **A data container naming its content's type**: the data is the
  record's `value`, of the type named in its `headers`, a map of `json`
  keyed by a declared subtype's variant name: `valueType`, the value's
  type, a declared type's internal URI (`base-docs-avro`, "Data
  shapes").
- **Data lives in topics, in Kafka's sense**, single-partition for now,
  with Kafka's functionality built basic and evolving (towards mycelium's
  p2p Kafka). State is never written directly: it is built from topics.
- **Kafka's names, wherever possible**, with Kafka's meaning: record,
  key, value, timestamp, headers, offset, topic, partition, segment,
  producer, consumer, committed offset, retention, log compaction. Our own
  additions get names of their own and say so (archiving, sealing).
- **Property names are data names** (the URI documentation), in
  records, values and header keys. Kafka's own property names already
  are.
- **JSON first.** AVRO later, with values in the form avsc gives them now.
- **A topic declared by its variant** (`avro/variants/<position>`): a
  position with none is a folder, no declared constraints
  (`request/pending/default`, `request/execute`).
- **Never a secret** in any property of any record.

## A request

One record around one request, each a declared type
(`haiccing/base-package-runtime`, `types/`: `record`, `request`;
`base-docs-avro`, "The cascade"), the record naming the request's type
in its headers. Read and written by code made for
them, no schema held at runtime: what the code writes is checked
against the types at build time, by compatibility (`base-docs-avro`,
"Build time and runtime apart"). The type of every record at a request
topic, registered in the `avro` layer as its variant
(`avro/variants/haicc/inbox.json`: `{ "type":
"haiccing/base-package-runtime/request/stream/record" }`, a stream's
record carrying a request: how XPath knows the position a topic and how
it is stored).

- **Its name**: `{ mrepo, layer, offset }`, complete when it is
  dropped: the mrepo it went to, the plane's inbox it went into, the
  offset that inbox gave, the milliseconds since the epoch
  when it arrived (given as it is dropped, never two the same; the
  mrepo's own requests from the same clock). Its identity throughout:
  on its record, and the name of its document in every layer, 13
  digits; a sender waits by it, its confirmation.
- **Its number** (`number`): given as it is admitted into
  `request/pending/default`, never two the same in the mrepo; it names
  the execution branch holding the request and its `main` pair,
  `execute/<number>/...`, and is the parent id a subrequest carries
  (`mrepo/request`, "The number").
- **A subrequest's `parent`**: `{ mrepo, number }`, the parent's mrepo
  and number; null otherwise. The parent's **`sent`**: where the
  subrequest was sent and its confirmation, `{ at, mrepo, folder,
  offset }`, its answer found by it in that mrepo's outbox
  (`mrepo/execute`, "Continuing a parent").

```json
{
  "topic": "/haicc/inbox",
  "key": null,
  "offset": 1794268800000,
  "timestamp": "2026-11-10T00:00:00.000Z",
  "headers": { "valueType": "haiccing/base-package-runtime/request" },
  "value": {
    "command": "service/start",
    "from": "terminal",
    "to": "local/boot",
    "reply": "/haicc/terminal",
    "number": null,
    "parent": null,
    "sent": null,
    "form": null,
    "processing": { "log": [], "metrics": null, "changed": [], "waiting": null, "continuation": null },
    "returned": null
  }
}
```

The record is the transport's: its `topic` is the stream it is in, and
each move writes a new record around the same request. The request is
self-contained: its `command`, the line as typed; who asked and where
its answer goes; its `number`, none until it is admitted; its `parent`
and `sent`; its `form`, the command as understood (`{ protocol,
action, uri, args, flags }`), filled as it is taken in; its
`processing`, what happened to it; what is `returned`, `done` or
`failed`, a message in natural language, its attachments.

A command is a line as it is typed: its parts in order,
`<protocol>/<action> <URI> <argument>...`.

The mrepo interprets it on its way in. The protocol alone takes its
default action: `haicc` is `haicc/goto`.

A URI in a request is relative: it has no leading slash and is read from
where its writer stands. `.` is the position itself, and so is none
given; `./x` is `x`.

- **The writer stands at `main`**, whoever it is: `.` is `main`, `host`
  is `main/host`; another layer by its flag (`layer=runtime`). The
  outside reaches `main` and nothing else; the mrepo's own, a hook or a
  request of its own (`protocol/activate . info`), are written the same
  way and are allowed any layer.

Inside, in the form, a URI is a chain of parts, kept apart so no boundary is
parsed again: the layer first, then the local root positions gone
through, then the URI as written, the last:
`["main", "host"]`, `["main", "."]`, `["main", "swarms/swarm-1",
"."]`. Outside, a URI is one, as it is written. What an action is
about, when that is not where it is executed, is an argument: `runtime/run . packages/<org>/<package>/test/validate`.

Its way: `haicc/inbox` → `request/pending/default` → `request/execute` →
`request/done`, and back through `haicc/outbox` (the `haicc` plane's
boxes over the one processing core). The inbox is taken in
first come, first served, by a pointer to the last one taken, each
request queued given its number; the queue in the order requests were
queued. `haicc/inbox`, `haicc/outbox` and
`request/done` only grow: streaming layers, a record under its offset
in folders by its digits (`<layer>/17953/179531/<offset>.json`), their
natural order the order requests arrived. The runtime keeps and reads
its own streams by storage hardcoded, internal code, its records type
checked at build time (it watches the folder and does not need XPath;
internal code may or may not use XPath); no `.layer.json` says how a
layer is stored. For code that does not know them, each has its variant, a
stream's record (`avro/variants/<layer>.json`, the runtime package's
`request/stream/record`): what XPath reads a topic by (`base-docs-xpath`,
"Structure at a medium transition"); a layer with no variant is read
there as a folder. The structure check fails a box, `request/done` or
`xpath/log` without its variant, and a `.layer.json` that says a
`structure`. A query reads one as its
records: `done/*[value/form/protocol='boot']`; as it is stored only
with `--flags physical` (`done/*/*/*`).
Requests are checked against the mrepo's API at the inbox, and again as
they execute; no type is checked where a record is read (internal is
trusted: `base-docs-avro`, "Internal is trusted"). A record that does
not read, or holds no request, is refused, completed failed with the
error inside.

## Deploying an mrepo

Two forms. A package with a `deploy.js` unpacks itself (the how-to
`unpack`): the minimal boot places its bundle and invokes its `/deploy`
in its folder, `<work>/mrepos/boot/<name>/`; its own copy of
`base-package-unpack` makes the runtime plane's folders
(`runtime/inbox/`, `runtime/done/`, each a layer), places its list from
`<work>/sources/`, lays its own `mrepo/` layers as folders, commits each
folder as its branch (p2p-git in `<dir>/.git`) and starts its runtime
last, `haiccing/base-runtime-minimal`'s bundle, `bare <bundle> <dir>`;
every step a command, its record in `runtime/done`. No hooks, no identity, no links, no `avro` layer there. What follows
is the boot protocol's form, a deploy by the parent mrepo.

One rule, to start with: a package's setup lays the variants of the
layers it brings and laid records at any position, in `lay`,
`runtime/lay` and the package check alike (`mrepo-base-request`,
`laid`); `lay` takes a clock, tick-like, the boot program's from its
fixed build time, the current time otherwise. Which layers a package
brings, for its variants, is not checked.

`boot deploy <name> <package>`, executed by the parent, names a target
package; the target's `mrepo/packages/.layer.json` lists the packages the mrepo is made
of, in order.

1. **Laid in**: each listed package's `mrepo/` part, read from its bundle,
   in that order (a later file replaces an earlier one), into the
   folder the mrepo is built from. Runtime config, the link to the
   schema registry (`avro/registry/`) and the links' index (`links/`)
   come from the last package of the list only: the one that defines
   the mrepo (the registry mrepo's package carries no link to the
   schema registry in its setup; all other packages do). A laid record (a
   JSON file at any position with a string `topic`, `offset` null, its
   value's type in its headers: the service state's first, the registry
   link's, the links' index) is stamped with its offset by the clock as
   it is laid and written under it in its topic's folder; the hook files
   (`runtime/hooks/<transition>.haicc`) become one record of the hooks
   topic; the identity written, the first record of `/runtime/identity`
   (`mrepo/runtime`).
2. **Built**: each layer committed; the boxes' folders made
   (`<dir>/haicc/inbox/`, `<dir>/haicc/outbox/`).
3. **Its packages linked**, individually, from the work folder's store;
   the packages manifest appended (`mrepo/packages`).
4. **Its runtime started**, from its own `packages/`, by its folder:
   `bare <dir>/packages/haiccing/base-package-runtime.bundle <dir>`.
5. **Its link at its mount point**, in the parent: in its `main`, its
   position, a folder kept by an empty `.keep`; in its `avro` layer the variant there naming
   `link` and its shortcut, by the runtime's internal handler
   (`exec.runtime.link`); its link in the parent's links'
   index (`mrepo/links`). In fact first, committed, then completed as
   the deploy goes on.

## Known issues

- **Known issue**: dormant.

## See also

- [layer](../howto/package-builder/layer/): A layer of its own: a package bringing a branch of the mrepo beyond the common ones.
- [mrepo-definition](../howto/package-builder/mrepo-definition/): A package that defines an mrepo: its list, the packages that mrepo is made of.
