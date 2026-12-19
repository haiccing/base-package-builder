# /haicc/inbox

The records posted to the mrepo, as they came: the `haicc` plane's inbox. Non-atomic. Nothing removed.

## Its folder

Its folder, `<dir>/haicc/inbox/`, is the way in: a record dropped there
(whole, renamed into place; the path made if missing), its topic the
plane's inbox, `/haicc/inbox`, its offset given under the folder's lock
(the one drop method, `mrepo-base-request`'s `drop`). The folder is the
layer's working tree: the runtime commits what came after the layer's
last, then takes in what the layer's new commits added. The runtime
watches the folder: a record is taken in as it is written, not at a next
look.

Who drops there: the mrepo's parent directly (the child is in its view),
the `haicc` command into the root, an mrepo into a linked one's (a
command sent on), the runtime into its own (a subrequest's answer, picked
up from the linked mrepo's outbox: the parent's continuation), any
sender through the drop method.
