// base-package-builder-logging: its methods, exported (README.md beside it).
import { randomUUID } from 'bare-crypto'
import { openSync, writeSync } from 'bare-fs'

// The processors of each stream, one set a process, whichever copy of the module.
const streams = globalThis[Symbol.for('base-package-builder-logging')] ??= { headline: [], detail: [] }

export function log (headline, detail) {
  const added = { guid: randomUUID(), time: new Date().toISOString() }
  send('headline', headline, added)
  if (detail) send('detail', detail, added)
}

// Another stream's name throws: it has no processors to push to.
export function attach (stream, processor) {
  streams[stream].push(processor)
}

export function toFile (path) {
  const file = open(path)
  if (file === null) return () => {}
  return entry => { writeSync(file, JSON.stringify(entry) + '\n') }
}

function send (stream, given, added) {
  for (const processor of streams[stream]) {
    // catch: whatever a processor throws, ignored: the caller and the other processors go on
    try { processor({ ...given, ...added }) } catch {}
  }
}

function open (path) {
  // catch: a file that cannot be opened: null, its entries go nowhere
  try { return openSync(path, 'a') } catch { return null }
}
