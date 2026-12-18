# clear

Removes the mrepo's info layer build: every page, index and document an extraction wrote.

## Action

- **What it removes**: what `extract` wrote, as its own documents name it: the pages its indexes name, each package's index, the documents made at extraction.
- **What stays**: the layer's own config.
- **Run by a hook**: the docs mrepo's `shutdown`, its `initialise` building it again.

## Signature

- **clear**: `clear(exec, { uri })`, requested as `info/clear`, at the mrepo itself.

## Returns

- **Done**: what it did, said: `Cleared the info layer's build: <n> files removed.`
- **Nothing built**: a repeat, `Nothing built in the info layer: nothing removed.`, a warning in its log, idempotent.

## Errors

- **Not the mrepo**: a URI that is not the mrepo itself.

## Design

- **Its own documents say what to remove**: nothing in the layer that an extraction did not write is touched.
