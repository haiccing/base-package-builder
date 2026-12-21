# test/hyperdrive/

The contract suite on p2p-git with a Hyperdrive as its filesystem, through p2p-git's own adapter.

## Its drive

- **The adapter**: p2p-git's own, `hyperdrive-fs.js`.
- **The fixture**: copied into a drive, on a Corestore of its own.
- **The suite**: then the same tests as on every other engine, each named with `p2p-git on Hyperdrive` in front.

## Tests

- **its stores closed**: the drive's stores closed once the suite has run.
