# test/record/

The tests of mycelium-topic-folder's records in a layer: a record, the clock, the latest, a document topic.

## Tests

- **a record**: a data container, its value's type in its headers; stamped with its offset as it arrives.
- **the writing process's clock**: now, or the last plus one; the next of a topic by it, any number of records between commits.
- **latest**: the highest offset, parsed; none: null; a hidden file not a record.
- **update**: a document topic changed by an array of changes, the latest read, a key set, a value null deleted; the new record returned.
- **merged**: the change apart from the read, from a latest record the caller read: none, a record, a tombstone.
