# /links

Every link of this mrepo, one topic, the index: what this machine knows of each. Atomic. For the mrepo's own use.

In every mrepo (`base-package-runtime` brings the layer and its index's
type). Everything needed to manage a link is in the index, and stays
on this machine; the shortcut, what shows it, is structure data in the
`avro` layer, at its position.

## The index

The shortcut at a position, `avro/shortcuts/main/<position>.json`, the
mrepo's URI; a link found by its mount, one link a mount; no key.
Replication is not in scope.

Built: a link is at its mount point, in
whichever layer, the variant at that location naming its type
(`avro/variants/<mount point>`, `{ type }`): one type, `link`, what a
link holds (its mrepo's `uri`, and what the mount point needs beside
it). The `links` layer holds one topic, the
index: each record's value a `link-index`, `{ links: [ ... ] }`, the
array of every link of the mrepo (is-like an array of links), full
coverage, each with its mount point and its data from there. Not
changed entry by entry: generated from the end result, all links
selected and written as one new record (a deploy builds the mrepo's
structure without the index, then generates it; so does every change
of a link). Until that selection is built (the query
`//*[type='link']`, the logical XPath reading the variants): the
package that defines the mrepo holds the links index it requires, laid
as a record with its setup. Links are in every mrepo, not only one
that deploys: a setup lays them as the mrepo itself is deployed (every
mrepo has its link to the schema registry); so the `links` layer and
its index are brought by `base-package-runtime`, in every mrepo, the
index's type `link-index` declared there beside `link`; an entry is
identified by its mount point's URI (`mount`: `main/host`,
`avro/registry/link`), by which the helper adds and removes it. A
deploy creates its link at its mount point and, with it, invokes the
helper that updates the index, a teardown the same to remove it. The
`links` layer may later store additional information about the
various links, not in scope.

As built: the defining package's setup lays the index it requires
(`mrepo/links/first.json`, a laid record: its registry link; the
registry component's, empty); a deploy adds its link and a teardown
removes it through the helper (`mrepo-base-xpath`'s `relink`, by mount
point), each a new record; the selection of all links that would
generate it is not built. A record of the index, its value a
`link-index`:

```
/links/<13 digits>.json
{ ..., "headers": { "valueType": "haiccing/base-package-runtime/link-index" },
  "value": { "links": [
    { "mount": "avro/registry/link", "uri": "local/avro-registry" },
    {
      "mount": "main/host",
      "uri": "local/host",
      "at": "host",
      "how": "deployed",
      "folder": "../local/host",
      "package": "haiccing/base-component-haicc",
      "packages": ["haiccing/base-package-info", "..."],
      "layers": { "main": "...", "...": "..." },
      "scripts": ["..."],
      "runtime": { "pid": 4242 },
      "commission": "done",
      "service": "started"
    }
  ] } }
```

Each field's reader, as the `link` type names it:

- `mount`: its mount point's URI, what it is identified by in the
  index, one link a mount: read by the helpers (`relinked`, `mountedAt`:
  XPath's walk at a link, the boot protocol's child) and `haicc/mrepos`
  (`main`'s links only).
- `uri`: the linked mrepo's unique URI: read by the runtime's request
  for a type (the registry link), `haicc/mrepos`.
- `at`: the position in `main` that links to it: read by
  `haicc/mrepos`.
- `how`: how the link came about: `deployed` here, by the boot protocol;
  `container`: the mrepo's replica in a container, made by the
  container protocol: read by teardown, redeploy.
- `folder`: where the mrepo is on this machine, from this mrepo's own
  folder. An mrepo is placed by its unique URI under the work folder's
  `mrepos/`, side by side with the others; a replica under its
  `containers/`: read by `linkOf` (where a command sent on goes).
- `package`: what it was deployed from: read by deploy (a repeat),
  redeploy. `packages`, `layers`, `scripts`, `commission`, `service`:
  what it was deployed with: read by nothing yet.
- `runtime`: the process running it, when it has one: read by teardown.

## Written and read

- **Written by a setup and the boot protocol**: the defining package
  lays the index; `boot/deploy` adds its link (its index written again
  as the deploy goes on), `boot/teardown` removes it, `boot/redeploy`
  does both, each on its latest read through `exec.xpath` (`latestOf`).
  Read by its latest record: XPath's walk at a link, by itself; the
  boot protocol's `child`, through `exec.xpath`; `haicc/mrepos`, of
  another mrepo, hardcoded; a tombstone none.
- **Where a shortcut leads** is read here: a command sent on at a
  shortcut goes to the folder its link names.
- **Not keyed on the mrepo's URI**: a link is found by its mount, and
  from an mrepo or a position by what the index says, in
  the record form (`*/value/links[uri='local/host']`,
  `*/value/links[at='host']`): the mrepo's own lookups, either way. A
  query over the topic reads all its records, not its latest
  (`base-docs-hdlc`, `known-issues`).
- **Not for the outside**: what an install's mrepos are is the work
  folder's `mrepos/`, the install's registry, its system
  administration's ([main](../main/), "The registry").

## In other layers

A link in another layer than `main` (`base-docs-haicc`, "link"): the
link to the schema registry in the `avro` layer, one topic
`avro/registry/link`, of type `haiccing/base-package-runtime/link`, the
URI it points to and nothing per deploy, a laid record of a package's
setup ([avro](../avro/)); in the index too, at its mount point
(`avro/registry/link`), laid with it by the defining package.

## Not yet

A link to an mrepo that was not deployed here; a swarm's peers in
containers.
