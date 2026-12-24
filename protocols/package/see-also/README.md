# package/see-also

A package's how-tos linked from the pages whose reader needs them, chosen by an agent.

## Request

- **Form**: `package/see-also <package folder>`.
- **When**: a how-to added, changed or removed; never part of a build.

## Input

- **package folder**: the package's repository copy.

## Output

- **Linked**: each page's `## See also` as the agent now places it, on any page of the package but those under `modules/`, whoever owns the page or the how-to.
- **Added and removed**: a line a link, the page and the how-to; a link kept is not said, counted only.
