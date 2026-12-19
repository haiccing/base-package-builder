# /execute/<number>/<target>

Execution branches: a request's own, by its number, holding its work until it is squashed into its target.

A request is processed on branches of its own, never in a shared place.
Each is made from its target's head, squashed into that target only,
then removed. A failed request's branches are discarded, nothing
squashed. No history is kept here: `request/done` has it.

```
/execute/<number>/main              its writes to main
/execute/<number>/runtime           its writes to the runtime layer
/execute/<number>/request/execute   its own record: the principal
```

Derived, not a layer of its own.

## Squashed

At the request's end each branch that moved becomes one commit on its
target, the request's, its only parent the target's head. What the
request did on its branch, commit by commit, stays out of the target's
history.

## Principal

The request a branch is named after is its principal: the branch id is
the request's number, given as it was admitted (`mrepo/request`, "The
number"); its record there is under its name, its offset. A request goes
from `request/pending` straight onto
`execute/<number>/request/execute`, and that branch only ever adds: the
principal, what it waits for, its continuation (a subrequest's answer: a
child's response, or a job's), its completion. Then it
is merged into `request/execute`, a plain merge: the request's record
keeps its steps.

## Waiting

A request branch that is not being processed has a waiting principal: it
has submitted a subrequest, which carries its `parent` (`{ mrepo,
number }`), and says how it continues (`processing.waiting`,
`{ resume }`). The parent's processing exits there, its state kept on
its branch; nothing goes to the outbox yet. The subrequest's answer,
completed, is its continuation: queued in `request/pending/default`
under an offset of its own, then added to the parent's branch, found by
`parent.number`, a record of its own beside the principal; then both go
to `request/done`. One subrequest a request at a time.

- **A command sent on** to another mrepo: where it went and its
  confirmation are on the parent (`sent`, `{ at, mrepo, folder, offset }`);
  its answer picked up from that mrepo's outbox folder by the runtime
  and pushed on this mrepo's inbox, admitted as the continuation
  (`mrepo/request`, "Commands sent on").
- **A job** (`exec.wait`): nothing sent; its output handed to the
  runtime as the job's promise ends and queued under the offset the job
  reserved.
- **A job and a restart**: a job runs in the runtime's memory, and its
  output stays queued in memory until it is admitted into
  `request/pending/default`. After a restart its parent waits for
  ever: a known issue (`base-docs-hdlc`, `known-issues`). The
  waiting request timing out is the `execute` layer's housekeeping, not
  built (`base-docs-vision`, "Mycelium", its bullet "Synchronous request
  processing").

## Continuing a parent

One rule, declared by the action when it sends a subrequest:
`processing.waiting.resume`. Execute takes the
parent up when its continuation is on its branch (the parent found by
its number, its continuation by `parent.number`), nothing else.

- **`resume: false`** (a command passed on): the parent is returned with
  the child's answer as its own; its action does not run again.
- **`resume: true`** (an action that goes on with the answer, a job's):
  the parent's action is executed again on its branch, its `main` pair
  as it left it, handed what came back (`exec.resumed`), and continues
  from there.
