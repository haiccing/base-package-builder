# /protocols

The mrepo's external API: the protocols that are active, one topic, the document of their configs by name.

Every linked package's protocols are loaded as the runtime starts. This
layer is the active set, one topic (`/protocols`), an
`active-protocols`, each a `protocol-config` by name.
`protocol/activate` adds one, `protocol/deactivate` takes it out, a
record a change; the hooks call them. Nothing gates on it for now
("Gate"). The layer is atomic.

```
/protocols/<13 digits>.json    a record, its value { protocols: { <name>: <its config> } }
```

## Protocols

A package's protocols, together of one overall concern: the protocols
an mrepo has are those of the packages in its list, each documented by its package (`info/get
<package>`).

## Config

```json
{
  "package": "haiccing/base-package-service",
  "description": "...",
  "actions": {
    "start": { "uris": ["."], "states": ["initialised"], "description": "..." },
    "deploy": { "uris": ["<name>"], "target": true, "args": ["package"], "description": "..." }
  }
}
```

- `uris`: where the action is offered, written as the outside writes a
  URI, standing at `main`: `.` the mrepo itself, `<name>` any one
  segment, `swarms/**` everything below, `**` anywhere.
- `target`: the action needs a target. `.` is the mrepo itself, which one
  cannot deploy or tear down; a URI left out is `.`. Without one:
  `missing argument: target`.
- `args`: the action's arguments by name, in order; one ending in `?` is
  optional. One not given: `missing argument: <name>`.
- `states`: the service states that allow the action, for one that moves
  the state: the service's own.
- `default`, on the protocol: the action taken when a command names the
  protocol alone. `haicc` is `haicc/goto`.

## Gate

Built: the check asks nothing of activation, and nothing gates on it
for now: every protocol action can be requested (a minor issue while
the core is implemented). The active protocols' latest
record is read by what asks whether one is active (`haicc/goto`'s
dispatch).

A request from the inbox is allowed when its protocol is loaded, its
action configured, what the action needs given, and its URI one the config
names; and, as it executes, for an action that names its states, when
the service is in one of them. What is not there is said with what is
(a protocol not loaded, with those loaded).

## Hooks

When a protocol is active is decided by hooks, the hooks record of the
package that defines the mrepo, in its runtime layer (`/runtime/hooks`):

- at `boot`: what the mrepo always offers. An mrepo without a service
  offers everything it does this way.
- at the service's `start` and `stop`: what sits behind its door.

So a closed mrepo can still be inspected and tested: `runtime` and `info`
are activated at boot. The `protocol` protocol itself is activated by
the runtime as it starts, its own request (`protocol/activate .
protocol`), before the boot hook: opening and closing is the hooks'
business.

## Later

Local protocols, registered at the path of a `main` section and available
there and below only, are not built.

## See also

- [hooks](../../howto/package-builder/hooks/): Hooks: the commands an mrepo runs on a status transition, a file a transition.
- [protocol-package](../../howto/package-builder/protocol-package/): A package bringing protocols: their configs in protocol.js, their actions in a module of its own.
