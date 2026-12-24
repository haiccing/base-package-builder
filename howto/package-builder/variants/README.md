# variants

A package's setup laying variants into an mrepo's avro layer: what is at a position, by its type's URI.

Pattern: variants

A variant names what is at its position, for code that does not know it
(`base-docs-avro`, "Data shapes"): `avro/variants/<position>`, the
position as it is addressed, its data the type of what is there by its
URI: a topic's records (`{ "type":
"haiccing/base-package-runtime/request/stream/record" }`), a folder's
files. The runtime package lays the variants of the layers it brings,
the registry component its `main`'s; any package lays the variants of
the layers it brings (one rule).

## Steps

**In development**: these steps act on the packages where they are built, not inside an install: an `sh` procedure, no `steps.haicc`; their check is the pre-release.

```sh
# the variant at its position, as it is addressed: the type of what is there, by its URI
mkdir -p haiccing/<pkg>/mrepo/avro/variants/<layer>
cat > haiccing/<pkg>/mrepo/avro/variants/<layer>/<folders>.json <<'END'
{ "type": "<org>/<package>/<name>" }
END
# the avro layer's config, its description saying what it lays (no README inside a layer)
$EDITOR haiccing/<pkg>/mrepo/avro/.layer.json
# said where the package's structure is described
$EDITOR haiccing/<pkg>/mrepo/README.md
# the package that declares the type in its own list (mrepo/packages/.layer.json), so its install is whole
$EDITOR haiccing/<pkg>/mrepo/packages/.layer.json
# each checked against the variant type, by compatibility, in a test of the package's own
$EDITOR haiccing/<pkg>/test/types/types.test.js
# the check: its pre-release (the structure check among it)
tools/bare pear-full-square/base-package-builder/package-test.js haiccing/<pkg>
```

## Notes

- **Structure a package's setup lays comes with its variants**; the
  package that declares their type is in its own list. Read at runtime
  by XPath, a topic recognised by its variant (a stream's record,
  `<...>/stream/record`, kept in folders by its offset's digits; any
  other record type, a flat topic, its records in its folder itself);
  and so by every action that reads a topic (`base-docs-xpath`, "Where
  it holds"): a topic an action reads has its variant laid, or the read
  is refused (where its layer is there; an absent layer reads as
  none). The runtime's own code knows its topics' types and
  storage and does not read them. No
  fingerprint: within the family a type's URI names one schema.

- **The example**: `haiccing/base-package-runtime`, its
  `mrepo/avro/variants/` (`haicc/inbox`, `haicc/outbox`, `request/done`,
  each `request/stream/record`; `xpath/log`, `xpath-request/stream/record`;
  `runtime/identity`, `runtime/service-state`,
  `runtime/hooks`; none for `request/pending/default` nor
  `request/execute`, folders), its type `variant`
  (`types/variant.avsc`), its `test/types`.
- **A variant names a type, never a schema**: an amended schema is
  declared as a type first (`base-docs-avro`, "Every schema a type,
  every use a variant"); a variant with its base's schema names the
  base; a record carrying a value names the composition
  (`<value's URI>/record`), one level.
- **A position with no variant is a folder**, no declared constraints
  (`request/pending/default`, `request/execute`).
- **No types laid in**: a package lays no `mrepo/avro/types/`
  (nothing preloaded, `base-docs-avro`, "Build time and runtime
  apart").
- **Laid in as any structure is**, in every mrepo the package is in
  (`haiccing/base-package-builder`, `mrepo/`, "Deploying an mrepo").

## See also

- [types](../types/): A package's core types: AVRO, a file each in types/, named by its URI, checked in a test of the package's own.
