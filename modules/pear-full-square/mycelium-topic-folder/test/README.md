# test/

The tests of mycelium-topic-folder, a folder each, its test and its README.

## Links

- [record](record/)
- [stream](stream/)

## Tests

- **A sender**: `fixtures/writer.js`, not a test, creates records in a streaming folder and prints each offset, run as its own process by `stream`'s test.
- **Run**: `brittle-bare test/*/*.test.js`, Bare installed.
