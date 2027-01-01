# external/

The test protocol's handlers and the handlers a test's record names.

## Links

- [run](run/)
- [run-bag](run-bag/)
- [run-changed](run-changed/)
- [script](script/)
- [by-agent](by-agent/)
- [units](units/)

## Handlers

- **A handler**: `fn(exec, form)`, named for its action or its kind of test.
- **Logging**: through `exec.log` and `exec.step`.
- **Its answer**: in natural language, the outcome first, a fact a line; a failed run answered not ok, its report attached; anything else that fails thrown.
