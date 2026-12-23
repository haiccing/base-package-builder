# test-reports/

A structural component, the builder's: the proof that the package's tests were run and passed.

## Reports

- **A folder per name run**: `test-reports/<name>/` holds the report of the last run of a bag, a folder the package declares owned; a run by path has its own, `test-reports/<URI>/`.
- **Empty in development**: development keeps the folder empty; a run from the package writes its report only when it fails, and removes it when the run passes.
- **Every failure in it**: a failing test, a unit where no test ran, a unit with no assert, a thrown error and a refused name; a skipped test not one.
- **Without content in development**: a run from the package has no bundle, so its report carries no `content`, and `<name>.md` no Content row.
- **To read**: `<name>.md`, a sentence, an overview and a table of the units, written from the data, never by hand; its last sentence says who wrote it.
- **As data**: `<name>.json`, every unit with its tests, asserts and failures, `set` the name run, each `unit` a test by its record's path, a carried module's by `units` as `<record's path>/<org>/<module>`.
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
    { "unit": "package-builder/atomic/code-rules/rules", "ok": true,
      "tests": { "passed": 1, "total": 1 },
      "asserts": { "passed": 2, "total": 2 },
      "failures": [] }
  ]
}
```

## Pre-release

- **Written by the pre-release's run**: the package bundled, its `full` composite run from the bundle, the run writing the report, the package bundled again with it.
- **A release holds its report**: the report of its own pre-release.
- **Current**: nothing in the package changed, its content the same, nothing run again, the same release out.
- **Stale**: a report naming another content; the package changed since it was tested.
- **Information without a rebuild**: `package.json`'s `status`, `pending` and `signoff` updated at any time, the report then stale, required current only at release.
