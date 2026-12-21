# test/value/

The tests of mycelium-value's handlers: a value to bytes and back, as JSON and as AVRO's binary.

## Tests

- **json**: a value to bytes and back, one line.
- **avro**: a value's binary by the type given, and back; one that cannot be written fails as the library fails, a field its type does not name not written; bytes that are none said.
- **avro**: a long text, longer than the encoder's buffer, whole both ways.
