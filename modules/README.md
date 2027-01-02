# modules/

The package's code: its modules and the third-party code they use.

## Links

- [base-package-builder](pear-full-square/base-package-builder/): The one-package tools: a package built and pre-released, its structure, its bases, its pushes and updates.
- [base-package-builder-logging](pear-full-square/base-package-builder-logging/): The platform's logging: two raw streams, headline and detail, linked by a GUID, fire and forget.
- [base-package-builder-test](pear-full-square/base-package-builder-test/): The builder's tests as data: the test protocol's handlers, a bag of records run by request, a report its answer.
- [mrepo-base-info](pear-full-square/mrepo-base-info/): The mrepo info protocol: an mrepo's pages, extracted from its packages and read by keywords from the top down.
- [mrepo-base-request](pear-full-square/mrepo-base-request/): The mrepo request protocol: it takes requests in from the inbox and moves them through pending, execute and done.
- [mycelium-avro](pear-full-square/mycelium-avro/): The base family's schemas in AVRO, whatever the encoding: types, names by URI, fingerprints, validation, is and is-like.
- [mycelium-container-document](pear-full-square/mycelium-container-document/): A storage container: a folder of documents, a file each.
- [mycelium-git](pear-full-square/mycelium-git/): Our git, speaking mycelium: the repository rules over a backend contract.
- [mycelium-topic-folder](pear-full-square/mycelium-topic-folder/): A topic on a folder: records named by their offset, offsets given under its lock, the latest read.
- [mycelium-uri](pear-full-square/mycelium-uri/): Our URIs: parse, validate, and split at known prefixes.
- [mycelium-value](pear-full-square/mycelium-value/): The simple value transformations: one value to bytes and back, by a handler.
- [mycelium-value-json](pear-full-square/mycelium-value-json/): An encoding as a handler: one value to bytes and back, as one line of JSON.
- [pkgm-base-check](pear-full-square/pkgm-base-check/): The checks a package runs on itself: its code, the integrity of its mrepo side, and its own structure.

## Modules

- **Assembled**: from the modules `package.json` names, all the way down, by `package/assemble`.
- **Generated**: this page, `third-party.json` and `node_modules/`, never edited by hand.
- **Their tests**: each module carries its own, run by the package's modules test.
- **Third-party code**: `node_modules/`, 182 modules for linux-x64 and linux-arm64, each recorded in `third-party.json`.
- **Found by name**: the modules find each other through links in `node_modules/`.
