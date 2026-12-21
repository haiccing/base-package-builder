# test/bundle/

The tests of mycelium-git's bundles, against native git, on every engine.

## Against native

- **Ours**: our bundles verify and clone with native git.
- **Native ones**: native bundles, with delta-compressed objects, read into every engine.
- **Round trip**: ours read back by our own reader, object for object, through pako's deflate and inflate.

## Tests

- **writeBundle**: native git verifies, clones and fscks it, on every engine.
- **readBundle**: a native bundle with deltas, into every engine.
- **readBundle**: a corrupted bundle and missing prerequisites are refused.
- **writeBundle and readBundle**: deflate and inflate round trip, every object as it was, on every engine.
