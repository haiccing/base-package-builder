# test/info/

The tests of `info.test.js`: a README read, its rules, keywords, the extraction and the two actions.

## Fixtures

- **Menus and rules**: a README's menus and the old form, the rules, and the keywords' form.
- **An mrepo written for it**: three packages, a jump, a category, a module once, the pages made here, and each problem.
- **An execution written for them**: `extract` and `get` run on it.
- **The template's bundle**: read from a sources folder, `SOURCES`, and extracted with no problem in its own pages.

## Tests

- **a README read**: its menu, its included packages, its sections; the old form.
- **the rules**: the README rules, and the menu's form.
- **keywords**: a word, a section's title, a package by its name without the prefix; in full form, its name fully qualified.
- **extract**: the keywords from the top down, split on package; a jump, a category, sections; a module once.
- **extract**: the third-party page links each module to its source, from where from.
- **extract**: what does not fit is a problem, never resolved silently.
- **extract**: a package documented beyond the list, below its organisation; the mrepo's own still the last of its list.
- **a how-to's page with its steps**: its ## Steps filled from the script beside it, a fact once.
- **the actions**: extract writes the layer, get reads it by keywords.
- **documents**: sources: every other package the sources offer documented, below its organisation; extract again adds what is new; clear removes the build.
- **get**: a short keyword several packages have: a choice each, kept apart, each written in its context.
- **the template, extracted from its bundle**: its keywords, nothing against its own rules.
