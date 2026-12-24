// known-issues: the known issues within a package, collected for a run's
// report (README.md beside it): package.json's pending, then each page's
// lines, a page read by internal/pages/, a dormant part's mark one as any
// other; the pages under modules/ left out. files: lib/run.js's filesOf,
// what it gives. A pending that is not a list of texts refused, thrown.
import { pagesOf, readPage } from '../pages/index.js'

const PACKAGE = 'package.json'

// -> [{ page, issue }], package.json's first, then by page in path order.
export function knownIssuesOf (files) {
  const { pending = [] } = JSON.parse(files.read(PACKAGE))
  if (!Array.isArray(pending) || pending.some(p => typeof p !== 'string')) throw new Error(`Refused: ${PACKAGE}, its pending not a list of texts.`)
  const pages = pagesOf(files).filter(p => !p.startsWith('modules/'))
  return [
    ...pending.map(issue => ({ page: PACKAGE, issue })),
    ...pages.flatMap(page => readPage(files.read(page)).knownIssues.map(issue => ({ page, issue })))
  ]
}
