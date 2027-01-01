// The one-package tools, as a program: run with Bare from its bundle
// (bare base-package-builder.bundle bundle/run <tool> ..., meanwhile
// /run) or from the package's folder (bare run.js <tool> ...), the
// tool's name first:
//   pre-release     <package folder>... [--out=<folder>] [--force] [--root=<folder>] [--hosts=<platform>,...] [--changed=<release folder>]
//   assemble        <package folder> [--root=<folder>]
//   bundle          <package folder> [--out=<folder>] [--org=<org>] [--root=<folder>] [--hosts=<platform>,...]
// Each handed to base-package-builder's function of that name with the
// arguments after it (preRelease, assemble, bundle: its scripts'); its
// exit code the function's answer. A missing or unknown tool name refused
// on stderr, exit 2.
// The modules from the package's own modules/ (no node_modules above them here).
import process from './modules/node_modules/bare-process/index.js'
import { assemble } from './modules/pear-full-square/base-package-builder/package-assemble.js'
import { bundle } from './modules/pear-full-square/base-package-builder/package-bundle.js'
import { preRelease } from './modules/pear-full-square/base-package-builder/package-test.js'

const TOOLS = { 'pre-release': preRelease, assemble, bundle }

// The arguments: after the script; started through the dispatcher, its
// target already taken off.
const script = process.argv[1] ?? ''
const args = process.argv.slice(/\.(js|bundle)$/.test(script) ? 2 : 1)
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
