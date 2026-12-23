// No file in a package that git ignores: each path git ls-files --others
// --ignored --exclude-standard lists under the package's folder a failure,
// modules/node_modules/ allowed, ignored by design. Run as
// package-builder/package/ignored. Its folder: HAICC_REPORT_FOLDER where
// told (from the bundle, the pre-release), else the package four folders
// up, this file at modules/pear-full-square/pkgm-base-check/validate/;
// skipped outside a git tree, a bundle not told among them (its floating
// instance), and with no package folder.
import test from 'brittle'
import { join, dirname } from 'bare-path'
import { fileURLToPath } from 'bare-url'
import { spawnSync } from 'bare-subprocess'
import os from 'bare-os'

const root = os.hasEnv('HAICC_REPORT_FOLDER') ? os.getEnv('HAICC_REPORT_FOLDER') : join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..')
const git = (...args) => spawnSync('git', ['-C', root, ...args], { stdio: ['ignore', 'pipe', 'pipe'] })
const inTree = git('rev-parse', '--is-inside-work-tree').stdout?.toString().trim() === 'true'
// ignored by design: the modules' dependencies, installed
const ALLOWED = 'modules/node_modules'

test('nothing in the package that git ignores, but modules/node_modules/', { skip: !inTree }, (t) => {
  const r = git('ls-files', '--others', '--ignored', '--exclude-standard')
  t.is(r.status, 0, `git ls-files in ${root}`)
  const ignored = r.stdout.toString().split('\n').filter(p => p && !p.startsWith(`${ALLOWED}/`))
  for (const p of ignored) t.comment(`ignored: ${p}`)
  t.alike(ignored, [], 'no file git ignores')
})
