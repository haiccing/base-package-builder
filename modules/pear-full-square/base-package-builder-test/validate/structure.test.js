// A package checked against the structure it is to have (internal/structure):
// its files, its bags, their pages, and that it tests what it provides. Run
// inside the package (package-structure's structure): this file at
// modules/pear-full-square/base-package-builder-test/validate/, the package
// four folders up.
import test from 'brittle'
import { join, dirname } from 'bare-path'
import { fileURLToPath } from 'bare-url'
import { checkStructure } from '../internal/structure/index.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..')

test('its structure: its files, its bags, its pages, a test of its own for what it provides', async (t) => {
  const problems = await checkStructure(root)
  for (const p of problems) t.comment(`${p.check}: ${p.detail}`)
  t.is(problems.length, 0, 'no problems')
})
