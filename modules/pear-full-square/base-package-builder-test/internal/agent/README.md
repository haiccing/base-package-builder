# agent

Finds the agent on the machine and puts a request to it, one call, its answer returned.

## Functions

- **agentOf()**: the path of the first `claude` on the `PATH`; null, none.
- **ask(agent, request)**: the request given to `claude -p` on its standard input, whatever its length: `{ ok, answer, why }`, `ok` false when it did not run or failed, `why` its last words.
- **Asked in an empty folder**: made for the call and removed after it, so the agent finds nothing of the package there, neither an example's name nor a project's instructions, and answers from the request.

## Users

- **by-agent**: this module's handler, a page's verdict.
- **package/see-also**: `base-package-builder`'s handler, a package's links.

## Known issues

- **Known issue**: no model is named to `claude -p`, so a change of its default can change the answers.
