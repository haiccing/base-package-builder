# modules/

The package's code: its modules and the third-party code they use.

## Links

- [base-package-builder](pear-full-square/base-package-builder/)
- [mrepo-base-info](pear-full-square/mrepo-base-info/)
- [mrepo-base-request](pear-full-square/mrepo-base-request/)
- [mycelium-avro](pear-full-square/mycelium-avro/)
- [mycelium-container-document](pear-full-square/mycelium-container-document/)
- [mycelium-git](pear-full-square/mycelium-git/)
- [mycelium-topic-folder](pear-full-square/mycelium-topic-folder/)
- [mycelium-uri](pear-full-square/mycelium-uri/)
- [mycelium-value](pear-full-square/mycelium-value/)
- [mycelium-value-json](pear-full-square/mycelium-value-json/)
- [pkgm-base-check](pear-full-square/pkgm-base-check/)

## Modules

- **Assembled**: from the modules `package.json` names, all the way down, never edited by hand.
- **Their tests**: each module carries its own, run by the package's modules test.
- **Third-party code**: `node_modules/`, 179 modules for linux-x64 and linux-arm64, each recorded in `third-party.json`.
- **Found by name**: the modules find each other through links in `node_modules/`.
