# mycelium-avro

The base family's schemas in AVRO, whatever the encoding: types, names by URI, fingerprints, validation, is and is-like.

## Links

- [lib](lib/)
- [test](test/)

## The engine

- **What it is**: the engine of the type system, `haiccing/base-docs-avro`.
- **A type**: a schema, in AVRO's schema language, as a type, with its name and its fingerprint.
- **A value**: a value checked against a type, and a value of one type read as another.
- **Nothing kept**: it stores nothing and encodes nothing to keep; a registry, AVRO's binary and its containers are built on it.
- **JSON values**: a JSON value is typed by it as any other, our JSON keeping AVRO's shapes.
- **Built on**: `avsc`, its fork for Bare, `bare-for-pear/avsc`.

## Usage

- **Import**: `import { typeOf, fingerprint, valid, compatible, resolved, readAs, is, isLike, fullnameOf } from 'mycelium-avro'`.
- **A type**: `const writer = typeOf(schema)`, a schema, JSON, as a type.
- **Its fingerprint**: `fingerprint(writer)`, 16 hex digits, its identity.
- **A fullname**: `fullnameOf('haiccing/base-package-rns/lookup-entry')`, `'haiccing.basePackageRns.lookupEntry'`.
- **Valid**: `valid(writer, value)`, `{ valid: true }` or `{ valid: false, problems }`.
- **Compatible**: `compatible(writer, value)`, the same, by AVRO's resolution, not strictly.
- **Resolved**: `resolved(writer, value)`, the value as the type has it: extras dropped, defaults given.
- **Read as**: `readAs(writer, reader, value)`, the value as the reader has it.
- **Is**: `is(writer, reader)`, `{ is }`, AVRO's own, by name or declared alias.
- **Is like**: `isLike(writer, reader)`, `{ like, aliases }` or `{ like: false, why }`.

## Design

- **The schema concern only**: no registry, no folder, no bytes kept.
- **Given the schemas**: what needs a type by its name or its fingerprint asks a registry; this module is given the schemas.
- **Whatever the encoding**: `valid`, `compatible`, `resolved` and `readAs` take a value as it is in memory, a parsed JSON document among them.
- **Strict**: a value with a field its type does not name is not valid, the place said; nothing passes unnamed.
- **Why strict**: the human, 2026-11-26: "you can move to strict now, not lenient".
- **Compatible**: `compatible` asks whether a value reads as the type by AVRO's resolution, a field the type does not name skipped, one missing from its default.
- **Compatible and valid**: its body and its answer are `valid`'s, strictness their one difference.
- **At build time**: it is what a test checks a structure fixed in code by, against its declared type, `base-docs-avro`, "Build time and runtime apart".
- **Why compatible**: the human, 2026-11-30: "build time type checking will end up that is passes as a 'compatible' schema, not strict".
- **Resolved**: `resolved` is AVRO's resolution, the engine's `clone`: a field the type does not name dropped, one missing given its default.
- **Resolved or not**: what does not resolve, AVRO's error; what is kept as the type is that value, never the one given.
- **Why resolved**: crud's create, 2026-12-02: "avro checks if that data is compatble with the required schema (additional data dropped, defaults given, ...)".
- **Read as another**: `readAs` writes the value with the writer's type and reads it with the reader's resolver, through AVRO's binary.
- **AVRO's own rules**: so the rules applied are AVRO's own, not a second implementation of them.
- **Is**: is and is-like are one mechanism, AVRO's resolution, a record matched by its name without the namespace, the core type.
- **Is like**: where the core types differ, aliases are generated on the reader and returned with the answer.
- **The fingerprint**: the specification's CRC-64-AVRO, of the schema whole without its descriptions, its contract form.
- **Not the canonical form**: AVRO's Parsing Canonical Form also leaves out defaults, aliases and logical types, which change how data is read, so they change the fingerprint.
- **Its full name**: part of the fingerprint, so a variant has its own; AVRO's own form is `canonicalOf`.
- **Why this fingerprint**: the human, 2026-11-27: "can't you amend how the fingerprint is created?".
- **timestamp-millis**: a logical type, in memory its ISO 8601 text.
- **base64**: a logical type, bytes, in memory and in JSON their base64 text, ours, not AVRO's JSON form of bytes.
- **base64 strict**: only text that decodes and encodes back to itself.
- **json**: a logical type, a named record of one string, its JSON text, in memory and in JSON the value itself, in AVRO's binary its text, a string's bytes.
- **json a record**: the record form keeps its name, so a declared subtype of it has a fingerprint of its own, as a logical type on a primitive loses its name in `avsc`.
- **json its name**: read by `wholeOf`.
- **Logical types kept**: each is part of the contract form, so of the fingerprint.
- **AVRO's own types**: by a URI, `avro/string`, `avro/long`, ..., for `null`, `boolean`, `int`, `long`, `float`, `double`, `bytes`, `string`.
- **Their functions**: `primitiveOf(uri)` and `isPrimitive(uri)`; no schema file, held by everyone.
- **Why by URI**: the human, 2026-11-27: "Wouldn't we have an AVRO URI type?".
- **No encoding here**: a value's bytes by a type are `mycelium-value`'s.
- **Copied**: from `mycelium-value-avro`, 2026-11-26, its types, names and fingerprints as they were.
- **The old module**: `mycelium-value-avro` is not changed and not used.

## Tests

- **Run**: `brittle-bare test/*/*.test.js`, Bare installed.
- **What they check**: the fingerprint against the specification's values, names both ways, a JSON value checked strictly and for compatibility.
- **Values and types**: a value resolved to its type and read as another type, is and is-like, the logical types, a `json` subtype by its name, AVRO's own types by URI.
- **Their names**: each test by its name in its folder.
