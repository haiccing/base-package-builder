# base-package-builder-logging

The platform's logging: two raw streams, headline and detail, linked by a GUID, fire and forget.

## Links

- [test](test/)

## The streams

- **headline**: what happened, short: an action, and whether it went ok, with a warning or in error.
- **detail**: what there is to know about it, for when a headline makes someone look.
- **Raw**: each entry is an object passed on as its caller gave it, no field asked for, checked or laid out.
- **Global to the process**: one of each a process, kept on `globalThis` so that two copies of this module, a program's and a bundle's it runs, share them; any code logs without being handed a stream.

## Methods

- **log**: `log(headline, detail)`, `headline` to the headline stream and, where given, `detail` to the detail stream.
- **What is added**: `guid`, a random UUID, and `time`, an ISO time, the same on both, so a detail is found from its headline; they take the place of any the caller gave, whose own objects are left unchanged.
- **attach**: `attach(stream, processor)`, `stream` `'headline'` or `'detail'`, `processor` a function called with each entry from then on; another `stream` throws, a mistake seen at the start.
- **toFile**: `toFile(path)`, a processor writing each entry as a line of JSON, in one write, on a handle opened to append.

## Fire and forget

- **The caller goes on**: `log` returns nothing and never throws, since a log that stops the work costs more than the entry lost.
- **A processor that fails**: ignored, that entry lost to it alone, the other processors still called.
- **A processor is synchronous**: what it returns is not looked at, a promise's failure its own to handle, since unhandled it stops the process.
- **A file that cannot be opened**: `toFile` gives a processor that does nothing.
- **Written at once**: `toFile` writes before `log` returns, so an entry is not lost when the process exits.
- **Several processes**: they can log to one file, each entry a whole line.

## Processors

- **No logic in the logging**: every entry is passed on, whatever its level, so what is kept, shown or laid out is a processor's choice.
- **Several on a stream**: each is called with every entry, in the order attached.
- **None on a stream**: its entries go nowhere.

## Entries

- **No secret**: an entry holds none, as every processor sees it as given.
- **An error as text**: its caller puts in its message or its stack, an error object in JSON being `{}`.

## Usage

- **Import**: `import { log, attach, toFile } from 'base-package-builder-logging'`.
- **At the start**: `attach('headline', toFile('headline.jsonl'))`, `attach('detail', toFile('detail.jsonl'))`.
- **A headline alone**: `log({ action: 'package/test', status: 'ok' })`.
- **With its detail**: `log({ action: 'package/test', status: 'error' }, { message: '1 of 14 failed', ms: 8100 })`.
- **A filter**: `attach('headline', e => { if (e.status === 'error') console.error(e.action) })`.

## Tests

- **Run**: `brittle-bare test/*/*.test.js`, in this folder.
