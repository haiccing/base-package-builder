# /haicc

The `haicc` plane, the management plane: its inbox and its outbox, through which an mrepo is managed.

Managing the mrepo (deploy, service, crud) is this plane's. A plane is
a set of an mrepo's layers under one prefix, its own inbox and outbox, over the one processing core: `request/pending/default`,
`request/execute`, `request/done` (`base-docs-vision`, "Request
realms"). The `haicc` plane is the one built; the scheduler in front of
the core, and the other platforms' planes, are not.

## Links

- [inbox](inbox/): The records posted to the mrepo, as they came: the `haicc` plane's inbox, non-atomic, nothing removed.
- [outbox](outbox/): The records the mrepo sends, each around a request returned: the `haicc` plane's outbox, non-atomic.

## Its layers

| layer | its folder | its records' topic |
|---|---|---|
| `haicc/inbox` | `<dir>/haicc/inbox/` | `/haicc/inbox` |
| `haicc/outbox` | `<dir>/haicc/outbox/` | `/haicc/outbox` |

- **Folders, their operations folder operations**: a record is dropped
  into the inbox folder and read from the outbox folder; that the
  runtime commits them into the layers is its own process.
- **A record's topic is its plane's position**, the same form for both:
  `/haicc/inbox`, `/haicc/outbox`. Nothing checks it as it is taken in:
  internal is trusted (`base-docs-avro`, "Internal is trusted").
- **A `reply` is an address**: the asker's plane outbox by its URI,
  `/<uri>/haicc/outbox` (an mrepo's own lines; a subrequest sent on, the
  linked mrepo's own outbox, where the waiting parent's mrepo picks its
  answer up); a job's, `/<uri>/execute/<key>`; the runtime's type request to the
  schema registry, `/<uri>/avro`. Beside them, `/haicc/terminal` and
  `/haicc/pair` are reply addresses of what is no mrepo (the terminal, a
  pair's outside): `haicc` is reserved there. Never parsed for a parent:
  a subrequest's parent is its `parent`. Routing by `reply` is not
  built: every reply still goes to the answering mrepo's one outbox
  (`base-docs-vision`, "Request realms").
- **A subrequest's answer comes back through the inbox**: the runtime
  listens on the linked mrepo's outbox, picks the completed request up
  there by the waiting parent's confirmation (`sent.offset`), and
  pushes it on this mrepo's inbox, the parent's plane; the intake
  admits it as the parent's continuation (`mrepo/request`, "Commands
  sent on").
- **Streaming layers**: a record under its offset, in folders by its
  digits (`haicc/inbox/17953/179531/<offset>.json`), the runtime's own
  streams, their storage hardcoded, each with its variant, a stream's
  record, for code that does not know it; nothing removed.
- Laid in by `haiccing/base-package-runtime` (`mrepo/haicc/inbox/`,
  `mrepo/haicc/outbox/`); non-atomic, on the filesystem whatever the
  storage.
