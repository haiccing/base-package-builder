# package/assemble

A package finished: its modules, its dispatcher, its include file and its pages' menus.

## Request

- **Form**: `package/assemble <package folder> [--root=<folder>]`.

## Input

- **package folder**: the package's repository copy.
- **root**: the root the package is built from, its workspaces, platforms, `node_modules` and lockfile; the current folder by default.

## Output

- **Assembled**: its `modules/` from the modules its `package.json` names, all the way down, `modules/README.md` and `third-party.json`; `main.js` copied from `dispatcher/main.js`; `include.js`; every page's `## Links`; its mapping checked, one refused nothing written.
