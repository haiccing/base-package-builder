# dispatcher/

The dispatcher's code: a package's `main.js`, the same in every package.

## Parts

- **main.js**: the fixed dispatcher, copied to a package's root by `package/assemble`.

## Unknown names

- **Answered, not refused**: a request for an action that does not exist, or without a name, is answered so, not ok, and told how to list the actions: nothing was wrong with asking.
- **Never silent**: a mistyped name is seen as one, by a person and by a script, in every package alike.
- **A package's own program**: a package with a `run.js` has it take what belongs to none of its protocols, on the command line.
- **Imported**: the answer is returned; only an unknown `/` form, and `/` itself, is thrown, as before, until those forms are gone.

## Deploy

- **Asked for**: `bare <bundle> /deploy <folder>`; the minimal boot runs that in the folder deployed to.
- **Called**: a package's `deploy.js`, its `deploy({ dir, from, bare, print, printError })`.
- **dir**: the folder, absolute.
- **from**: the bundle it runs from, or the package's folder, a path.
- **bare**: the Bare running.
- **print**, **printError**: a line of stdout, of stderr.
- **Without a `deploy.js`**: refused, `/deploy` and `bundle/deploy` alike, exit 1 and exit 2, the action being there.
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
