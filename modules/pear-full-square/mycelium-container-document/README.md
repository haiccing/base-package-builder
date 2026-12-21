# mycelium-container-document

A storage container: a folder of documents, a file each.

## Links

- [test](test/)

## Container

- **Written safely**: each document is written under a temporary name, then renamed.
- **Its encoding**: the one it is given, a handler such as `mycelium-value-json`.
- **Writers in parallel**: writers may work in parallel, each with its own names.
- **Not records**: a topic's records, a record a file under its offset, are `mycelium-topic-folder`'s.

## Usage

- **Import**: `import { documents } from 'mycelium-container-document'` and `import * as json from 'mycelium-value-json'`.
- **A container**: `const box = documents('/some/folder', json)`.
- **Added**: `const name = box.add({ a: 1 })`, a new, time-ordered name.
- **Written**: `box.write('config', { b: 2 })`, a name of the caller's.
- **Listed**: `box.list()`, names, in order.
- **Read and removed**: `box.read(name)` and `box.remove(name)`.

## Tests

- **Run**: `brittle-bare test/*/*.test.js`, Bare installed.
- **What they check**: documents written, listed in order, read, removed, each test by its name in its folder.
