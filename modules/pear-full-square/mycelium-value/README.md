# mycelium-value

The simple value transformations: one value to bytes and back, by a handler.

## Links

- [test](test/)

## Handlers

- **What one is**: what a storage container, `mycelium-container-document`, is given: an extension, an encode, a decode.
- **The simple ones**: here, while a transformation that brings its own machinery, a Parquet file, an AVRO container file, has a module of its own.
- **Why**: the human, 2026-11-27: "why not mycelium-value for the simple value transformation, and the more complex ones can have their own module?".

## Usage

- **Import**: `import { json, avro } from 'mycelium-value'` and `import { primitiveOf } from 'mycelium-avro'`.
- **JSON encoded**: `json.encode({ a: 1 })`, `<Buffer '{"a":1}\n'>`.
- **JSON decoded**: `json.decode(bytes)`, `{ a: 1 }`.
- **An AVRO handler**: `const text = avro(primitiveOf('avro/string'))`.
- **AVRO encoded**: `text.encode('abc')`, `<Buffer 06 61 62 63>`.
- **AVRO decoded**: `text.decode(bytes)`, `'abc'`.

## Design

- **A handler**: `{ extension, encode(value), decode(bytes) }`.
- **json**: one line of JSON.
- **avro type**: `avro(type)`, AVRO's binary of a value by the type it is given, `mycelium-avro`'s.
- **Plain**: the value's bytes and nothing else, for within an install, where a type's URI names one schema, `base-docs-vision`, "Type system".
- **No lookup**: it is given its type and looks none up.
- **Nothing checked first**: nothing is checked before it is written, a value that cannot be written failing as the library fails.
- **The silent drop**: a field its type does not name is not written, nothing said; bytes that are no value of the type are said as that.
- **Why unchecked**: the human, 2026-11-28: "take it out, accept the silent drop"; `base-docs-hdlc`, "Fail on an inability to function".
- **Not here yet**: bytes with their schema's fingerprint in front, the form for what crosses between installs or is kept over time: when something does.
- **No module per type**: in place of a module per value type, `mycelium-value-json` and the first build's `mycelium-value-avro` go as what uses them is brought over.

## Tests

- **Run**: `brittle-bare test/*/*.test.js`, Bare installed.
- **What they check**: a value to bytes and back, as JSON and as AVRO's binary by a type, each test by its name in its folder.
