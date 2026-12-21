# mycelium-topic-folder

A topic on a folder: records named by their offset, offsets given under its lock, the latest read.

## Links

- [test](test/)

## A topic

- **A folder**: a topic is a folder, `base-docs-avro`, "A topic is a folder".
- **Its records**: data change records, each a file named by its offset.
- **Where**: on disk, a streaming folder, or in a layer of an mrepo, a topic's folder there.

## Streaming folder

- **On disk**: `stream(folder, encoding, { buckets })`, a folder records only arrive in, each a file, its name its offset.
- **An offset**: the milliseconds since the epoch when it arrived, 13 digits, `nameOf` and `isOffset`.
- **Its order**: its natural order is its offsets', descending by default: the newest first.
- **Offsets only grow**: never two the same, and need not be consecutive: now, or the highest there plus one.
- **Under the lock**: given under the folder's lock, the operating system's, on `<folder>/.lock`.
- **Senders in parallel**: each its own process, they wait their turn; a sender that dies releases it.
- **create**: `create` answers the offset, the sender's confirmation.
- **reserve**: the lock's file holds the last offset given, so `reserve()` gives one with no record written here.
- **The one clock**: the stream as the one clock for what arrives beside it, an mrepo's own requests.
- **Buckets**: records kept in folders named by a prefix of the offset, a level each length, `[5, 6]` by default, about 28 hours, then about 2.8.
- **A bucket example**: `done/17953/179531/1795312345678.json`, by `bucketsOf` and `placeOf`.
- **Named by offset**: a record is named by its offset alone; a bucket is the unit housekeeping moves out later.
- **One name everywhere**: the same record in another folder is `put` under the offset it was given.

## In a layer

- **A topic's records**: a record a file under its offset, flat, `pathOf(topic, offset)`, `<topic>/<13 digits>.json`.
- **Read through**: what reads the layer, a repository or an execution, `{ select, read }`.
- **A record**: `record(topic, valueType, value, offset, key)`, a data container: where it is, `topic` and `offset`, when it was made, `timestamp`, ISO 8601.
- **Its payload**: `key` and `value`, described by its `headers`, its value's type there by URI, `valueType`.
- **A tombstone**: a record with no value, `value: null`, its topic's datum gone, `base-docs-avro`, "A delete, a tombstone".
- **stamp**: `stamp(rec, offset)`, given its offset as it arrives.
- **The next record**: `next(topic, valueType, value)`, its offset from the writing process's clock, `tick()`, `max(now, last + 1)`.
- **Not from commits**: not from the last committed record: any number of records between commits, a repeat appended, `base-docs-avro`, "Offsets independent of commits".
- **The latest**: `latest(reader, topic)`, the highest 13-digit name in its folder, parsed, or none: a setting is its topic's latest record.
- **What is committed**: an action's puts are not read back before its commit; a reader treats a tombstone as none.
- **A document topic**: `update(reader, topic, valueType, field, changes)`, a topic whose value is a named record of one field holding a map, changed by an array of changes, `{ key, value }`.
- **Its update**: its latest value's map read, none or a tombstone being empty, each key set, a `value: null` deleted.
- **Its result**: the next record, returned for the caller to write by its own writer, `base-docs-avro`, "A document topic, updated by an array of changes".
- **merged**: the change itself, apart from the read, `merged(rec, topic, valueType, field, changes)`, from a latest record the caller read its own way, an action through `exec.xpath`.
- **update is merged**: `update` is `merged` on `latest`.

## Usage

- **Import**: `import { stream, next, latest, update, pathOf } from 'mycelium-topic-folder'`.
- **A stream**: `const log = stream('/some/folder', json)`, `{ buckets: [5, 6] }`.
- **Created**: `const offset = log.create({ a: 1 })`, or `create(o => ({ offset: o }))`.
- **Listed**: `log.list({ after: pointer, ascending: true })`, what came after a pointer.
- **Updated**: `const rec = await update(exec, '/protocols', 'haiccing/base-package-protocol/active-protocols', 'protocols', [{ key: 'info', value: config }])`.
- **Written**: `exec.put(pathOf('/protocols', rec.offset), Buffer.from(JSON.stringify(rec) + '\n'))`.
- **Read**: `const now = (await latest(exec, '/protocols'))?.value?.protocols`.

## Tests

- **Run**: `brittle-bare test/*/*.test.js`, Bare installed.
- **What they check**: a record, the clock, the next, the latest, a document topic updated; a streaming folder's offsets, buckets, order and lock.
- **Their names**: each test by its name in its folder.
