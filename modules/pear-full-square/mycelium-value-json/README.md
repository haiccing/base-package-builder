# mycelium-value-json

An encoding as a handler: one value to bytes and back, as one line of JSON.

## Links

- [test](test/)

## Usage

- **Import**: `import * as json from 'mycelium-value-json'`.
- **Its extension**: `json.extension`, `'json'`.
- **Encode**: `json.encode({ a: 1 })`, `<Buffer '{"a":1}\n'>`.
- **Decode**: `json.decode(bytes)`, `{ a: 1 }`.

## Tests

- **Run**: `brittle-bare test/*/*.test.js`, Bare installed.
- **What they check**: a value to bytes and back, each test by its name in its folder.
