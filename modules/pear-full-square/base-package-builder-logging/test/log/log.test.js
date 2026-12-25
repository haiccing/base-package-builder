// log and attach: what reaches a processor, and that nothing comes back to the caller.
import test from 'brittle'
import { mkdtempSync, rmSync, copyFileSync, symlinkSync } from 'bare-fs'
import { join, dirname } from 'bare-path'
import { tmpdir } from 'bare-os'
import { fileURLToPath, pathToFileURL } from 'bare-url'
import { log, attach } from '../../index.js'

const streams = globalThis[Symbol.for('base-package-builder-logging')]

// Both streams emptied, then a processor on each that keeps its entries.
function empty () {
  streams.headline.length = streams.detail.length = 0
}
function kept () {
  empty()
  const entries = { headline: [], detail: [] }
  attach('headline', e => entries.headline.push(e))
  attach('detail', e => entries.detail.push(e))
  return entries
}

test('log: a headline alone', (t) => {
  const { headline, detail } = kept()
  log({ action: 'a' })
  t.is(headline.length, 1)
  t.is(headline[0].action, 'a')
  t.ok(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(headline[0].guid), 'a random UUID')
  t.is(new Date(headline[0].time).toISOString(), headline[0].time, 'an ISO time')
  t.alike(detail, [], 'nothing on the detail stream')
})

test('log: a headline with its detail', (t) => {
  const { headline, detail } = kept()
  log({ action: 'a' }, { message: 'm' })
  const { guid, time } = headline[0]
  t.alike(headline, [{ action: 'a', guid, time }])
  t.alike(detail, [{ message: 'm', guid, time }], 'the same guid and time')
})

test('log: two calls, two GUIDs', (t) => {
  const { headline } = kept()
  log({})
  log({})
  t.is(headline.length, 2)
  t.not(headline[0].guid, headline[1].guid)
})

test('log: the objects as given', (t) => {
  const { headline, detail } = kept()
  const h = { action: 'a', guid: 'mine', nested: { n: [1, null] } }
  const d = { message: 'm', time: 'mine' }
  log(h, d)
  const { guid, time } = headline[0]
  t.not(guid, 'mine', 'the caller\'s guid replaced')
  t.not(detail[0].time, 'mine', 'the caller\'s time replaced')
  t.alike(headline, [{ action: 'a', guid, time, nested: { n: [1, null] } }], 'every other field passed on')
  t.alike(detail, [{ message: 'm', guid, time }])
  t.alike(h, { action: 'a', guid: 'mine', nested: { n: [1, null] } }, 'the caller\'s own unchanged')
  t.alike(d, { message: 'm', time: 'mine' })
})

test('log: several processors', (t) => {
  empty()
  const calls = []
  attach('headline', e => calls.push(['first', e.n]))
  attach('headline', e => calls.push(['second', e.n]))
  log({ n: 1 })
  log({ n: 2 })
  t.alike(calls, [['first', 1], ['second', 1], ['first', 2], ['second', 2]], 'every entry, in the order attached')
})

test('log: none attached', (t) => {
  empty()
  t.is(log({ action: 'a' }, { message: 'm' }), undefined)
})

test('log: one that throws', (t) => {
  empty()
  const after = []
  attach('headline', () => { throw new Error('a processor\'s') })
  attach('headline', e => after.push(e.action))
  t.is(log({ action: 'a' }), undefined, 'log returns')
  t.alike(after, ['a'], 'the other still called')
})

test('log: two copies of the module', async (t) => {
  const { headline } = kept()
  // the module copied to another folder, the third-party code it imports linked beside it
  const dir = mkdtempSync(join(tmpdir(), 'log-copy-'))
  t.teardown(() => rmSync(dir, { recursive: true, force: true }))
  copyFileSync(fileURLToPath(new URL('../../index.js', import.meta.url)), join(dir, 'index.mjs'))
  symlinkSync(dirname(dirname(fileURLToPath(import.meta.resolve('bare-fs')))), join(dir, 'node_modules'))
  const copy = await import(pathToFileURL(join(dir, 'index.mjs')).href)
  t.not(copy.log, log, 'another copy')
  copy.log({ action: 'through the copy' })
  t.is(headline[0].action, 'through the copy')
})

test('attach: another stream\'s name', (t) => {
  t.exception.all(() => attach('other', () => {}))
})
