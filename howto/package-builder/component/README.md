# component

A component: several packages deployed together as one mrepo, its main empty.

Pattern: component

A component is standalone, deployed as an mrepo of its own: a list of
the packages its mrepo is made of, itself last, and the runtime config
of that mrepo. It may bring a protocol of its own, one, as any package
(no restriction on what different types can be defined). Its README
lists the same packages under `## Included packages`, siblings, in
deploy order.

## Making it

In development, where the packages are built (`howto/`, "Written where"):

```sh
# cloned from a component (the package how-to)
cp -a haiccing/base-component-docs haiccing/<new>
# its list, mrepo/packages/.layer.json: the packages in deploy order, itself last
$EDITOR haiccing/<new>/mrepo/packages/.layer.json
# its README: the menu, and ## Included packages, the same list but itself, as ../<package>/
$EDITOR haiccing/<new>/README.md
# its hooks, what its mrepo offers and when (the hooks how-to)
ls haiccing/<new>/mrepo/runtime/hooks
# its own tests: configured (the list, the hooks, against the packages in
# the sources), deployed (an install, the component deployed, what it offers asked)
SOURCES=$PWD/sources tools/bare haiccing/<new>/test/configured/run.js
SOURCES=$PWD/sources tools/bare haiccing/<new>/test/deployed/run.js
```

## Steps

The script, [steps.haicc](steps.haicc): each line as typed after `haicc`, what it answers under it; run with `howto/run`, shown here at info extraction.

## Notes

- **It defines an mrepo** (the mrepo-definition how-to): its list, its
  runtime config and its link to the schema registry are laid in from
  it, the last of the list.
- **The pages test checks** its included packages against its list.
- **A list names packages, not components**: a package that takes over
  a component's role carries that component's packages in its own list
  (the workbench, `base-solution-workbench`: the haicc component's, the
  host's role), itself last.

## See also

- [hooks](../hooks/): Hooks: the commands an mrepo runs on a status transition, a file a transition.
- [mrepo-definition](../mrepo-definition/): A package that defines an mrepo: its list, the packages that mrepo is made of.
- [package](../package/): A new package, built on a base, with the folders it owns.
