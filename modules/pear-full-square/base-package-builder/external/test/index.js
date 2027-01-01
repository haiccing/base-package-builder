// test: package/test, a package's pre-release: its final test run, and the
// report that proves it (README.md beside it). For each package: assembled
// and bundled into the sources (assemble's and bundle's code, in this
// process); when its test report (test-reports/full/full.json) names the
// bundle's content and passed, it is current and nothing is run. Else its
// full composite is run from the bundle, a process with the Bare running
// (test/run-bag full, a standalone run: HAICC_BUILD set, here and in its
// environment; SOURCES the sources folder; HAICC_REPORT_FOLDER the
// package's folder and HAICC_REPORT_CONTENT the bundle's content; its unit
// lines on standard error, its answer the last line of standard output),
// the run writing the report itself (passed or not; full.json, and full.md,
// the same to read), and the package bundled again with it: a release
// holds the report of its own pre-release. This handler writes no report.
// Nothing changed, nothing rerun: the same bundle comes out. Forced, the
// last full report is removed before the package is bundled, so a run broken
// off leaves none passed, in the package nor in its bundle.
// With --changed, a package released in the folder given is run on what
// changed alone: its files against its release bundle's (diff's
// differences), given to test/run-changed, its report told into
// <out>/reports/<org>/<package>/, the last one there removed before the
// package is bundled, the package's own left as it is and the package not
// bundled again. One not released there: full, said. Nothing run only on a
// full report current, the proof of all of it, the line's set full; a changed
// report, telling neither its release nor what it left out, never.
//   package/test <package folder>... [--out=<folder>] [--force] [--root=<folder>] [--hosts=<platform>,...] [--changed=<release folder>]
//     --force   run even when the full report is current
//     --changed the sources folder the package was released into, what
//               changed since run alone; there, not the one written to,
//               a package it lists with its bundle
//     --root    the root the packages are built from, its sources/ the
//               default out; the current folder by default
//     --hosts   the platforms the bundles' addons are resolved for; the
//               root's by default (its package.json's assemble.platforms)
// A line a package, { package, set, report, ok, content }, set full or
// changed, report one of current (nothing run), written: the result of its
// step package, one a package (package-test.js prints each). A run not
// passed: its answer message as it is, a line each named by the package,
// logged at error and in the answer, the answer { ok: false, message }; a
// run that gave none broke off, its report removed. A changed run's answer
// message in the answer passed too, naming what it left out. A package
// refused by its assembly or its bundling (its handler mapping): thrown, the
// packages after it not built. A dry run: what it would do, said, nothing
// written.
import process from 'bare-process'
import os from 'bare-os'
import { join, basename } from 'bare-path'
import { readFileSync, rmSync, existsSync, statSync, realpathSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import Bundle from 'bare-bundle'
import { statusOf } from '../../lib/report.js'
import { assemblyOf, writeAssembly } from '../assemble/index.js'
import { optionsOf, mappingChecked, bundlePackage } from '../bundle/index.js'
import { entryOf, differences } from '../diff/index.js'
import { answered } from '../compare/index.js'

const USAGE = 'usage: test <package folder>... [--out=<folder>] [--force] [--root=<folder>] [--hosts=<platform>,...] [--changed=<release folder>]'

const nameOf = o => `${o.org}/${basename(o.folder)}`

// The release folder checked: there; not the one written to, by whatever
// path, as a build there would leave the next run nothing changed; each
// package it lists with its bundle.
function releaseChecked (changed, packages) {
  if (!existsSync(changed) || !statSync(changed).isDirectory()) throw new Error(`Refused: ${changed}, no release folder there.`)
  const { out } = packages[0]
  if (existsSync(out) && realpathSync(out) === realpathSync(changed)) throw new Error(`Refused: ${changed}, the release folder is the one written to.`)
  for (const name of packages.map(nameOf)) {
    const entry = entryOf(changed, name)
    if (entry && !existsSync(join(changed, entry.file))) throw new Error(`Refused: ${changed}, it lists ${name}, its bundle not there.`)
  }
}

// The boundary, checked once: each package folder a package, the root a
// root, as bundle checks them, the release folder where given; its handler
// mapping checked by its assembly and its bundling, each build. -> each its
// bundling's options.
function boundary (folders, { out, root, hosts, changed }) {
  if (!folders.length || !['undefined', 'string'].includes(typeof changed)) throw new Error(USAGE)
  const packages = folders.map(f => optionsOf(f, { out, root, hosts }))
  if (changed !== undefined) releaseChecked(changed, packages)
  return packages
}

// A package's bundle in the release folder given; null: none given, or not
// released there.
function releasedOf (changed, name) {
  const entry = changed === undefined ? null : entryOf(changed, name)
  return entry ? Bundle.from(readFileSync(join(changed, entry.file))) : null
}
// The package's files against its release's, added, removed and changed,
// each from the package's top.
const changedFiles = (folder, released) => Object.values(differences(folder, released)).flat().map(k => k.slice(1))

const removeReport = (folder, set) => rmSync(join(folder, 'test-reports', set), { recursive: true, force: true })

// A run from the bundle, its request's target and arguments, a process of
// its own, told the folder its report goes in and the content. -> its
// answer, null when it broke off.
function runFrom (out, entry, folder, request) {
  const env = { ...Object.fromEntries(Object.keys(process.env).map(k => [k, process.env[k]])), SOURCES: out, HAICC_BUILD: os.getEnv('HAICC_BUILD'), HAICC_REPORT_FOLDER: folder, HAICC_REPORT_CONTENT: entry.content }
  const ran = spawnSync(os.execPath(), [join(out, entry.file), ...request], { stdio: ['ignore', 'pipe', 'inherit'], env })
  // catch: no answer line (the run broke off): none
  try { return JSON.parse(ran.stdout.toString().trim().split('\n').at(-1)) } catch { return null }
}

// Assembled, then bundled, its mapping checked by each: refused, thrown.
// -> its manifest entry.
const build = o => { writeAssembly(assemblyOf(o)); mappingChecked(o.folder); return bundlePackage(o) }

// A package pre-released. -> { line, said }: its line, and its run's answer
// message, a line each, where it did not pass or ran what changed alone.
async function preReleased (o, name, { force, changed }) {
  const released = releasedOf(changed, name)
  const set = released ? 'changed' : 'full'
  const folder = released ? join(o.out, 'reports', name) : o.folder
  if (force || released) removeReport(folder, set)
  const entry = await build(o)
  const { content } = entry
  if (!force && statusOf(o.folder, content) === 'current') return { line: { package: name, set: 'full', report: 'current', ok: true, content }, said: [] }
  const request = released ? ['test/run-changed', ...changedFiles(o.folder, released)] : ['test/run-bag', 'full']
  const answer = runFrom(o.out, entry, folder, request)
  // broken off after its report was written: none passed left
  if (!answer) removeReport(folder, set)
  if (!released) {
    // bundled again, the report in it: its content the same, by what the hash leaves out
    const again = await build(o)
    if (again.content !== content) throw new Error(`${name}: its content changed by adding the report (${content} -> ${again.content})`)
  }
  const ok = statusOf(folder, content, set) === 'current'
  const message = answer?.message ?? 'no answer: the run broke off'
  const asked = released ? request[0] : request.join(' ')
  return { line: { package: name, set, report: 'written', ok, content }, said: ok && !released ? [] : message.split('\n').map((l, n) => `${name}: ${n === 0 ? `${asked}: ` : ''}${l}`) }
}

export async function test (exec, { args, flags }) {
  const dry = flags['dry-run'] === true
  const force = flags.force === true
  const { changed } = flags
  const packages = await exec.step('read', `Read ${args.join(', ')}.`, () => boundary(args, flags))
  const names = packages.map(nameOf)
  const counted = `${names.length} ${names.length === 1 ? 'package' : 'packages'}`
  const inFull = name => changed !== undefined && !entryOf(changed, name) ? [`${name}: not released in ${changed}, in full.`] : []
  if (dry) {
    const what = changed === undefined ? 'each full composite' : `what changed in each since its release in ${changed}`
    return answered(exec, 'dryRun', [`Dry run: ${counted} to assemble and bundle into ${packages[0].out}, ${what} run from its bundle unless its report is current, nothing written.`, ...names.flatMap(n => [`Package: ${n}`, ...inFull(n)])].join('\n'))
  }
  // a standalone run: HAICC_BUILD set here, and in the environment the bundle is run with
  if (!os.hasEnv('HAICC_BUILD')) os.setEnv('HAICC_BUILD', '1')
  const lines = []
  let failed = 0
  for (const [i, o] of packages.entries()) {
    const notReleased = inFull(names[i])
    let said
    const line = await exec.step('package', l => `${l.package}: ${l.report}, ${l.ok ? 'passed' : 'not passed'}.`, async () => {
      const r = await preReleased(o, names[i], { force, changed })
      said = r.said
      return r.line
    })
    if (!line.ok) for (const l of said) exec.log('error', 'failed', l)
    if (!line.ok) failed++
    lines.push(`${line.package}: ${line.report}, ${line.ok ? 'passed' : 'not passed'}.`, ...notReleased, ...said)
  }
  const message = answered(exec, failed ? 'notPassed' : 'passed', [failed ? `Pre-released: ${counted}, ${failed} not passed.` : `Pre-released: ${counted}, passed.`, ...lines].join('\n'))
  return failed ? { ok: false, message } : message
}
