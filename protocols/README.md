# protocols

This package's protocols, a folder per context, an action's folder its page and its record, `action.json`.

## Links

- [package](package/): The context of a package: built from its copy, brought up to its base and modules, compared with its release.
- [test](test/): The context of a package's tests: bags of tests run by request, a report their answer.
- [bundle](bundle/): The context of a bundle: compared, validated, tested, and what passes from it to its base and its modules.

## Files

- **By hand**: every `action.json`, what the mapping is generated from, and every page but its `## Links` and `## See also`.
- **Generated**: each page's `## Links`, by `package/assemble`.

## See also

- [handler-mapping](../howto/package-builder/handler-mapping/): A package declaring its actions: a record each, the mapping generated from them, requested as `<protocol>/<action>`.
