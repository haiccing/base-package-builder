# /main

The mrepo's data: what it is for. Atomic: written by the runtime, one
commit at a time, only through a request's execution.

A section of `main` can have protocols of its own (`/protocols`). From
outside, `main` is all of an mrepo that a request can name.

## Nodes

Structure in `main` is made of nodes. A node is a position, a folder,
kept in git by an empty hidden file, `.keep` (a name starting with a dot
is no URI's); what it is, its kind, is structure in the `avro` layer;
its data, records: a topic's, in its folder.

```
/main/swarms/.keep                               (empty)
/main/swarms/swarm-1/.keep                       (empty)
/avro/variants/main/swarms/swarm-1.json          { "type": "haiccing/base-package-swarm/swarm" }
/main/notes/.keep                                (empty)
/avro/variants/main/notes.json                   { "type": "<a note's type>/record" }
/main/notes/1796202977583.json                   { ..., "value": { "text": "buy milk", "state": "new" } }
```

- **A folder has no document**: `.node.json` is retired; a node's data
  is its topic's records; a query reading a node's data from its
  position (`swarms/*[state='started']`, its latest
  record's value) waits (a boundary crossed). Filters on a topic's
  records, by their data, are a query's (`notes/*[value/text='a']`).
- **Its kind, structure** (built): a node that needs it has a variant at
  its position naming its type (a swarm's,
  `haiccing/base-package-swarm/swarm`; a `howtos` node's,
  `haiccing/base-package-howto/howtos`); one that needs none has
  none, a plain position. A node's kind is written by the package that
  owns it (the swarm's, the how-to's), through the runtime's internal
  handler; never by `crud`.
- **A position is a folder** (built): a position the structure makes (a
  link's, a deploy's, a topic's) has its folder in its layer, kept by
  `.keep`, so the walk finds positions by their folders. A node with a
  kind, the same: its variant and its folder (a variant with no folder
  is not seen by the walk).
- **Its data, records in its own folder** (its data built with crud):
  what `.node.json` held splits between structure (the `avro` layer)
  and data, possibly
  overlapping. A node's data is a flat topic in its folder, its variant
  a record type (`<type>/record`), its records named by their offset
  (13 digits), the latest its data, a tombstone none. Not built: its
  child nodes as the folders beside them (the walk reads a topic's
  position as its records only); a linked node's data of its own.
- **Added to by `crud`** (deploy makes mrepo links; other ways of
  linked data are not decided yet, not in scope): crud adds data change
  records to a topic that exists, its structure in place (laid by the
  package that
  defines the mrepo); it makes no position, no topic, no link, gives no
  node a kind. `crud/create notes '{"text":"buy milk"}'` adds a record,
  its value resolved to the topic's type; `crud/delete notes` a
  tombstone; `crud/read notes/*` reads them (`base-package-crud`).
- **A node's children** are the folders in it.

## Shortcuts

A shortcut is a node whose data originates elsewhere: another mrepo,
linked at that position. It is structure data, registered in the
`avro` layer at its position, `avro/shortcuts/main/<position>.json`,
`{ "mrepo": <its unique URI> }`, beside the variant there naming `link`
([avro](../avro/)), both written in one commit by the runtime's
internal handler; in `main`, its folder:

```
/main/host/.keep                         (empty)
/avro/variants/main/host.json            { "type": "haiccing/base-package-runtime/link" }
/avro/shortcuts/main/host.json           { "mrepo": "local/host" }
```

- **One link a mount** (currently; extended to more when data layers
  are implemented): a child deployed there. The link's key is gone.
- **What is needed to show the link**, nothing that is local to a
  machine. What the deploying mrepo knows about the child, where it
  is, the package it came from and its runtime's process, is in its
  [links](../links/) layer, at its mount point (`main/<position>`).
- **Managed by the boot protocol**: `boot/deploy` makes the position (its
  folder, `.keep`) and its link, `boot/teardown` removes both: a link
  is the deploy's alone, `crud` does not make or remove one.

## Resolving

A URI is resolved inside the mrepo it is in (`mrepo-base-xpath`): a
position is a link when its variant names `link`, a mandatory chunk
end (`base-docs-xpath`, "Shortcuts").

- **A URI is a query.** It names one node, or selects several: a `*`
  for every child, a filter for those it holds for: a topic's records
  by their offset (`notes/*[@offset>=1796202977583]`), positions in a
  plain tree (`swarms/*[2]`). A leaf in a filter is a key of a file's
  document, a record's among them (`notes/*[value/text='a']`); a URI can
  go on inside one, to a value there. A folder has no document; reading
  a node's data from its position waits.
  A key is written in its URI form, in a filter too: `publicKey` is
  `public-key`; a capital there is no valid URI. A list in a document
  is a child that repeats: `tags` is every item, `tags[2]` the second;
  a position counts from 1, in the tree as well (`swarms/*[1]`).
  What of XPath is read: `mycelium-xpath`'s README. Quoted at a command
  line, its stars and brackets being the shell's too.

- **Where a shortcut leads on this machine** is read from the
  [links](../links/) layer: the link's record there, at its mount
  point, says the mrepo's folder, with its inbox and outbox
  folders inside (`haicc/inbox`, `haicc/outbox`). The shortcut at `host` leads to
  `<work>/mrepos/local/host/`. `main` itself holds what is needed to show
  a link, nothing that is local to a machine.
- **A shortcut stops it.** What is below a shortcut, and its document,
  is in the mrepo it leads to. A command's own URI does not run through
  one: `crud/read host/swarms` reads nothing past `host`. The way
  across is `haicc`: `haicc host crud/read swarms`, or
  `haicc host/swarms crud/read .`: what is left of the URI goes on with
  the command, from one local root to the next.
- **One shortcut at a time.** A `haicc` URI that reaches a shortcut
  among other positions, or several shortcuts, is refused, `not yet`, until the query has its
  union (not built).
- **Own shortcuts only.** An mrepo resolves its own; those of a linked
  mrepo are not visible from here.

## The registry

The install's registry is the work folder's `mrepos/`: a folder each
mrepo, by its unique URI, for the install's system administration. No
mrepo keeps a copy in its `main`: what an mrepo deployed it sees through
its own links, its shortcuts and its links layer, forward only.

```
haicc . crud/read "*"                          what the boot mrepo linked
haicc . crud/read "*" --flags layer=links      its links' records
```

## Later

What XPath does across linked mrepos: a selection that crosses several
links or mixes them with local nodes (the union), several sources and
local data combined at one node; descendants, positions, the other
functions.
