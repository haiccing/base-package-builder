# dispatcher/

The dispatcher's code: a package's `main.js`, the same in every package.

## Parts

- **main.js**: the fixed dispatcher, copied to a package's root by `package/assemble`.

## Deploy

- **Asked for**: `bare <bundle> /deploy <folder>`; the minimal boot runs that in the folder deployed to.
- **Called**: a package's `deploy.js`, its `deploy({ dir, from, bare, print, printError })`.
- **dir**: the folder, absolute.
- **from**: the bundle it runs from, or the package's folder, a path.
- **bare**: the Bare running.
- **print**, **printError**: a line of stdout, of stderr.
- **What it says**: what it did, a line a step; on failure why, last on stderr, the boot's why.
- **What it answers**: 0 deployed, anything else is 1; a throw its message last on stderr and 1.
- **What it leaves running**: detached.
- **How it unpacks**: the package's own copy of `base-package-unpack` does it, every step a record in the runtime plane's done, the runtime started last.
- **As an action**: `bundle/deploy <folder>` calls the same `deploy`, every line on stderr or to the caller's own `print`, and answers as every action does, deployed or not; a throw its message.

## Usage

- **A base folder**: the builder's, every package carrying its own copy by its base update.
- **Its tests**: the builder's, `dispatcher-units`.

## See also

- [unpack](../howto/package-builder/unpack/): A package unpacking itself into a deployment: its deploy.js behind /deploy, the unpacking module, its runtime last.
