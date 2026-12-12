> **DEPRECATED / 已弃用（2026-12-06）**：本包保留仅为兼容；新用户请改用 [`dsh-policy-ledger`](https://github.com/PerryLink/dsh-policy-ledger)。本包已从插件列表默认隐藏。

# dsh-install-audit

Last verified on DeepSeek Harness `dsh-v0.3.0-alpha.1` (2026-12-12).

[![DSH compatibility](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/PerryLink/dsh-plugin-ci/main/compatibility/badge.json)](https://github.com/PerryLink/dsh-plugin-ci/blob/main/compatibility/README.md)

> **Status:** npm publication is pending. Install from GitHub:
> `dsh plugin add github:PerryLink/dsh-install-audit`.

![dsh-install-audit report preview](docs/preview.svg)

Audit a DeepSeek Harness plugin **before** you install it.

The official plugin page says only "install packages you trust". This tool
turns that sentence into a fact report: which install scripts run, whether the
package starts processes or evaluates code, what it writes, which hosts it
calls, and whether `cordis.patch.yml` inserts new rows or overrides host rows.

It is a fact report, not a malware verdict. A rule hit means "look here", not
"this package is malicious".

## CLI

```sh
# local directory
npx dsh-install-audit audit ./my-plugin

# tarball
npx dsh-install-audit audit ./my-plugin-1.0.0.tgz

# npm spec (packs to a temp dir; nothing is installed)
npx dsh-install-audit audit dsh-bili-scroll --allow-network

# machine-readable
npx dsh-install-audit audit ./my-plugin --json

# standalone HTML report
npx dsh-install-audit audit ./my-plugin --html --out audit.html
```

Exit codes: `0` pass/review, `1` block, `2` usage/error.

## Runtime tool

When installed as a DSH bundle, the plugin registers `install_audit`:

```json
{ "path": "/abs/path/to/plugin" }
```

The runtime tool does not use the network. Use the CLI for npm specs.

## What it checks

| Check | Severity |
|---|---|
| `preinstall` / `install` / `postinstall` scripts | critical |
| `child_process`, `exec`, `spawn`, `eval`, `new Function` | high |
| `cordis.patch.yml` `override` / `remove` rows | high |
| `process.env`, filesystem writes, external URLs | medium |
| missing README / LICENSE | low |

The score starts at 100 and subtracts 40/20/8/2 for critical/high/medium/low.
`block` below 40 or on any critical; `review` below 75 or on any high.

`docs/`, `.github/`, `test/`, `tests/`, `bench/`, `examples/` and `fixtures/`
are skipped by default: a CI workflow that fetches a URL is not evidence that
the plugin fetches it at runtime.

## Difference from `dsh-audit-kit`

`dsh-audit-kit` already does a three-check static scan (publisher, code,
dependencies) including a `--spec` pre-install mode. This package focuses on
the **install decision surface**: install-time hooks, the bundle patch diff
against host rows, and a profile-aware report. It is designed to be called
from the plugin-page confirmation flow, not only from a terminal.

## Limits

- DSH 0.2.3's plugin manager exposes `plugin-manager/install-state`,
  `install-log` and `changed` events, but **no public pre-install gate**. This
  package therefore cannot block the Web plugin-page install; run it before
  `dsh plugin add`, or call the `install_audit` tool first. A real gate would
  need a Host seam that does not exist yet.
- The patch diff is a **row-level list** (`insert`/`override`/`remove` ids), not
  a line-by-line source diff. The latter needs the host's patch merge output.
- The scan is heuristic; it is a fact report, not a malware verdict.

## License

MIT