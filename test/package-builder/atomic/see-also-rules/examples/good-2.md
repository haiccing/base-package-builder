# program

A program beside an mrepo: a placed package's `/run` entry started as its own process by a hook, ended with the runtime.

## Steps

- The program's package placed; a hook written that starts it when the mrepo starts.

## See also

- [hooks](../hooks/): Hooks: the commands an mrepo runs on a status transition, a file a transition.

=== howto/package-builder/hooks/README.md

# hooks

Hooks: the commands an mrepo runs on a status transition, a file a transition.

A package that has something done when its mrepo starts or stops writes
it as a hook, `mrepo/runtime/hooks/<transition>.haicc`.
