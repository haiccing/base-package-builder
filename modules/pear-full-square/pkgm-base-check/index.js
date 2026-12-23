// pkgm-base-check: the code rules, and the test every package carrying it
// runs on itself (README.md beside each).
//   internal/   the rules; patterns: the implementation validation; tests:
//               a module's test page against its tests
//   validate/   code.test.js: a package's code (package-builder/code/code);
//               mrepo.test.js, mrepo-in-situ.test.js: its mrepo side
//               (package-builder/mrepo/mrepo, package-builder/mrepo/mrepo-in-situ);
//               package.test.js: its structure, and that it tests what it
//               provides (package-builder/package/package); ignored.test.js:
//               no file in it git ignores (package-builder/package/ignored)
export { checkModule, checkPackage, checkText, jsFiles } from './internal/rules/index.js'
export { checkStructure, checkProtocol, checkCarried, leaves, contributions } from './internal/mrepo/index.js'
export { PATTERNS, patternsOf, platformsOf, componentPattern, howtosOf, checkPatterns } from './internal/patterns/index.js'
export { checkTestPage, testNames, pageSections } from './internal/tests/index.js'
export { checkOwn, provides, checkFiles, checkLayout, checkComposites, checkPages, checkTests, familyOf, bagsOf, testsOf, compositesOf, folderOf, TEMPLATE } from './internal/package/index.js'
