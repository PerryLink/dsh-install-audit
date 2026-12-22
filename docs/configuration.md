# Configuration & Reference (`dsh-install-audit`)

> **DEPRECATED (`2026-12-06`)**: Retained for compatibility only; new setups should migrate to [`dsh-policy-ledger`](https://github.com/PerryLink/dsh-policy-ledger).

## Bundle Registration

`dsh-install-audit` declares `listedByDefault: false` in `package.json` and ships `cordis.patch.yml` to register the `install_audit` runtime tool when added to a DeepSeek Harness profile.

## CLI Options

```sh
dsh-install-audit audit <dir|tarball|npm-spec> [--allow-network] [--json] [--html --out <file>]
```

| Flag | Default | Description |
| --- | --- | --- |
| `--allow-network` | `false` | Permit packing an npm spec from the registry into a temporary directory without installing it |
| `--json` | `false` | Emit machine-readable JSON report to stdout |
| `--html` | `false` | Render a standalone HTML report |
| `--out <file>` | — | Destination file path when `--html` is enabled |

Exit codes: `0` pass/review, `1` block, `2` usage/error.

## Runtime Tool (`install_audit`)

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `path` | `string` | Yes | Absolute path to a local plugin directory or tarball (network access is disabled in runtime tool mode) |

## Scoring & Check Matrix

Scores start at `100` and deduct `40` (critical), `20` (high), `8` (medium), or `2` (low). Verdict is `block` below `40` or on any critical hit, and `review` below `75` or on any high hit.

| Check | Severity |
| --- | --- |
| `preinstall` / `install` / `postinstall` scripts | critical |
| `child_process`, `exec`, `spawn`, `eval`, `new Function` | high |
| `cordis.patch.yml` `override` / `remove` rows | high |
| `process.env`, filesystem writes, external URLs | medium |
| Missing `README` / `LICENSE` | low |

Directories skipped by default: `docs/`, `.github/`, `test/`, `tests/`, `bench/`, `examples/`, `fixtures/`.
