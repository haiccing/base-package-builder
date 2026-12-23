// package: a package against the structure it is to have: its files, its
// layout, its composites, its pages, and the tests of its own it must have
// by what it provides (README.md beside it). Each -> [{ check, detail }].
import { readFileSync, readdirSync, statSync, existsSync } from 'bare-fs'
import { join, resolve, relative, sep } from 'bare-path'
import { pathToFileURL } from 'bare-url'
import { testNames } from '../tests/index.js'

// The package template, dormant, merging into the builder: asked for no
// test of its own.
export const TEMPLATE = 'base-docs-package'

const json = f => JSON.parse(readFileSync(f, 'utf8'))
const isDir = d => existsSync(d) && statSync(d).isDirectory()
const dirs = d => isDir(d) ? readdirSync(d).sort().filter(n => isDir(join(d, n))) : []
const files = d => isDir(d) ? readdirSync(d).sort().filter(n => !isDir(join(d, n))) : []
const path = (pkg, at) => relative(pkg, at).split(sep).join('/')

// What a package provides, read from its files: the protocols of its
// protocol.js (null: it could not be loaded), a program (run.js), its
// unpacking (deploy.js: deploy), hooks, an mrepo of its own (a list of
// packages); whether it is the package template, or a documentation
// package.
export async function provides (pkg) {
  const pj = existsSync(join(pkg, 'package.json')) ? json(join(pkg, 'package.json')) : {}
  let protocols = []
  if (existsSync(join(pkg, 'protocol.js'))) {
    // catch: a protocol.js that does not load: its protocols unknown here (the mrepo check says why)
    try { protocols = Object.keys((await import(pathToFileURL(join(pkg, 'protocol.js')).href)).protocols ?? {}).sort() } catch { protocols = null }
  }
  return {
    template: pj.name === TEMPLATE,
    docs: pj.docs === true,
    protocols,
    run: existsSync(join(pkg, 'run.js')),
    deploy: existsSync(join(pkg, 'deploy.js')),
    hooks: existsSync(join(pkg, 'mrepo', 'runtime', 'hooks')),
    list: existsSync(join(pkg, 'mrepo', 'packages', '.layer.json')),
    modules: dirs(join(pkg, 'modules')).some(n => n !== 'node_modules')
  }
}

// The layout: a folder per package, test/<family>/, its family its
// repository's name without base- (its package.json's name); its bags in
// atomic/, a folder a subject, a folder a test within it; its composites
// in composite/, <name>.json. The old layouts' folders: test/generic/,
// test/specific/.
const OLD = ['generic', 'specific']
const name = pkg => existsSync(join(pkg, 'package.json')) ? json(join(pkg, 'package.json')).name ?? '' : ''
export const familyOf = pkg => name(pkg).replace(/^base-/, '')
// A test in test/ itself, the mixed layout's: a folder with its run.js or
// a test file directly in it.
const aTest = d => existsSync(join(d, 'run.js')) || files(d).some(n => n.endsWith('.test.js'))
// The package folders: test/'s folders but the old layouts'.
const families = pkg => dirs(join(pkg, 'test')).filter(f => !OLD.includes(f) && !aTest(join(pkg, 'test', f)))
// Those checked: every package folder but the template's own, its folder
// documenting one left alone.
const checked = pkg => new Set(families(pkg).filter(f => !(name(pkg) === TEMPLATE && f === familyOf(pkg))))
const familyIn = uri => uri.split('/')[0]

// A test's or a bag's folder, by its URI: <family>/<subject>[/<test>].
export function folderOf (pkg, uri) {
  const [family, subject, ...test] = uri.split('/')
  return join(pkg, 'test', family, 'atomic', subject, ...test)
}
// Every package folder's bags and tests, each { uri, folder }.
export const bagsOf = pkg => families(pkg).flatMap(f => dirs(join(pkg, 'test', f, 'atomic')).map(s => ({ uri: `${f}/${s}`, folder: folderOf(pkg, `${f}/${s}`) })))
export const testsOf = pkg => bagsOf(pkg).flatMap(b => dirs(b.folder).map(t => ({ uri: `${b.uri}/${t}`, folder: join(b.folder, t) })))
// Every package folder's composites, each { name, family, tests }, read as
// they are.
export const compositesOf = pkg => families(pkg).flatMap(f => files(join(pkg, 'test', f, 'composite')).filter(n => n.endsWith('.json')).map(n => ({ name: n.slice(0, -'.json'.length), family: f, tests: json(join(pkg, 'test', f, 'composite', n)).tests })))

// Its files: a README and a LICENSE; the folder its test report goes in;
// its package.json's description, license and type; the modules it starts
// from, a list. No pin asked for: an old one, package.json's template, left
// alone until its package's next task.
export function checkFiles (pkg) {
  const out = []
  const at = detail => out.push({ check: 'package', detail })
  for (const f of ['README.md', 'LICENSE', 'package.json']) if (!existsSync(join(pkg, f))) at(`${f}: not there`)
  // where its test report goes (the report itself is its pre-release's)
  if (!existsSync(join(pkg, 'test-reports', 'README.md'))) at('test-reports/: not there, or without its README.md')
  if (!existsSync(join(pkg, 'package.json'))) return out
  let pj = null
  try { pj = json(join(pkg, 'package.json')) } catch (err) { at(`package.json: ${err.message}`); return out }
  if (!pj.description) at('package.json: no description')
  if (!pj.license) at('package.json: no license')
  if (pj.type !== 'module') at(`package.json: type ${pj.type} (module)`)
  if (!Array.isArray(pj.modules)) at('package.json: modules, the list of the modules the unit starts from')
  // the modules it is the principal of (the one package each is
  // implemented for, its tests the change's: base-docs-package, "The
  // rules"), each one it carries
  if (pj.principal !== undefined) {
    if (!Array.isArray(pj.principal)) at('package.json: principal, a list of <org>/<module>, the modules it is the principal of')
    else for (const m of pj.principal) if (typeof m !== 'string' || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(m) || !existsSync(join(pkg, 'modules', m))) at(`package.json: principal ${m}: not a module it carries (modules/${m})`)
  }
  return out
}

// Its layout, the new one alone: the old ones refused (test/generic/,
// test/specific/, a test in test/ itself, a set file, test/<set>.json);
// each package folder with its atomic/ and its composite/; every test a
// folder with its run.js and its README.
export function checkLayout (pkg) {
  const out = []
  const at = detail => out.push({ check: 'package', detail })
  const test = join(pkg, 'test')
  for (const f of dirs(test)) {
    if (OLD.includes(f)) at(`test/${f}/: the old layout, refused (test/<family>/atomic/<subject>/<test>/)`)
    else if (aTest(join(test, f))) at(`test/${f}/: a test in test/ itself, refused (test/<family>/atomic/<subject>/${f}/)`)
  }
  for (const n of files(test).filter(n => n.endsWith('.json'))) at(`test/${n}: a set file, refused (test/<family>/composite/${n})`)
  const mine = checked(pkg)
  for (const f of mine) for (const d of ['atomic', 'composite']) if (!isDir(join(test, f, d))) at(`test/${f}/: no ${d}/`)
  for (const t of testsOf(pkg).filter(t => mine.has(familyIn(t.uri)))) {
    for (const f of ['run.js', 'README.md']) if (!existsSync(join(t.folder, f))) at(`${path(pkg, t.folder)}: no ${f}`)
  }
  return out
}

// Its composites: each a description and its tests, every name a bag
// (<family>/<subject>) or a test (<family>/<subject>/<test>) that exists,
// in any package folder. Each file's form first, at the boundary; once
// every one reads, their names through compositesOf, the one reading.
export function checkComposites (pkg) {
  const out = []
  const at = detail => out.push({ check: 'package', detail })
  const mine = checked(pkg)
  const where = (f, n) => `test/${f}/composite/${n}`
  for (const f of mine) {
    const dir = join(pkg, 'test', f, 'composite')
    for (const n of files(dir).filter(n => n.endsWith('.json'))) {
      let c = null
      try { c = json(join(dir, n)) } catch (err) { at(`${where(f, n)}: ${err.message}`); continue }
      if (!c.description) at(`${where(f, n)}: no description`)
      if (!Array.isArray(c.tests)) at(`${where(f, n)}: tests, a list of URIs`)
    }
  }
  if (out.length) return out
  const known = new Set([...bagsOf(pkg), ...testsOf(pkg)].map(b => b.uri))
  for (const c of compositesOf(pkg).filter(c => mine.has(c.family))) {
    for (const u of c.tests) if (!known.has(u)) at(`${where(c.family, `${c.name}.json`)}: ${u}: no such bag or test`)
  }
  return out
}

// A page's entries: the `- ` lines of its ## Tests section, an entry
// running on over indented lines one.
function entriesOf (file) {
  const out = []
  let on = false
  let last = false
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (/^#/.test(line)) { on = /^## Tests\s*$/.test(line); last = false; continue }
    if (!on) continue
    if (line.startsWith('- ')) { out.push(line.slice(2).trim()); last = true } else if (last && /^\s+\S/.test(line)) out[out.length - 1] += ' ' + line.trim()
    else last = false
  }
  return out
}
// The test files a test's run.js runs: each it imports by a relative path
// ending in .test.js, its own or a carried module's.
const runsOf = dir => [...readFileSync(join(dir, 'run.js'), 'utf8').matchAll(/^\s*import\s+(['"])(\.{1,2}\/[^'"]+\.test\.js)\1/gm)].map(m => resolve(dir, m[2]))

// Its pages: a subject's README lists each of its tests, a line each,
// `- **<test>**: ...`, and none else, a subject with no test refused; a test's README its tests' titles,
// a line each, `- <title>`, the titles the *.test.js its run.js runs
// declares (internal/tests' testNames, a template a pattern), and none
// else; a test whose run.js runs none, what it runs, at least a line.
export function checkPages (pkg) {
  const out = []
  const at = detail => out.push({ check: 'package', detail })
  const mine = checked(pkg)
  for (const b of bagsOf(pkg).filter(b => mine.has(familyIn(b.uri)))) {
    const page = join(b.folder, 'README.md')
    const tests = dirs(b.folder)
    if (!tests.length) at(`${path(pkg, b.folder)}: a subject with no test, refused`)
    if (!existsSync(page)) { at(`${path(pkg, b.folder)}: no README.md`); continue }
    const listed = entriesOf(page).map(e => e.match(/^\*\*([^*]+)\*\*/)?.[1] ?? e)
    for (const t of tests) if (!listed.includes(t)) at(`${path(pkg, page)}: not listed: ${t}`)
    for (const e of listed) if (!tests.includes(e)) at(`${path(pkg, page)}: listed, no such test: ${e}`)
  }
  for (const t of testsOf(pkg).filter(t => mine.has(familyIn(t.uri)))) {
    const page = join(t.folder, 'README.md')
    // without its page or its run.js: said by the layout
    if (!existsSync(page) || !existsSync(join(t.folder, 'run.js'))) continue
    const entries = entriesOf(page)
    const runs = runsOf(t.folder)
    const there = runs.filter(f => existsSync(f))
    for (const f of runs.filter(f => !there.includes(f))) at(`${path(pkg, join(t.folder, 'run.js'))}: ${path(pkg, f)}: not there`)
    if (!runs.length) { if (!entries.length) at(`${path(pkg, page)}: no tests listed, what its run.js runs`); continue }
    const titles = there.flatMap(f => testNames(readFileSync(f, 'utf8')))
    const fits = (n, e) => n.pattern ? n.pattern.test(e) : e === n.name
    for (const n of titles) if (!entries.some(e => fits(n, e))) at(`${path(pkg, page)}: not listed: ${n.name}`)
    for (const e of entries) if (!titles.some(n => fits(n, e))) at(`${path(pkg, page)}: listed, no such test: ${e}`)
  }
  return out
}

// Its tests for what it provides, in its own folder, test/<family>/: a
// package that provides protocols, a program, hooks, a list or a
// deploy.js has at least one; one with a deploy.js, it provides deploy, a
// test named deployed, in any subject, deployed in an install of its own.
// A package providing nothing of its own needs no folder of its own; the
// template is asked for none.
export function checkTests (pkg, what) {
  const out = []
  const at = detail => out.push({ check: 'package', detail })
  if (what.protocols === null) at('protocol.js: could not be loaded, its protocols unknown')
  if (what.template) return out
  const family = familyOf(pkg)
  const own = testsOf(pkg).filter(t => familyIn(t.uri) === family)
  if (what.deploy && !own.some(t => t.uri.split('/')[2] === 'deployed')) at(`it provides deploy (deploy.js): no deployed test of its own (test/${family}/atomic/<subject>/deployed/), deployed in an install of its own`)
  const brings = [...(what.protocols ?? []).map(p => `the ${p} protocol`), what.run && 'a program (run.js)', what.deploy && 'deploy (deploy.js)', what.hooks && 'hooks', what.list && 'an mrepo of its own (its list of packages)'].filter(Boolean)
  if (brings.length && !own.length) at(`it provides ${brings.join(', ')}: no test of its own (test/${family}/)`)
  return out
}

// All of it.
export async function checkOwn (pkg) {
  const what = await provides(pkg)
  return [...checkFiles(pkg), ...checkLayout(pkg), ...checkComposites(pkg), ...checkPages(pkg), ...checkTests(pkg, what)]
}
