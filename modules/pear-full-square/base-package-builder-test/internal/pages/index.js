// pages: a package's pages read from its own files and checked against the
// README rules (README.md beside it; the rules, the builder's README.md,
// READMEs). A page: a folder's README.md, its path from the package's top;
// files: lib/run.js's filesOf, what it gives. Its rules on a page's text
// written from mrepo-base-info's internal/info, that module dormant with
// its own copy.
import { posix } from 'bare-path'

const { dirname, join } = posix
const PAGE = 'README.md'
const MENU = 'Links'
const INCLUDED = 'Included packages'
const SEE_ALSO = 'See also'
const HOWTO = 'howto'
const LIST = 'mrepo/packages/.layer.json'
const INSTALLED = 'modules/node_modules'

// The pages a path is covered by, there or not: its own, then each one
// above it, up to the package's.
function pagesOver (path) {
  const out = [join(path, PAGE)]
  for (let at = path; at !== '.';) { at = dirname(at); out.push(join(at, PAGE)) }
  return out
}

// Every page of the package, sorted.
export function pagesOf (files) {
  const below = dir => [
    ...files.files(dir).includes(PAGE) ? [join(dir, PAGE)] : [],
    ...files.dirs(dir).map(n => join(dir, n)).filter(d => d !== INSTALLED).flatMap(below)
  ]
  return below('').sort()
}

// The first sentence: up to the first full stop followed by a space or the
// end, outside code spans (`package.json`); without one, all of it.
function firstSentence (text) {
  let code = false
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '`') code = !code
    else if (!code && text[i] === '.' && (i + 1 === text.length || text[i + 1] === ' ')) return text.slice(0, i + 1)
  }
  return text
}
// The first paragraph that is prose: no table, no list, no HTML.
const firstProse = text => (text.split(/\n\s*\n/).find(p => p.trim() && !/^\s*(\||<|[-*]\s)/.test(p)) ?? '').replace(/\s+/g, ' ').trim()

// A text's lines, those of a code block emptied, its fences too.
function outsideCode (lines) {
  let code = false
  return lines.map(line => {
    const fence = /^\s*```/.test(line)
    if (fence) code = !code
    return code || fence ? '' : line
  })
}

// A text without its inline code.
const withoutCode = text => text.replace(/(?<!`)(`+)(?!`)[^\n]*?(?<!`)\1(?!`)/g, '')

// The one form of a link in the menu and in See also, a line of its own:
// `- [<name>](<path>)`, its one-liner after a colon.
const LINK = /^- \[([^\]]+)\]\(([^)\s]+)\)(?::(?:\s+(.*))?)?\s*$/
const linkOf = line => { const m = line.match(LINK); return m ? { name: m[1], to: m[2], oneLiner: m[3]?.trim() || null } : null }
// Whether a line holds a link in any other form: beyond that one, or in it.
const hasOtherLink = line => /\]\(|<a\s|<[a-z][a-z0-9+.-]*:/i.test(withoutCode(line.match(LINK) ? line.match(LINK)[3] ?? '' : line))

// A page read; summary its text before its first section, sections each {
// title, text }, in order, the menu and See also among them, a section's
// text without its code blocks.
export function readPage (text) {
  const all = text.replace(/\r/g, '').split('\n')
  const prose = outsideCode(all)
  const start = prose.findIndex(l => l.startsWith('# ')) + 1
  const heads = prose.flatMap((l, i) => i >= start && l.startsWith('## ') ? [i] : [])
  const end = heads[0] ?? all.length
  const sections = heads.map((h, i) => ({ title: prose[h].slice(3).trim(), text: prose.slice(h + 1, heads[i + 1]).join('\n').trim() }))
  const linksOf = title => (sections.find(s => s.title === title)?.text ?? '').split('\n').flatMap(l => linkOf(l) ?? [])
  const knownIssues = prose.flatMap(l => l.match(/^- \*\*Known issue\*\*:\s*(.*?)\s*$/)?.[1] ?? [])
  return {
    oneLiner: firstSentence(firstProse(prose.slice(start, end).join('\n'))),
    summary: all.slice(start, end).join('\n').trim(),
    sections,
    links: linksOf(MENU),
    seeAlso: linksOf(SEE_ALSO),
    knownIssues,
    dormant: knownIssues.includes('dormant.')
  }
}

// Whether a path, a page's or a folder's, is covered by the dormant mark.
export const dormantAt = (files, path) => pagesOver(path).some(p => files.has(p) && readPage(files.read(p)).dormant)

// The path of the page a link on a page leads to, there or not.
export function targetOf (page, to) {
  const path = join(dirname(page), to)
  return path.endsWith('.md') ? path : join(path, PAGE)
}
// The nearest page above a page; undefined: none.
const aboveOf = (pkg, page) => pagesOver(dirname(page)).slice(1).find(p => pkg.pages.has(p))
// Whether a page is below another.
const isBelow = (page, top) => page !== top && (top === PAGE || page.startsWith(`${dirname(top)}/`))

// The pages the menus lead to from the package's page, it among them.
function reachedFrom (pages) {
  const out = new Set()
  const visit = page => {
    if (out.has(page) || !pages.has(page)) return
    out.add(page)
    for (const l of pages.get(page).links) visit(targetOf(page, l.to))
  }
  visit(PAGE)
  return out
}

// The rules, by the check a problem names: each (page, read, pkg) -> its
// details, read the page read and its text, pkg { files, pages, reached }.
const RULES = {
  oneliner: (page, { oneLiner }) => !oneLiner
    ? ['none']
    : [
        ...oneLiner.length > 120 ? [`${oneLiner.length} characters`] : [],
        ...oneLiner.match(/[()]/) ? ['parentheses'] : [],
        ...oneLiner.endsWith('.') ? [] : [`not one sentence: "${oneLiner.slice(0, 60)}"`]
      ],
  summary: (page, { summary }) => {
    const words = summary.split('\n').filter(l => !l.trim().startsWith('|')).join(' ').split(/\s+/).filter(Boolean).length
    return words > 100 ? [`${words} words`] : []
  },
  // a hyphen within a word the word's own, not a mark
  sections: (page, { sections }) => sections.map(s => s.title).filter(t => !isFileName(t) && (t.split(/\s+/).length > 3 || /[^\p{L}\p{N}\s'\u2019]/u.test(t.replace(/(?<=\w)-(?=\w)/g, '')))),
  transient: (page, { text }) => {
    const found = text.match(/(?<![\w/-])(docs\/(design|guides|rules|readme)|steps\/\d)[\w./-]*|[\w.-]*dev-env-\d[\w.-]*|\bdev(?:elopment)?[ -]repo(?:sitor(?:y|ies))?\b/gi)
    return found ? [[...new Set(found)].join(', ')] : []
  },
  links: (page, { summary, sections, links }, pkg) => {
    const at = sections.findIndex(s => s.title === MENU)
    if (at === -1) return linksBelow(summary, sections).length ? [`links, not a menu (## ${MENU})`] : []
    const targets = links.map(l => targetOf(page, l.to))
    return [
      ...at > 0 ? [`## ${MENU} is not its first section`] : [],
      ...formProblems(MENU, sections),
      ...links.flatMap(({ to }, i) => {
        const target = targets[i]
        if (!pkg.pages.has(target)) return [`${to}: nothing there`]
        if (!isBelow(target, page)) return [`${to}: not a page below`]
        if (aboveOf(pkg, target) !== page) return [`${to}: passes over ${aboveOf(pkg, target)}`]
        return targets.indexOf(target) < i ? [`${to}: linked twice`] : []
      })
    ]
  },
  reached: (page, read, pkg) => [
    ...pkg.reached.has(page) ? [] : ['no menu leads to it'],
    ...page === `modules/${PAGE}` ? carriedModules(pkg.files).filter(m => !pkg.pages.has(`modules/${m}/${PAGE}`)).map(m => `${m}: no ${PAGE}`) : []
  ],
  included: (page, { sections }, pkg) => page === PAGE ? checkIncluded(sections, pkg.files) : [],
  'see-also': (page, { sections, seeAlso }, pkg) => {
    const at = sections.findIndex(s => s.title === SEE_ALSO)
    if (at === -1) return []
    if (page.startsWith('modules/')) return [`## ${SEE_ALSO} on a page under modules/`]
    return [
      ...at < sections.length - 1 ? [`## ${SEE_ALSO} is not its last section`] : [],
      ...formProblems(SEE_ALSO, sections),
      ...seeAlso.flatMap(({ to }) => {
        const target = targetOf(page, to)
        if (!pkg.pages.has(target)) return [`${to}: nothing there`]
        return isHowto(pkg, target) ? [] : [`${to}: not a how-to`]
      })
    ]
  },
  // a report's file, <name>.json or <name>.md; a page there is not one
  report: (page, { text }) => [...withoutCode(outsideCode(text.split('\n')).join('\n')).matchAll(/\]\(([^)\s]+)/g)]
    .map(m => m[1]).filter(to => /(^|\/)test-reports\/(?!(.*\/)?README\.md)[^#]*\.(json|md)(#|$)/.test(join(dirname(page), to)))
}

// A title that is a file's name, or one word: letters, digits, `_`, `.` and
// `-`, a letter or a digit last.
const isFileName = title => /^(`?)[\w.-]*\w\1$/.test(title)

// What a section of links breaks by its form: a second of its name, a link
// in any other form, no link at all.
function formProblems (title, sections) {
  const lines = sections.filter(s => s.title === title).map(s => s.text.split('\n'))
  const others = lines.flat().filter(hasOtherLink)
  return [
    ...lines.length > 1 ? [`a second ## ${title}`] : [],
    ...others.map(l => `a link in another form: ${l.trim()}`),
    ...others.length || lines.flat().some(linkOf) ? [] : [`## ${title} without a link`]
  ]
}

// A page's links to what is below it, its summary's and its sections', but
// the two lists with rules of their own.
function linksBelow (summary, sections) {
  const texts = [outsideCode(summary.split('\n')).join('\n'), ...sections.filter(s => s.title !== INCLUDED && s.title !== SEE_ALSO).map(s => s.text)]
  return [...withoutCode(texts.join('\n')).matchAll(/\]\(([^)\s#]+)(?:\s[^)]*)?\)/g)]
    .map(m => m[1]).filter(to => !/^[a-z]+:/.test(to) && !to.startsWith('../') && /(\/|\.md)$/.test(to))
}

// The modules the package carries, each <org>/<module>.
const carriedModules = files => files.dirs('modules').filter(o => o !== 'node_modules').flatMap(org => files.dirs(`modules/${org}`).map(m => `${org}/${m}`))

// A how-to: below howto/, no page below it.
const isHowto = (pkg, page) => page !== `${HOWTO}/${PAGE}` && page.startsWith(`${HOWTO}/`) && ![...pkg.pages.keys()].some(p => isBelow(p, page))

// The packages of the package's list but itself, in its order; none
// without a list; thrown: a list that cannot be read.
function listedPackages (files) {
  if (!files.has(LIST)) return []
  const { packages = [] } = JSON.parse(files.read(LIST))
  if (!Array.isArray(packages)) throw new Error('packages, not a list')
  const { name } = JSON.parse(files.read('package.json'))
  const own = packages.find(p => p.split('/').pop() === name)
  return packages.filter(p => p !== own).map(p => p.split('/').pop())
}
function checkIncluded (sections, files) {
  const section = sections.find(s => s.title === INCLUDED)
  let listed
  // catch: a list that cannot be read, said as the problem
  try { listed = listedPackages(files) } catch (err) { return [`${LIST}: ${err.message}`] }
  if (!section) return listed.length ? [`no ## ${INCLUDED}: its list has ${listed.length}`] : []
  const named = [...section.text.matchAll(/^\s*[-*]\s+\[[^\]]+\]\(([^)\s]+)\)/gm)].map(m => m[1].replace(/^\.\.\//, '').replace(/\/$/, ''))
  return named.join() === listed.join() ? [] : [`not its list, in deploy order: ${named.join(', ')}`]
}

// Every page checked, a dormant one not judged.
export function checkPages (files) {
  const pages = new Map(pagesOf(files).map(p => { const text = files.read(p); return [p, { text, ...readPage(text) }] }))
  const pkg = { files, pages, reached: reachedFrom(pages) }
  return [...pages].map(([page, read]) => {
    const dormant = pagesOver(page).some(p => pages.get(p)?.dormant)
    const problems = dormant ? [] : Object.entries(RULES).flatMap(([check, rule]) => rule(page, read, pkg).map(detail => ({ check, detail })))
    return { page, dormant, problems }
  })
}
