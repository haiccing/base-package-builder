// structure: a package against the structure it is to have: its files, its
// tests in bags, their pages, and the tests of its own it must have by what
// it provides (README.md beside it). -> [{ check, detail }], check always
// structure. Written from pkgm-base-check's internal/package, its rules
// kept, the test layout's replaced by the one below; its helpers copied
// here, pkgm-base-check removed later.
import { readFileSync, readdirSync, statSync, existsSync } from 'bare-fs'
import { join, relative, sep } from 'bare-path'
import { pathToFileURL } from 'bare-url'

// The package template, dormant, merging into the builder: asked for no
// test of its own, its own family's folder unchecked.
const TEMPLATE = 'base-docs-package'
// The script handler: its record's file run, its titles the page's.
const SCRIPT = 'pear-full-square/base-package-builder-test/script'
// The old layouts' folders: test/generic/, test/specific/.
const OLD = ['generic', 'specific']
// The generated index, the one file of its kind in test/.
const BAGS = 'bags.json'

const json = f => JSON.parse(readFileSync(f, 'utf8'))
const isDir = d => existsSync(d) && statSync(d).isDirectory()
const dirs = d => isDir(d) ? readdirSync(d).sort().filter(n => isDir(join(d, n))) : []
const files = d => isDir(d) ? readdirSync(d).sort().filter(n => !isDir(join(d, n))) : []
const path = (pkg, at) => relative(pkg, at).split(sep).join('/')
const isRecord = v => v !== null && typeof v === 'object' && !Array.isArray(v)

// The names of the tests a file declares: each `test('<name>'` call, its
// quotes undone; a name written as a template a pattern, what is in
// `${...}` any text, a leading `${...}: ` that may be left out (copied
// from pkgm-base-check's internal/tests, testNames). -> [{ name, pattern }]
function testNames (text) {
  const out = []
  const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  for (const m of text.matchAll(/(?<![.\w$`])test\(\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1/g)) {
    const name = m[2].replace(/\\(.)/g, '$1')
    if (m[1] !== '`' || !name.includes('${')) { out.push({ name, pattern: null }); continue }
    const body = name.split(/\$\{[^}]*\}/).map(escape).join('.*')
    const short = name.replace(/^\$\{[^}]*\}[:\s]*/, '')
    const alt = short !== name ? '|' + short.split(/\$\{[^}]*\}/).map(escape).join('.*') : ''
    out.push({ name, pattern: new RegExp(`^(?:${body}${alt})$`) })
  }
  return out
}

// A page's entries under a heading: the `- ` lines of its section, an
// entry running on over indented lines one.
function entriesOf (file, heading) {
  const out = []
  let on = false
  let last = false
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (/^#/.test(line)) { on = line.replace(/\s+$/, '') === `## ${heading}`; last = false; continue }
    if (!on) continue
    if (line.startsWith('- ')) { out.push(line.slice(2).trim()); last = true } else if (last && /^\s+\S/.test(line)) out[out.length - 1] += ' ' + line.trim()
    else last = false
  }
  return out
}
// A glossary's names: `- **<name>**: ...`, the bold part.
const namesOf = (file, heading) => entriesOf(file, heading).map(e => e.match(/^\*\*([^*]+)\*\*/)?.[1] ?? e)

// The package: its name, its family (its name without base-).
const nameOf = pkg => existsSync(join(pkg, 'package.json')) ? json(join(pkg, 'package.json')).name ?? '' : ''
const familyOf = pkg => nameOf(pkg).replace(/^base-/, '')

// A folder in test/ that is a test, the old flat layout's: its run.js, or a
// test file directly in it.
const aTest = d => existsSync(join(d, 'run.js')) || files(d).some(n => n.endsWith('.test.js'))
// The families: test/'s folders but the old layouts' and the tests in it.
const families = pkg => dirs(join(pkg, 'test')).filter(f => !OLD.includes(f) && !aTest(join(pkg, 'test', f)))
// Those checked: every family but the template's own.
const checked = pkg => families(pkg).filter(f => !(nameOf(pkg) === TEMPLATE && f === familyOf(pkg)))
// A family's bags of a kind, atomic or composite: { family, name, folder }.
const bagsOf = (pkg, kind, fams = families(pkg)) => fams.flatMap(family => dirs(join(pkg, 'test', family, kind)).map(name => ({ family, name, folder: join(pkg, 'test', family, kind, name) })))
// An atomic bag's records, each <test>.json: { test, file }.
const recordsOf = bag => files(bag.folder).filter(n => n.endsWith('.json')).map(n => ({ test: n.slice(0, -'.json'.length), file: join(bag.folder, n) }))

// What a package provides, read from its files: the protocols of its own
// protocol folders (owns' entries under protocols/) and of its
// protocol.js (null: it could not be loaded), a program (run.js), its
// unpacking (deploy.js), hooks, an mrepo of its own (a list of packages);
// whether it is the package template.
async function provides (pkg) {
  const pj = existsSync(join(pkg, 'package.json')) ? json(join(pkg, 'package.json')) : {}
  const owned = (Array.isArray(pj.owns) ? pj.owns : []).map(f => String(f).replace(/\/+$/, '')).filter(f => f === 'protocols' || f.startsWith('protocols/'))
  const folders = owned.flatMap(f => f === 'protocols' ? dirs(join(pkg, 'protocols')) : isDir(join(pkg, f)) ? [f.slice('protocols/'.length)] : [])
  let configured = []
  if (existsSync(join(pkg, 'protocol.js'))) {
    // catch: a protocol.js that does not load: its protocols unknown here, said by checkTests (the mrepo check says why)
    try { configured = Object.keys((await import(pathToFileURL(join(pkg, 'protocol.js')).href)).protocols ?? {}) } catch { configured = null }
  }
  return {
    template: pj.name === TEMPLATE,
    protocols: configured === null ? null : [...new Set([...folders, ...configured])].sort(),
    run: existsSync(join(pkg, 'run.js')),
    deploy: existsSync(join(pkg, 'deploy.js')),
    hooks: existsSync(join(pkg, 'mrepo', 'runtime', 'hooks')),
    list: existsSync(join(pkg, 'mrepo', 'packages', '.layer.json'))
  }
}

// Its files: a README and a LICENSE; the folder its test report goes in;
// its package.json's description, license and type; the modules it starts
// from, a list; its principal modules, where there, each one it carries.
// No pin asked for: an old one, package.json's template, left alone.
function checkFiles (pkg) {
  const out = []
  const at = detail => out.push({ check: 'structure', detail })
  for (const f of ['README.md', 'LICENSE', 'package.json']) if (!existsSync(join(pkg, f))) at(`${f}: not there`)
  if (!existsSync(join(pkg, 'test-reports', 'README.md'))) at('test-reports/: not there, or without its README.md')
  if (!existsSync(join(pkg, 'package.json'))) return out
  let pj = null
  try { pj = json(join(pkg, 'package.json')) } catch (err) { at(`package.json: ${err.message}`); return out }
  if (!pj.description) at('package.json: no description')
  if (!pj.license) at('package.json: no license')
  if (pj.type !== 'module') at(`package.json: type ${pj.type} (module)`)
  if (!Array.isArray(pj.modules)) at('package.json: modules, the list of the modules the unit starts from')
  if (pj.principal !== undefined) {
    if (!Array.isArray(pj.principal)) at('package.json: principal, a list of <org>/<module>, the modules it is the principal of')
    else for (const m of pj.principal) if (typeof m !== 'string' || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(m) || !existsSync(join(pkg, 'modules', m))) at(`package.json: principal ${m}: not a module it carries (modules/${m})`)
  }
  return out
}

// Its layout, the one alone: test/<family>/atomic/<bag>/ and
// test/<family>/composite/<bag>/, each family both folders, test/bags.json
// the generated index; the old layouts refused: test/generic/,
// test/specific/, a test's folder with a run.js or a test file directly
// in test/<x>/, a set file in test/, test/<family>/composite/<name>.json.
function checkLayout (pkg) {
  const out = []
  const at = detail => out.push({ check: 'structure', detail })
  const test = join(pkg, 'test')
  for (const f of dirs(test)) {
    if (OLD.includes(f)) at(`test/${f}/: the old layout, refused (test/<family>/atomic/<bag>/)`)
    else if (aTest(join(test, f))) at(`test/${f}/: a test in test/ itself, refused (test/<family>/atomic/<bag>/<test>.json)`)
  }
  for (const n of files(test).filter(n => n.endsWith('.json') && n !== BAGS)) at(`test/${n}: a set file, refused (test/<family>/composite/<bag>/members.json)`)
  for (const f of checked(pkg)) {
    for (const d of ['atomic', 'composite']) if (!isDir(join(test, f, d))) at(`test/${f}/: no ${d}/`)
    for (const n of files(join(test, f, 'composite')).filter(n => n.endsWith('.json'))) at(`test/${f}/composite/${n}: the old composite, refused (test/${f}/composite/${n.slice(0, -'.json'.length)}/members.json)`)
  }
  return out
}

// Its atomic bags, the template's own family aside: each its page, its
// records, each <test>.json with its handler (<org>/<module>/<function>)
// and its input, an object; a script record's file there; nothing else in
// it but a script record's file and examples/; a bag with no record
// refused. Its page lists each record under ## Tests, `- **<test>**: ...`,
// and none else; a script record's titles, read from its file, under
// ## <test> tests, and none else.
function checkAtomic (pkg) {
  const out = []
  const at = detail => out.push({ check: 'structure', detail })
  for (const bag of bagsOf(pkg, 'atomic', checked(pkg))) {
    const where = path(pkg, bag.folder)
    const records = recordsOf(bag)
    if (!records.length) at(`${where}: a bag with no record, refused`)
    const scripts = []
    for (const r of records) {
      let rec = null
      try { rec = json(r.file) } catch (err) { at(`${path(pkg, r.file)}: ${err.message}`); continue }
      if (!isRecord(rec)) { at(`${path(pkg, r.file)}: not a record, { handler, input }`); continue }
      if (typeof rec.handler !== 'string' || !/^[^/\s]+\/[^/\s]+\/[^/\s]+$/.test(rec.handler)) at(`${path(pkg, r.file)}: handler, <org>/<module>/<function>`)
      if (!isRecord(rec.input)) { at(`${path(pkg, r.file)}: input, an object ({} where it takes none)`); continue }
      if (rec.handler !== SCRIPT) continue
      if (typeof rec.input.file !== 'string') { at(`${path(pkg, r.file)}: input.file, a path from the package's root`); continue }
      const file = join(pkg, rec.input.file)
      if (!existsSync(file)) { at(`${path(pkg, r.file)}: ${rec.input.file}: not there`); continue }
      scripts.push({ test: r.test, file })
    }
    const held = new Set(scripts.map(s => s.file))
    for (const n of files(bag.folder)) {
      if (n === 'README.md' || n.endsWith('.json') || held.has(join(bag.folder, n))) continue
      at(`${where}/${n}: not a bag's, refused (its page, its records, a script record's file, examples/)`)
    }
    for (const d of dirs(bag.folder)) {
      if (d === 'examples') continue
      if (existsSync(join(bag.folder, d, 'run.js'))) at(`${where}/${d}/: a test's folder with a run.js, the old layout, refused (${where}/${d}.json, a record)`)
      else at(`${where}/${d}/: not a bag's, refused (examples/, its one subfolder)`)
    }
    const page = join(bag.folder, 'README.md')
    if (!existsSync(page)) { at(`${where}: no README.md`); continue }
    const listed = namesOf(page, 'Tests')
    for (const r of records) if (!listed.includes(r.test)) at(`${path(pkg, page)}: not listed: ${r.test}`)
    for (const e of listed) if (!records.some(r => r.test === e)) at(`${path(pkg, page)}: listed, no such test: ${e}`)
    for (const s of scripts) {
      const titles = testNames(readFileSync(s.file, 'utf8'))
      const entries = entriesOf(page, `${s.test} tests`)
      const fits = (n, e) => n.pattern ? n.pattern.test(e) : e === n.name
      for (const n of titles) if (!entries.some(e => fits(n, e))) at(`${path(pkg, page)}: ${s.test} tests: not listed: ${n.name}`)
      for (const e of entries) if (!titles.some(n => fits(n, e))) at(`${path(pkg, page)}: ${s.test} tests: listed, no such test: ${e}`)
    }
  }
  return out
}

// Its composite bags, the template's own family aside: each its page and
// its members.json, { "bags" }, at least one name, each a bag, atomic or
// composite, in some family; nothing else in it. Its page lists each
// member under ## Members, `- **<bag>**: ...`, and none else. Each file's
// form first, at the boundary; its names once it reads.
function checkComposites (pkg) {
  const out = []
  const at = detail => out.push({ check: 'structure', detail })
  const known = new Set([...bagsOf(pkg, 'atomic'), ...bagsOf(pkg, 'composite')].map(b => b.name))
  for (const bag of bagsOf(pkg, 'composite', checked(pkg))) {
    const where = path(pkg, bag.folder)
    for (const n of files(bag.folder)) if (n !== 'README.md' && n !== 'members.json') at(`${where}/${n}: not a composite's, refused (its page, members.json)`)
    for (const d of dirs(bag.folder)) at(`${where}/${d}/: not a composite's, refused (its page, members.json)`)
    const file = join(bag.folder, 'members.json')
    let members = null
    if (!existsSync(file)) at(`${where}: no members.json`)
    else {
      let m = null
      try { m = json(file) } catch (err) { at(`${where}/members.json: ${err.message}`) }
      if (m !== null && (!isRecord(m) || !Array.isArray(m.bags) || !m.bags.length || m.bags.some(b => typeof b !== 'string'))) at(`${where}/members.json: { "bags" }, at least one bag's name`)
      else if (m !== null) members = m.bags
    }
    if (members) for (const b of members) if (!known.has(b)) at(`${where}/members.json: ${b}: no such bag`)
    const page = join(bag.folder, 'README.md')
    if (!existsSync(page)) { at(`${where}: no README.md`); continue }
    if (!members) continue
    const listed = namesOf(page, 'Members')
    for (const b of members) if (!listed.includes(b)) at(`${path(pkg, page)}: not listed: ${b}`)
    for (const e of listed) if (!members.includes(e)) at(`${path(pkg, page)}: listed, no such member: ${e}`)
  }
  return out
}

// Its tests for what it provides, in its own folder, test/<family>/: a
// package that provides protocols, a program, hooks, a list or a
// deploy.js has at least one; one with a deploy.js a test named deployed,
// in a bag of its own folder, deployed in an install of its own. A package
// providing nothing of its own needs no folder of its own; the template is
// asked for none.
function checkTests (pkg, what) {
  const out = []
  const at = detail => out.push({ check: 'structure', detail })
  if (what.protocols === null) at('protocol.js: could not be loaded, its protocols unknown')
  if (what.template) return out
  const family = familyOf(pkg)
  const own = bagsOf(pkg, 'atomic', families(pkg).filter(f => f === family)).flatMap(recordsOf)
  if (what.deploy && !own.some(r => r.test === 'deployed')) at(`it provides deploy (deploy.js): no deployed test of its own (test/${family}/atomic/<bag>/deployed.json), deployed in an install of its own`)
  const brings = [...(what.protocols ?? []).map(p => `the ${p} protocol`), what.run && 'a program (run.js)', what.deploy && 'deploy (deploy.js)', what.hooks && 'hooks', what.list && 'an mrepo of its own (its list of packages)'].filter(Boolean)
  if (brings.length && !own.length) at(`it provides ${brings.join(', ')}: no test of its own (test/${family}/)`)
  return out
}

// All of it.
export async function checkStructure (pkg) {
  const what = await provides(pkg)
  return [...checkFiles(pkg), ...checkLayout(pkg), ...checkAtomic(pkg), ...checkComposites(pkg), ...checkTests(pkg, what)]
}
