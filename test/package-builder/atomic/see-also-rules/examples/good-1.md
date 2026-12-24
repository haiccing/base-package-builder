# mrepo/runtime

The runtime's data: the mrepo's identity, its hooks, and the service state where it has a service.

## Hooks

- **hooks/<transition>.haicc**: the commands run when the mrepo changes status, a file a transition; a package brings its own.

## See also

- [hooks](../../howto/package-builder/hooks/): Hooks: the commands an mrepo runs on a status transition, a file a transition.

=== howto/package-builder/hooks/README.md

# hooks

Hooks: the commands an mrepo runs on a status transition, a file a transition.

A package that has something done when its mrepo starts or stops writes
it as a hook, `mrepo/runtime/hooks/<transition>.haicc`.
