# test-reports/

A structural component, the builder's: the proof that the package's tests were run and passed.

## Reports

- **A folder per set**: `test-reports/<set>/` holds the report of the set's last run, a folder the package declares owned.
- **None in development**: the pre-release writes the folders, so none is there in development.
- **To read**: `<set>.md`, a sentence, an overview and a table of the units, written from the data, never by hand.
- **As data**: `<set>.json`, every unit with its tests, asserts and failures.
- **Its content**: `content`, a hash of everything in the package's bundle but its test reports, what the report certifies.
- **Inside its bundle**: the content is the same before and after the report is added, so the report travels inside the bundle it proves.

## The data

```json
{
  "package": "haiccing/<package>",
  "content": "<hash>",
  "bare": "v1.36.0",
  "date": "2026-01-01T00:00:00.000Z",
  "set": "full",
  "ok": true,
  "units": [
    { "unit": "bundle/test code", "ok": true,
      "tests": { "passed": 1, "total": 1 },
      "asserts": { "passed": 2, "total": 2 },
      "failures": [] }
  ]
}
```

## Pre-release

- **Written by the pre-release**: the package bundled, its `full` set run from the bundle, the report written and the package bundled again with it.
- **A release holds its report**: the report of its own pre-release.
- **Current**: nothing in the package changed, its content the same, nothing run again, the same release out.
- **Stale**: a report naming another content; the package changed since it was tested.
- **Information without a rebuild**: `package.json`'s `status`, `pending` and `signoff` updated at any time, the report then stale, required current only at release.
