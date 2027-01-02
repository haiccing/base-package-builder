# package

The context of a package: built from its copy, brought up to its base and modules, compared with its release.

## Links

- [assemble](assemble/): A package finished: its modules, its dispatcher, its include file, its mapping, its bags' index and its pages' menus.
- [bundle](bundle/): A package written as a Bare bundle into a sources folder.
- [test](test/): A package pre-released: its tests run from its bundle, in full or what changed since its release, its report written.
- [diff](diff/): A package against its release bundle, file by file.
- [base-update](base-update/): A package brought up to its base, from sources.
- [module-update](module-update/): A package's modules brought up to their repositories, from sources.
- [create-module](create-module/): A module set up in a package: its structure in the package's `modules/`, the package naming it.
- [see-also](see-also/): A package's how-tos linked from the pages whose reader needs them, chosen by an agent.

## Concepts

- **Package**: a repository copy, its build state: its own files, its base folders and its carried modules.
- **Assembled**: its generated files written, `modules/`, `include.js`, `handlers/mapping/mapping.json`, `test/bags.json` and every page's `## Links`; `main.js` copied; every `## See also` refreshed.
- **Pre-release**: its tests run from its bundle, in full, its report its proof, or what changed since its release alone, its report no proof of the package.
