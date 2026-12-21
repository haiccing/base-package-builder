# lib/

The engine's parts: the fingerprint, the names, the types, the values.

## Parts

- **fingerprint.js**: CRC-64-AVRO, Rabin, over a schema's contract form, the whole without its descriptions, 16 hex digits.
- **fingerprint.js bytes**: its 8 bytes little-endian, `bytesOf` and `hexOf`.
- **names.js**: a schema's URI and its AVRO fullname, by the data-name mapping, exact both ways, `fullnameOf` and `uriOf`.
- **names.js parts**: its core type and its variant, `partsOf`.
- **types.js**: a schema as an `avsc` type with our logical types, `json`, `timestamp-millis`, `base64`.
- **types.js primitives**: AVRO's own types by URI, `primitiveOf`, `isPrimitive`, `PRIMITIVES`.
- **types.js forms**: its canonical form, contract form, fingerprint and whole schema.
- **types.js is**: is and is-like, `is`, `isLike`, `resolverOf`, by AVRO's resolution, aliases generated for is-like.
- **values.js**: a value checked against a type, strictly, `valid`, or for compatibility, `compatible`.
- **values.js resolved**: a value made the type's, `resolved`, and a value of one type read as another, `readAs`.
