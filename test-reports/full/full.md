# Test report: haiccing/base-package-builder

The package passed its `full`: all 21 units, 844 of 844 tests and 3402 of 3402 asserts.

| | |
|---|---|
| Package | `haiccing/base-package-builder` |
| Name | `full` |
| Result | passed |
| Units | 21 of 21 passed |
| Tests | 844 of 844 passed |
| Asserts | 3402 of 3402 passed |
| Run | 2026-12-25 20:49 UTC |
| Bare | v1.40.2 |
| Content | `9c5d845666285c54c200e3c43fc66f092fe0a95d11b2909630b257d03c51e0a8` |

## Units

| Unit | Result | Tests | Asserts |
|---|---|---|---|
| `package-builder/atomic/code-rules/rules` | passed | 1 of 1 | 2 of 2 |
| `package-builder/atomic/documentation-pages/pages` | passed | 203 of 203 | 203 of 203 |
| `package-builder/atomic/package-structure/ignored` | passed | 1 of 1 | 2 of 2 |
| `package-builder/atomic/package-structure/structure` | passed | 1 of 1 | 1 of 1 |
| `package-builder/atomic/modules-units/units/pear-full-square/base-package-builder` | passed | 140 of 140 | 575 of 575 |
| `package-builder/atomic/modules-units/units/pear-full-square/base-package-builder-logging` | passed | 13 of 13 | 33 of 33 |
| `package-builder/atomic/modules-units/units/pear-full-square/base-package-builder-test` | passed | 83 of 83 | 351 of 351 |
| `package-builder/atomic/modules-units/units/pear-full-square/mrepo-base-info` | passed | 12 of 12 | 81 of 81 |
| `package-builder/atomic/modules-units/units/pear-full-square/mrepo-base-request` | passed | 48 of 48 | 422 of 422 |
| `package-builder/atomic/modules-units/units/pear-full-square/mycelium-avro` | passed | 12 of 12 | 91 of 91 |
| `package-builder/atomic/modules-units/units/pear-full-square/mycelium-container-document` | passed | 1 of 1 | 8 of 8 |
| `package-builder/atomic/modules-units/units/pear-full-square/mycelium-git` | passed | 163 of 163 | 898 of 898 |
| `package-builder/atomic/modules-units/units/pear-full-square/mycelium-topic-folder` | passed | 10 of 10 | 54 of 54 |
| `package-builder/atomic/modules-units/units/pear-full-square/mycelium-uri` | passed | 22 of 22 | 215 of 215 |
| `package-builder/atomic/modules-units/units/pear-full-square/mycelium-value` | passed | 3 of 3 | 16 of 16 |
| `package-builder/atomic/modules-units/units/pear-full-square/mycelium-value-json` | passed | 1 of 1 | 3 of 3 |
| `package-builder/atomic/modules-units/units/pear-full-square/pkgm-base-check` | passed | 39 of 39 | 165 of 165 |
| `package-builder/atomic/dispatcher-units/dispatch` | passed | 21 of 21 | 178 of 178 |
| `package-builder/atomic/handlers-actions/actions` | passed | 5 of 5 | 18 of 18 |
| `package-builder/atomic/pre-release-program/program` | passed | 7 of 7 | 28 of 28 |
| `package-builder/atomic/documentation-rules/what-and-why` | passed | 58 of 58 | 58 of 58 |

## Known issues

| Page | Issue |
|---|---|
| `README.md` | a package that declares `handlers/mapping/` owned keeps its hand-written mapping, its bases' entries hidden, until it is brought to records. |
| `README.md` | the moved specification, this section and its four folders, is not yet restructured into title and summary nor brought throughout to the builder's pages, its references to other documentation packages and `example/hello/`'s layout among it. |
| `README.md` | the method page form here (`Signature`, `Arguments`, `Returns`, `Errors`) differs from the builder's handler pages. |
| `howto/README.md` | dormant. |
| `mrepo/README.md` | dormant. |
| `protocols/package/create-module/README.md` | `package/assemble` takes the modules from the root, so the new module is carried only where the root holds the package's copy. |
| `test/package-builder/README.md` | the `handlers-actions` and `pre-release-program` bags test the builder's own mapping and program, and fail in a derived package. |
| `test/package-builder/README.md` | `pkgm-base-check`'s `README.md` and `validate/README.md` name the old URIs, and its `validate/package.test.js` expects the former layout, so it fails here and no bag runs it, the packages not yet brought to this layout still doing so; until its removal. |
| `test/package-builder/atomic/documentation-info/README.md` | dormant. |
| `test/package-builder/atomic/mrepo-folder/README.md` | dormant. |
| `test/package-builder/atomic/mrepo-instance/README.md` | dormant. |

Written by the package's pre-release from `full.json`, beside it. The content is the hash of the bundle that was tested, its test reports left out.
