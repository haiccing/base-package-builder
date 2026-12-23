# report

The proof that a package's tests were run and passed.

## Parsing

- **Counts**: matched with `/^# tests = (\d+)\/(\d+)/m` and `/^# asserts = (\d+)\/(\d+)/m` on brittle's output.
- **A failed assert**: a line matching `/^(\s+)not ok \d+ - (.*?)$/`, its YAML block read line by line until a line of `...`, `actual` and `expected` cut to 200 characters.
- **A died test**: `close(true)` called when a new `# ` heading starts before an `ok` line.
