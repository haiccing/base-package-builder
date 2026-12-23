# bags-index

The index of a package's bags, generated at assembly.

## Index

- **How it is built**: `bagsOf(folder)` calls `readdirSync` on `test/`, then for each family on `atomic/` and `composite/`, filters with `statSync(p).isDirectory()`, and pushes `${family}/${kind}/${name}` into `index[name] ??= []`.
- **Sorting**: `Object.keys(index).sort()`, then each array sorted with the default comparator.
- **Writing**: `JSON.stringify(index, null, 2) + '\n'` into `test/bags.json` with `writeFileSync`, after `mkdirSync(..., { recursive: true })`.
