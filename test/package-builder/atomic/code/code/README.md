# test/package-builder/atomic/code/code/

The code test: the package's code checked against the code rules.

## Checks

- **Method folders**: each module's methods are folders with an `index.js` and a README.
- **Imports**: a module's imports stay within the module.
- **Clean**: nothing of where the code was made remains in it.
- **Its code**: `pkgm-base-check`'s `validate/code.test.js`, run by `run.js` here.

## Tests

- its code: the modules it carries and its own, none against the rules
