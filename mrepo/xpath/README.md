# /xpath

The XPath machinery's own layers: what assists a query operationally, apart from the mrepo's data and its requests.

A namespace of its own, structured as fits it without being mixed in
with other concerns. Non-atomic, on disk. Its first layer:

| layer | |
|---|---|
| `log` | the physical log: what the physical side did for each query, a record an `XPathRequest`, naming the request that made it |

## The log

- **A record of the log, an `XPathRequest` completed**: its value the
  `XPathRequest`'s history
  (`haiccing/base-package-runtime/xpath-request`, the request that made
  it named in it), the record the composed
  `haiccing/base-package-runtime/xpath-request/stream/record`, the topic's
  variant; a request that made several, several records. Built, for
  those made through `exec.xpath`: the request it is of (its
  mrepo, its offset, its number) and its command; the logical query and
  how it was read (`mode`, the storage's structure `type`); each
  physical query its logical one stood for: from where (said as text),
  its text, how many it gave, how long it took, `fixes` where it fixed
  the set; how many were read, how it ended (`base-docs-xpath`, "Single
  access point").
- **Written as a file, committed at a checkpoint**: an execution writes
  its record into the layer's folder, `<dir>/xpath/log/`, when it ends:
  no commit, so a read stays a read: before its request's own record is
  made, so a record that cannot be written is said in the request's
  log (`warn`); where the mrepo's storage has no checkpoint of this
  folder, none is written. The runtime commits the folder's new
  records apart from any request: when it is idle, and at least every so
  many passes while it is busy. A commit there says nothing of one
  request: a record names the request it is of. Between
  checkpoints the newest records are in the folder, not yet in the layer.
- **Its own reads are not logged**: a request reading the `xpath`
  layers writes no record there.
- **To come, each under its own name**: indexes; what a query needs
  again and again, kept (nothing until a measurement asks for it).
