# dispatcher/

The dispatcher's code: a package's `main.js` and what it imports, the same in every package.

## Parts

- **main.js**: the fixed dispatcher, copied to a package's root by `package/assemble`.
- **report.js**: a test run's report rendered to read, `render`, and a failure's line, `failureLine`.

## Usage

- **A base folder**: the builder's, every package carrying its own copy by its base update.
- **Its tests**: the builder's, `package-builder/dispatcher`.
