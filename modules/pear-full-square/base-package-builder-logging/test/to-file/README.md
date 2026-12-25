# test/to-file/

The tests of `toFile`: entries in a file, whole and in time.

## Tests

- **a line an entry**: each a line of JSON, added after what the file holds.
- **a file that cannot be opened**: nothing thrown, neither by `toFile` nor by `log`.
- **a process that exits at once**: every entry logged before `process.exit` is in the file.
- **several processes on one file**: every line whole, none lost.
