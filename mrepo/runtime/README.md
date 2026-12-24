# /runtime

The runtime's data: the mrepo's identity, its hooks, and the service state where it has a service.

The layer is atomic, its data records first: its identity, its service
state and its hooks topics of records, a setting its topic's latest.
Its identity is written when the mrepo is deployed; its hooks and its
service state's first record are its runtime config, laid by the
package that defines the mrepo, the last of its list.

## Identity

A topic, `/runtime/identity`: a record a file under its offset
(`/runtime/identity/<13 digits>.json`), its value of the runtime
package's type `identity`, `{ "uri": "local/host" }`, the mrepo's unique
URI: a path, its namespace then its name (`<swarm>/<peer>`), with
`local` as the namespace of what the boot mrepo creates; its latest
record the identity. Its first is written when the mrepo is deployed,
its offset and timestamp the same time (the boot's at its fixed build
time); a package lays none. The runtime addresses the mrepo
by it: a request to it names it (`to`), an answer to its plane outbox is
`/<uri>/haicc/outbox`. Without one, the mrepo's name is used.

## Service states

The service states and what each allows:

| state | allowed |
|---|---|
| booted | `initialise` |
| initialised | `start`, `shutdown` |
| started | `stop`, and the protocols behind the service's door |

The state is a topic, `/runtime/service-state`: a record a move, its
value of the service package's type `service-state`, `{ "state":
"booted" }`, its latest record the state now. Its first is laid by the
package that defines the mrepo, the last of its list
(`runtime/service-state/first.json`, a
record with its `offset` null, its timestamp when it was written, its
value's type in its headers), stamped with its offset as it is laid;
each move appends one after the latest.

The state comes with `base-package-service`, in every mrepo's list but two
with no service: the boot mrepo, the root (nothing upstream manages it),
and the schema registry;
its actions and the states that allow each are that protocol's config.
A request its state does not allow is received and refused, answered
`not now`, not held. No request is asked whether a protocol is active
for now, the mrepo's own lines (its hooks) nor any other
(`mrepo/protocols`, "Gate"): the door is closed to the outside.
`service/stop` and `service/shutdown` leave the runtime running: only a
teardown stops it.

## Hooks

What the mrepo runs on a status transition, its lines simple commands,
standing at `main`. One topic, `/runtime/hooks`: its value the document
of the mrepo's hooks by transition, the runtime package's type `hooks`
(`{ hooks: { <transition>: hook/script } }`, each `{ text }`, a
declared variant of `script`, its type naming its handler, the
runtime), its variant `avro/variants/runtime/hooks`,
`.../hooks/record`. Made as they are laid from the defining package's
files, `mrepo/runtime/hooks/<transition>.haicc`, one record (`runtime/lay`
replaces the document the same way); read by its latest (`hookOf`: a
service transition's through `exec.xpath`, the runtime's own at its
start hardcoded).

```
mrepo/runtime/hooks/boot.haicc           protocol/activate . info
                                         protocol/activate . service
mrepo/runtime/hooks/commission.haicc     service/initialise
                                         service/start
mrepo/runtime/hooks/initialise.haicc     info/extract
mrepo/runtime/hooks/start.haicc          protocol/activate . boot
mrepo/runtime/hooks/stop.haicc           protocol/deactivate . boot
mrepo/runtime/hooks/decommission.haicc   boot/teardown <what it deployed>
```

- `boot`: run by the runtime as it starts, every time, after it has
  activated the protocol protocol itself; nothing else is taken from the
  inbox until its lines are done. The activations only: an mrepo's
  setup is its `initialise`, a visible state.
- `commission`: run by the runtime after `boot`, at every start (a
  deploy; a restart, a replica's with its container, runs it again: its
  lines idempotent, nothing recorded); the deploy waits for it, a line that fails failing the deploy with nothing
  of the mrepo left. What the mrepo does once deployed: its components
  deployed first, each commissioned by its own (the cascade), then its
  service initialised and, as its package says, started.
- `decommission`: run when a teardown asks, before the runtime is
  stopped: what it deployed torn down, each teardown decommissioning that
  one. A line that fails stops the teardown, nothing removed.
- `initialise`, `start`, `stop`, `shutdown`: run by the service; the
  transition waits for its lines, then moves the state. A line that
  fails fails the transition: the state stays.
- Each line a request of the mrepo's own, internal, recorded; the first
  that fails ends the file. Only the package that defines the mrepo
  drops them in.

## Process

The runtime is a process, one an mrepo, started from the mrepo's own
`packages/` by its folder (`bare <dir>/packages/haiccing/
base-package-runtime.bundle <dir>`): it holds the store as its single
writer, serves a local connection (`<dir>/runtime.sock`: `status` (its
commission's state in it), `stop`, `decommission`;
a short path in the temporary folder when that one is too long), loads
every protocol its linked packages offer, fires its `boot` hooks, then
its `commission`, and runs the requests in turn. It names no protocol
itself.

It runs until it is stopped: a parent's teardown stops its child's.

## See also

- [commission](../../howto/package-builder/commission/): A package's commission and decommission: what its mrepo does once deployed, and before its teardown.
- [hooks](../../howto/package-builder/hooks/): Hooks: the commands an mrepo runs on a status transition, a file a transition.
- [service](../../howto/package-builder/service/): A service-managed mrepo: its state booted, initialised, started, moved by the service protocol.
