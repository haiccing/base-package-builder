# service

A service-managed mrepo: its state booted, initialised, started, moved by the service protocol.

Pattern: service

Every mrepo is service managed but two with no service, the boot mrepo
(the root) and the schema registry: `mrepo/runtime/service-state/first.json`, its service state
topic's first record, laid (stamped with its offset as it is laid), the
service package in its list. It starts `booted`; `service/initialise`, `start`, `stop`,
`shutdown` move it, each running its transition's hooks first. Its setup
is its `initialise` hook; what sits behind its door is activated at
`start`. Its `commission` brings it into service after its deploy.

## Making it

In development, where the packages are built (`howto/`, "Written where"):

```sh
# its state as it starts: its topic's first record, laid (its offset null, given as it is laid)
mkdir -p haiccing/<pkg>/mrepo/runtime/service-state
cat > haiccing/<pkg>/mrepo/runtime/service-state/first.json <<'END'
{ "topic": "/runtime/service-state", "key": null, "offset": null, "timestamp": "<when it is written>", "headers": { "valueType": "haiccing/base-package-service/service-state" }, "value": { "state": "booted" } }
END
# the service protocol in its list, before the package that defines it
$EDITOR haiccing/<pkg>/mrepo/packages/.layer.json
# its setup in its initialise hook, not at its runtime's start
$EDITOR haiccing/<pkg>/mrepo/runtime/hooks/initialise.haicc
# brought into service by its commission, after its deploy
printf 'service/initialise\nservice/start\n' > haiccing/<pkg>/mrepo/runtime/hooks/commission.haicc
```

## Steps

The script, [steps.haicc](steps.haicc): each line as typed after `haicc`, what it answers under it; run with `howto/run`, shown here at info extraction.

## Notes

- **The service's own actions** are each allowed in a state: their
  config's `states`.

## See also

- [commission](../commission/): A package's commission and decommission: what its mrepo does once deployed, and before its teardown.
- [hooks](../hooks/): Hooks: the commands an mrepo runs on a status transition, a file a transition.
