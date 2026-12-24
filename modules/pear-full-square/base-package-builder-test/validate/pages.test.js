// A package's pages checked against the README rules (internal/pages), a
// test a page, the dormant left out. Run inside the package
// (documentation-pages' pages), its files read where the run reads them.
import test from 'brittle'
import { filesOf } from '../lib/run.js'
import { checkPages } from '../internal/pages/index.js'

for (const { page, problems } of checkPages(await filesOf()).filter(p => !p.dormant)) {
  test(`${page}: none against the rules`, (t) => {
    for (const p of problems) t.comment(`${p.check}: ${p.detail}`)
    t.is(problems.length, 0, 'no problems')
  })
}
