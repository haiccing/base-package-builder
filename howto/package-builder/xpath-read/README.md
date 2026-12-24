# xpath-read

An action reading a topic through `exec.xpath`: its data by URI, logically, never by its physical path.

Action code reads an mrepo's data through logical XPath, so that
nothing it does depends on how a layer is stored (`base-docs-xpath`,
"XPath everywhere, logically", "Where it holds"). A topic is recognised
by its variant: the topic an action reads has its variant laid, by the
package that brings its layer (the how-to `variants`). The runtime's own
code, with no execution, reads hardcoded: not this.

## Steps

**In development**: these steps act on the packages where they are built, not inside an install: an `sh` procedure, no `steps.haicc`; their check is the pre-release.

```sh
# the topic's variant laid by the package that brings its layer: a record type, a stream's (<...>/stream/record) or a flat topic's (<...>/record)
ls haiccing/<pkg>/mrepo/avro/variants/<layer>/
# its latest record, as an action reads it: mrepo-base-request's latestOf (refused where it is no topic, or where no execution is given)
$EDITOR pear-full-square/<module>/external/<action>/index.js   # const rec = await latestOf(exec, '/<layer>/<topic>'); rec?.value
# more than its latest: exec.xpath itself, its XPathRequest, the latest first; take(n), all(), each reference's content() on access
#   const x = await exec.xpath('<layer>/<topic>/*'); const [ref] = await x.take(1); await ref?.content()
# a document topic changed: updateOf, the next record, written by its path (what an action writes is addressed as stored)
#   const rec = await updateOf(exec, '/<layer>/<topic>', '<type URI>', '<field>', [{ key, value }]); exec.put(pathOf('/<layer>/<topic>', rec.offset), Buffer.from(JSON.stringify(rec) + '\n'))
# its tests: a stand-in execution answering exec.xpath as an XPathRequest does (latest first, content() on access)
$EDITOR pear-full-square/<module>/test/<module>.test.js
# the check: its module's tests, its package's pre-release
tools/bare pear-full-square/base-package-builder/package-test.js haiccing/<pkg>
```

## Notes

- **Each read an `XPathRequest`**, kept as the request ends, a record of
  the mrepo's `xpath/log`: its query, how it was read, each physical
  query (`base-docs-xpath`, "Single access point").
- **A reader called from both an action and the runtime's own code**
  reads by what it is given: `readLatest` (`hookOf`, `manifestOf`).
- **The example**: `mrepo-base-protocol`'s `activeOf`, `activate`,
  `deactivate`; `mrepo-base-service`'s `stateOf`.

## See also

- [variants](../variants/): A package's setup laying variants into an mrepo's avro layer: what is at a position, by its type's URI.
