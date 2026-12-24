# test/package-builder/atomic/code-rules/

The package's code checked against the code rules.

## Tests

- **rules**: the package's code checked against the code rules.

## rules checks

- **Method folders**: each module's methods are folders with an `index.js` and a README.
- **Imports**: a module's imports stay within the module.
- **Clean**: nothing of where the code was made remains in it.
- **Safe on Bare**: nothing that throws there, the tests' code too.
- **Its code**: `pkgm-base-check`'s `validate/code.test.js`, named by its record, `script`'s file.

## rules tests

- its code: the modules it carries and its own, none against the rules
