# documents

An mrepo that documents every package the install's sources offer, beyond the packages it is made of.

Pattern: documents

A list (`mrepo/packages/.layer.json`) with `"documents": "sources"`: its
info extraction reads, besides its own packages, every package the
install's sources offer (the folders its packages manifest records),
each where its source has it, read only. Nothing of them is placed in
the mrepo or runs. Their pages are split on package, each below its
organisation, in its own context. What the install can install is what
is documented: the docs mrepo, the install's manual.

## Making it

In development, where the packages are built (`howto/`, "Written where"):

```sh
# the list: what the mrepo is made of, and what it documents beyond it
$EDITOR haiccing/<pkg>/mrepo/packages/.layer.json   # "documents": "sources"
# its hooks: the build at initialise, removed at shutdown
$EDITOR haiccing/<pkg>/mrepo/runtime/hooks/initialise.haicc   # info/extract
$EDITOR haiccing/<pkg>/mrepo/runtime/hooks/shutdown.haicc     # info/clear
# its README: what it documents, beside its included packages
$EDITOR haiccing/<pkg>/README.md
```

## Steps

The script, [steps.haicc](steps.haicc): each line as typed after `haicc`, what it answers under it; run with `howto/run`, shown here at info extraction.

## Notes

- **Only `sources`**: a list documents nothing else.
- **`initialise` again** adds what is new in the sources; **`shutdown`**
  removes the build, `initialise` builds it again.
- **Nothing of a documented package runs**: it is not in the mrepo.
