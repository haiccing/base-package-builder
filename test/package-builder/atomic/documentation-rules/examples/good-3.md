# notes

A package keeping notes: a folder of notes, a file a note, read by its own action.

## Steps

- **The package set up**: `package/create-module <package folder> <org>/notes`, its module there.
- **A note written**: a file in `notes/`, its first line its title:

  ```
  Shopping
  bread, milk
  ```

- **Its handler**: a function in the module that answers each note's title.
- **The action declared**: its folder `protocols/notes/list/`, its page and its record, which names the handler you wrote.
- **Assembled and tried**: `package/assemble <package folder>`, then `notes/list`; expect: `Shopping`.
