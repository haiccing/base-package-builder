# package/assemble

A package finished: its modules, its dispatcher, its include file, its mapping, its bags' index and its pages' menus.

## Request

- **Form**: `package/assemble <package folder> [--root=<folder>]`.

## Input

- **package folder**: the package's repository copy.
- **root**: the root the package is built from, its workspaces, platforms, `node_modules` and lockfile; the current folder by default.

## Output

- **Assembled**: its `modules/` from the modules its `package.json` names, all the way down, `modules/README.md` and `third-party.json`; `main.js` copied from `dispatcher/main.js`; `include.js`; `handlers/mapping/mapping.json` from every action's record, `protocols/<protocol>/<action>/action.json`, its own and its bases'; `test/bags.json`, each bag's name and its folders, atomic and composite; every page's `## Links`; every `## See also` refreshed, no link added.
- **Refused, nothing written**: an action's folder without its record, or a mapping its check refuses.
- **An owned mapping kept**: a package that declares `handlers/mapping/` owned keeps its mapping as written, nothing generated, its action folders not read for records.
