# howto/

How each pattern of the base family is implemented: a how-to a pattern, its steps as typed commands.

A pattern done for the first time gets a how-to, from its proof of
concept, before the implementation, naming it (`Pattern: <name>`).

## Links

- [package](package/): A new package, built on a base, with the folders it owns.
- [protocol-package](protocol-package/): A package bringing protocols: their configs in protocol.js, their actions in a module of its own.
- [handler-mapping](handler-mapping/): A package declaring its actions: an entry each in `handlers/mapping/mapping.json`, requested as `<protocol>/<action>`.
- [component](component/): A component: several packages deployed together as one mrepo, its main empty.
- [documentation-package](documentation-package/): A documentation package: pages only, the generic documentation of its family.
- [app](app/): An app: a program run with Bare from its bundle, its entry run.js.
- [unpack](unpack/): A package unpacking itself into a deployment: its deploy.js behind /deploy, the unpacking module, its runtime last.
- [attachment](attachment/): An action attaching data to its answer.
- [mrepo-definition](mrepo-definition/): A package that defines an mrepo: its list, the packages that mrepo is made of.
- [layer](layer/): A layer of its own: a package bringing a branch of the mrepo beyond the common ones.
- [hooks](hooks/): Hooks: the commands an mrepo runs on a status transition, a file a transition.
- [service](service/): A service-managed mrepo: its state booted, initialised, started, moved by the service protocol.
- [continuation-script](continuation-script/): A package's scripts: lines of simple commands in scripts/, run where the haicc command points, by name.
- [commission](commission/): A package's commission and decommission: what its mrepo does once deployed, and before its teardown.
- [documents](documents/): An mrepo that documents every package the install's sources offer, beyond the packages it is made of.
- [program](program/): A program beside an mrepo: a placed package's `/run` entry started as its own process by a hook, ended with the runtime.
- [platform](platform/): An application platform: an mrepo that deploys its components and lays its own packages on top of them.
- [schemas](schemas/): The first build's schemas: AVRO, a file each in schemas/, retiring as packages are brought to types/.
- [types](types/): A package's core types: AVRO, a file each in types/, named by its URI, checked in a test of the package's own.
- [variants](variants/): A package's setup laying variants into an mrepo's avro layer: what is at a position, by its type's URI.
- [xpath-read](xpath-read/): An action reading a topic through `exec.xpath`: its data by URI, logically, never by its physical path.
- [howto](howto/): A how-to made runnable: its page and, beside it, its script, each line as typed after haicc with what it answers.

## Written where

Not in an install: where the packages are built, a place of the moment
the packages do not name; ask whoever runs the install. How work is
done there: `hdlc`. The how-tos run its tools (`base-package-builder`'s
`package-test.js`, `tools/release.js`, run with
`tools/bare`); its
build writes a sources folder, what an install links (`haicc sources
link <folder>`).
