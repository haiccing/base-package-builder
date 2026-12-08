// The one-package tools, as a program: run with Bare from its bundle
// (bare base-package-builder.bundle /run <tool> ...) or from the package's
// folder (bare run.js <tool> ...), the tool's name first:
//   pre-release     <package folder>... [--out=<folder>] [--force] [--root=<folder>] [--hosts=<platform>,...]
//   assemble        <package folder> [--root=<folder>]
//   bundle          <package folder> [--out=<folder>] [--org=haiccing] [--root=<folder>] [--hosts=<platform>,...]
//   generic-tests   <org>/<package>... [--root=<folder>] [--packages=<folder>]
// Each handed to base-package-builder's function of that name with the
// arguments after it (preRelease, assemble, bundle, genericTests); its
// exit code the function's answer. A missing or unknown tool name refused
// on stderr, exit 2.
// Our modules from the package's own modules/ (no node_modules above them here).
import process from './modules/node_modules/bare-process/index.js'
import { preRelease, assemble, bundle, genericTests } from './modules/pear-full-square/base-package-builder/index.js'

const TOOLS = { 'pre-release': preRelease, assemble, bundle, 'generic-tests': genericTests }

// The arguments: after the script. Started through the dispatcher (bare
// <bundle> /run ..., bare main.js /run ...), the entry's own name comes
// first and is not one of them; only that one is taken off.
const script = process.argv[1] ?? ''
const args = process.argv.slice(/\.(js|bundle)$/.test(script) ? 2 : 1)
if (!/(^|\/)run\.js$/.test(script) && args[0] === '/run') args.shift()
const [name, ...rest] = args
const tool = Object.hasOwn(TOOLS, name ?? '') ? TOOLS[name] : null
// console: the program's output: the tool's lines on stdout; its refusals, and an unknown tool, on stderr
const print = line => console.log(line)
// console: as above, standard error
const printError = line => console.error(line)
if (!tool) {
  printError(`${name ? `no such tool: ${name}` : 'no tool named'} (${Object.keys(TOOLS).join(', ')})`)
  process.exitCode = 2
} else process.exitCode = await tool({ args: rest, print, printError })
