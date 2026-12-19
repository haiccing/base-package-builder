# bundle

The builder's context: a package built and released, and what passes between it, its base and its modules.

## Links

- [compare](compare/): Two bundles compared file by file.
- [diff](diff/): A package's build against its release.
- [validate](validate/): A bundle checked against the root it was built from.
- [base-diff](base-diff/): A package's bundle against its base's repository, by the base folders.
- [base-push](base-push/): A push request of a package's changes to its direct base, from its bundle.
- [base-update](base-update/): A package brought up to its base, from sources.
- [module-push](module-push/): A push request of a package's changed modules, from its bundle.
- [module-update](module-update/): A package's modules brought up to their repositories, from sources.

## Concepts

- **Bundle**: a package built into one file.
- **Release**: a bundle tested and released, a package's runtime state.
- **Sources**: the repositories as they are, a package's, its base's and its modules', the state before test.
- **Base folders**: every folder of the base's repository but `modules/`, less the folders the package declares owned, each without the subfolders the package declares owned below it.
- **Platform modules**: the modules under `modules/<org>/<module>`, the third-party code in `modules/node_modules/` apart.
