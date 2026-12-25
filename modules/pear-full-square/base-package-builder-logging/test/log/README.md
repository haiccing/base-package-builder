# test/log/

The tests of `log` and `attach`: what reaches a processor, and that nothing comes back to the caller.

## Tests

- **a headline alone**: it reaches the headline stream with its `guid` and `time`, nothing the detail stream.
- **a headline with its detail**: each reaches its own stream, `guid` and `time` the same on both.
- **two calls**: two GUIDs.
- **the objects as given**: every field passed on, but a `guid` or `time` of the caller's, replaced; the caller's own objects unchanged.
- **several processors**: each called with every entry, in the order attached.
- **none attached**: nothing happens, nothing thrown.
- **one that throws**: ignored, the others still called, `log` returning.
- **two copies of the module**: an entry logged through one reaches a processor attached through the other.
- **another stream's name**: `attach` throws.
