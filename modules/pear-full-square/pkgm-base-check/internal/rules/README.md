# rules

Checks a module, or a package's own code, against the code rules.

## Signature

- **checkModule**: `checkModule(dir, { modules })`: a module's folder; `modules`, the modules' names.
- **checkPackage**: `checkPackage(dir)`: a package's own files, its `modules/` and `test-reports/` aside: its code, its READMEs, its scripts, its config.
- **The references only**: `checkPackage` checks the references only, as a package reaches its modules by path.

## Returns

- **Problems**: `[{ file, check, detail }]`; none expected.

## Checks

- **structure**: a method directory has its `index.js` and its README.
- **imports**: an import stays in its module, or names another module.
- **transient**: nothing of where it was made: its notes, a link to it, `dev-env-<n>`, a mention of it, the words.
- **console**: nothing printed; a print that is meant says why.
- **catch**: an error caught is used; one taken without looking says what is expected.
- **cause**: an error thrown in a catch carries the one caught.
- **logging**: a function handed the execution context logs, or says where its entries are, or why it has none; a level written is one there is.
- **request**: what is the request's is not done by an action: no time taken, no failure returned as a value, no entry of the boundary's kind.
- **Where the last five are read**: from a module's own code, its tests aside, `test/`, `validate/`, `*.test.js`, and not from a package's own entry points.
- **A decision said**: a decision made in the code is said there, in a remark on the line or in the comment lines right above it.
- **The remarks**: `// console: <why>`, `// catch: <what is expected>`, `// log: <where, or why none>`, `// time: <why>`.

## Also exported

- **jsFiles**: `jsFiles(dir)`: the `.js` files of a folder, its `node_modules` aside.
- **checkText**: `checkText(text)`: the last five checks on one file's text: `[{ check, detail }]`, each detail with its line.
