# lib/

The parts of mycelium-uri, a file each, imported by its `index.js`.

## Parts

- **names.js**: names, by the rules, base-docs-uri: Names, Data names.
- **relative.js**: a relative URI, as it is written in a request: no leading slash, `.` the position itself.
- **relative.js positions**: the way to and from a position and the slash-led paths.
- **uri.js**: our URIs: absolute, '/'-separated segments, no scheme, query or fragment.
