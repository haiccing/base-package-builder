// The code rules on modules written here: one that keeps them, one that
// breaks each.
import test from 'brittle'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'bare-fs'
import { join, dirname } from 'bare-path'
import { tmpdir } from 'bare-os'
import { checkModule, checkPackage, checkText } from '../../index.js'

// The samples' imports and references built, so this file itself keeps the rules.
const q = "'"
const from = spec => `from ${q}${spec}${q}`
const ref = 'docs' + '/design/x.md'

function write (dir, files) { for (const [p, t] of Object.entries(files)) { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), t) } }

test('a module that keeps the rules: none', (t) => {
  const d = mkdtempSync(join(tmpdir(), 'check-'))
  try {
    write(d, { 'test/t.test.js': `import f ${from('other/test/fixture.js')}\n`, 'index.js': `export { a } ${from('./external/a/index.js')}\nimport x ${from('other')}\n`, 'external/a/index.js': `import { b } ${from('../../internal/b.js')}\nexport const a = 1\n`, 'external/a/README.md': '# a\n', 'internal/b.js': 'export const b = 2\n' })
    t.alike(checkModule(d, { modules: ['other'] }), [])
  } finally { rmSync(d, { recursive: true, force: true }) }
})

test('a module that breaks each: structure, imports, references', (t) => {
  const d = mkdtempSync(join(tmpdir(), 'check-'))
  try {
    write(d, { 'index.js': `import x ${from('../sibling/index.js')}\nimport y ${from('other/lib/deep.js')}\n// see ${ref}\n`, 'internal/m/index.js': 'export const m = 1\n' })
    t.alike(checkModule(d, { modules: ['other'] }).map(p => `${p.file} ${p.check}`).sort(), ['index.js imports', 'index.js imports', 'index.js transient', 'internal/m structure'].sort())
    t.alike(checkPackage(d).map(p => p.check), ['transient'], 'a package\'s own code: references')
  } finally { rmSync(d, { recursive: true, force: true }) }
  const e = mkdtempSync(join(tmpdir(), 'check-'))
  try {
    const dev = ['dev', 'env', '3', 'y'].join('-') // (written so, or this file's own check would find it)
    write(e, { 'index.js': `// written from github.com/x/${dev}\nexport const a = 1\n` })
    t.alike(checkPackage(e).map(p => [p.check, p.detail]), [['transient', dev]], 'a link to where it was made: transient')
  } finally { rmSync(e, { recursive: true, force: true }) }
  // a mention of where it was made, in words, in any of a package's own files
  const f = mkdtempSync(join(tmpdir(), 'check-'))
  try {
    const words = ['development', 'repository'].join(' ') // (written so, or this file's own check would find it)
    const short = ['dev', 'repo'].join(' ')
    write(f, { 'README.md': `# p\n\nBuilt in the ${words}.\n`, 'test/run.sh': `# the ${short}'s sources\n`, 'pins': '# nothing of it\n', 'modules/m/README.md': `# m\n\nIn the ${words}.\n`, 'test-reports/full.md': `${words}\n` })
    t.alike(checkPackage(f).map(p => [p.file, p.check, p.detail]), [['README.md', 'transient', words], ['test/run.sh', 'transient', short]], 'the words, in a README or a script: transient; its modules and its reports not its own')
  } finally { rmSync(f, { recursive: true, force: true }) }
})

test('safe on Bare: a variable of the environment deleted, refused however it is written; bare-os\'s own passes, and a remark', (t) => {
  const d = mkdtempSync(join(tmpdir(), 'check-'))
  const bare = text => { write(d, { 'index.js': text }); return checkModule(d).map(p => [p.check, p.detail.split(':')[0]]) }
  const refused = [['bare', 'line 1']]
  try {
    t.alike(bare('delete process.env.HOME\n'), refused, 'by name') // bare: a sample
    t.alike(bare('delete process.env[name]\n'), refused, 'in brackets') // bare: a sample
    t.alike(bare('delete process?.env?.HOME\n'), refused, 'chained') // bare: a sample
    t.alike(bare('delete process.env?.[name]\n'), refused, 'chained, in brackets') // bare: a sample
    t.alike(bare('delete process["env"].HOME\n'), refused, 'env in brackets') // bare: a sample
    t.alike(bare('delete  process . env [ name ]\n'), refused, 'spaced') // bare: a sample
    t.alike(bare('delete (globalThis.process.env.HOME)\n'), refused, 'parenthesised, from globalThis') // bare: a sample
    t.alike(bare('delete process\n  .env\n  .HOME\n'), refused, 'broken over lines: the line it starts on')
    t.alike(bare('const a = 1\nif (a) delete process.env.HOME; else delete process.env[a]\n'), [['bare', 'line 2'], ['bare', 'line 2']], 'each of a line\'s') // bare: a sample
    t.alike(bare('const s = "delete process.env.HOME"\n'), refused, 'in a string: read as text, its line says why') // bare: a sample
    t.alike(bare('os.unsetEnv("HOME")\nprocess.env.HOME = was\ndelete kept.env.HOME\ndelete process.environment.HOME\nopen.delete(process.env.HOME)\n'), [], 'bare-os\'s own, a variable set, another object\'s, a value read: none')
    t.alike(bare('// Put back as it was.\ndelete process.env.HOME\n'), [['bare', 'line 2']], 'after a comment ending in a full stop') // bare: a sample
    t.alike(bare('a() // done.\n\n  delete process.env[name]\n'), [['bare', 'line 3']], 'after code and its comment, a line between') // bare: a sample
    t.alike(bare('/*\n * Put back.\n */\ndelete process.env.HOME\n/* Again. */ delete process.env.HOME\n'), [['bare', 'line 4'], ['bare', 'line 5']], 'after a block comment') // bare: a sample
    t.alike(bare('open\n  .delete(process.env.HOME)\nopen. delete(process.env.HOME)\nopen.\n  delete(process.env.HOME)\nopen?.delete(process.env.HOME)\n'), [], 'a method named delete, its dot before it, spaced or ending the line before: none') // bare: a sample
    t.alike(bare('delete process.env.HOME // bare: run on Node only\n'), [], 'a remark on the line')
    t.alike(bare('// bare: run on Node only,\n// by the installer\ndelete process.env.HOME\n'), [], 'a remark in the comment lines right above') // bare: a sample
    t.alike(bare('// bare: run on Node only\nconst a = 1\ndelete process.env.HOME\n'), [['bare', 'line 3']], 'a remark further up: not of this line') // bare: a sample
    t.alike(bare('delete process.env.HOME // catch: not there\n'), refused, 'another kind\'s remark: none of this') // bare: a sample
  } finally { rmSync(d, { recursive: true, force: true }) }
})

test('safe on Bare: read in every .js file, of a module and of a package\'s own, tests among them', (t) => {
  const d = mkdtempSync(join(tmpdir(), 'check-'))
  try {
    const bad = 'delete process.env.HOME\n' // bare: a sample
    write(d, { 'index.js': bad, 'lib/x.js': bad, 'test/a/a.test.js': bad, 'test/fixture.js': bad, 'validate/v.test.js': bad, 'README.md': bad, 'modules/m/index.js': bad, 'test-reports/x.js': bad })
    const own = ['index.js bare', 'lib/x.js bare', 'test/a/a.test.js bare', 'test/fixture.js bare', 'validate/v.test.js bare']
    t.alike(checkPackage(d).map(p => `${p.file} ${p.check}`).sort(), own, 'a package\'s own: its page, its modules and its reports aside')
    for (const n of ['modules', 'test-reports']) rmSync(join(d, n), { recursive: true, force: true })
    t.alike(checkModule(d).map(p => `${p.file} ${p.check}`).sort(), own, 'a module')
  } finally { rmSync(d, { recursive: true, force: true }) }
})

// The samples written so that this file keeps the rules it tests: a print,
// a catch and a remark are put together from their parts.
const print = 'console' + '.log'
const katch = 'cat' + 'ch'
const say = kind => '/' + '/ ' + kind + ': '
const checks = text => checkText(text).map(p => p.check)

test('logging and handling: code that keeps the rules', (t) => {
  t.alike(checkText([
    'export async function act (exec, { uri }) {',
    "  exec.log('verbose', 'looked', { uri })",
    "  const found = await exec.step('select', r => ({ n: r.length }), () => exec.select(uri))",
    '  try { return JSON.parse(found) } ' + katch + " (err) { throw new Error('not a document', { cause: err }) }",
    '}',
    say('log') + 'in act, above',
    'export const again = exec => act(exec, {})',
    say('log') + 'none (one read)',
    'const one = async (exec, p) => {',
    '  return exec.find(p)',
    '}',
    say('catch') + 'not there: not a folder',
    'const isFolder = f => { try { return stat(f) } ' + katch + ' { return false } }',
    say(katch) + 'gone meanwhile: seen where it went',
    'const read = p => layer.read(p).' + katch + '(() => null)',
    say('console') + "the command line's own output",
    'const out = line => ' + print + '(line)',
    'export function plain (uri) { return uri.split("/") }'
  ].join('\n')), [], 'entries where the context is handed in; a decision said where it is made')
})

test('logging and handling: each rule broken', (t) => {
  t.alike(checks('const out = line => ' + print + '(line)\n'), ['console'], 'a print')
  t.alike(checks('try { a() } ' + katch + ' { b() }\n'), ['catch'], 'an error caught and not looked at')
  t.alike(checks('try { a() } ' + katch + ' (err) { b() }\n'), ['catch'], 'bound, and not used')
  t.alike(checks('const r = p.' + katch + '(() => null)\n'), ['catch'], 'a rejection taken without looking')
  t.alike(checks('const r = p.then(x => x, () => null)\n'), ['catch'], 'the same, as then\'s second')
  t.alike(checks('try { a() } ' + katch + " (err) { throw new Error('worse') }\n"), ['catch', 'cause'], 'an error thrown in place of the one caught')
  t.alike(checks('try { a() } ' + katch + " (err) { log(err); throw new Error('worse') }\n"), ['cause'], 'used, and still not passed on')
  t.alike(checks('try { a() } ' + katch + ' (err) { log(err); throw err }\n'), [], 'thrown again as it is: nothing lost')
  t.alike(checks('export async function act (exec, { uri }) {\n  return exec.read(uri)\n}\n'), ['logging'], 'handed the context, logs nothing')
  t.alike(checks('export const act = async (exec, form) => {\n  return exec.read(form.uri)\n}\n'), ['logging'], 'an arrow')
  t.alike(checks('export const act = exec => exec.read(1)\n'), ['logging'], 'an expression')
  t.alike(checks("export async function act (exec) {\n  exec.log('loud', 'x')\n}\n"), ['logging'], 'a level there is not')
  t.alike(checks("export async function act (exec) {\n  exec.log('info', 'request.metrics', {})\n}\n"), ['request'], 'an entry of the boundary\'s kind')
  t.alike(checks("export async function act (exec) {\n  const t = Date.now()\n  exec.log('verbose', 'x', { ms: Date.now() - t })\n}\n"), ['request', 'request'], 'time taken by the action itself')
  t.alike(checks("export async function act (exec) {\n  exec.log('verbose', 'x')\n  try { await go() } " + katch + ' (err) { return { ok: false, error: err.message } }\n}\n'), ['request'], 'a failure returned as a value')
  t.alike(checks('const t = Date.now()\n'), [], 'time, where no context is handed in: not an action\'s')
  t.ok(checkText('const out = line => ' + print + '(line)\n')[0].detail.startsWith('line 1: '), 'each with its line')
})

test('logging and handling: a module\'s own code, not its tests', (t) => {
  const d = mkdtempSync(join(tmpdir(), 'check-'))
  try {
    const bad = 'try { a() } ' + katch + ' { b() }\n'
    write(d, { 'index.js': bad, 'lib/x.js': bad, 'test/t.test.js': bad, 'validate/v.test.js': bad, 'test/fixture.js': bad })
    t.alike(checkModule(d).map(p => `${p.file} ${p.check}`).sort(), ['index.js catch', 'lib/x.js catch'])
    t.alike(checkPackage(d), [], 'nor a package\'s own entry points')
  } finally { rmSync(d, { recursive: true, force: true }) }
})
