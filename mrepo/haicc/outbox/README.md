# /haicc/outbox

The records the mrepo sends, each around a request returned: the `haicc` plane's outbox. Non-atomic; its one writer, the runtime.

Each is for where the request's `reply` says.

## What goes out

What a request attached goes with it as it is, the wrapper, its content
base64 text: whoever collects it carries it on untouched.

Each record, its topic the plane's outbox, `/haicc/outbox`, is committed,
then written into its folder, `<dir>/haicc/outbox/`, made when the mrepo
is built, so it can be watched from the start. A sender waits for its
request's completed form there, under the offset it was given
(`mrepo-base-request`'s `completed`); a parent's mrepo picks its
child's answer up from the child's outbox folder, by the confirmation
it waits by (`sent.offset`), and pushes it on its own inbox, the
parent's continuation. A subrequest's answer is kept here, its `reply`
this outbox: it is not sent on.
