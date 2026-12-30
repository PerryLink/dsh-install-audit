# dsh-install-audit

[![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

English | [简体中文](README-zh.md)

**Pre-install fact auditor for DeepSeek Harness plugins — inspects install scripts, code execution hooks, filesystem/network surfaces, and `cordis.patch.yml` host overrides before you install.**

> **DEPRECATED (`2026-12-06`)**: This package is retained for compatibility only and is hidden from default plugin lists (`listedByDefault: false`). New users should adopt [`dsh-policy-ledger`](https://github.com/PerryLink/dsh-policy-ledger).

![dsh-install-audit registered in the DeepSeek Harness Web UI](docs/assets/dsh-install-audit-plugins-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC default mode compatible) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**747**（2026-12-19 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-12-19:2026-12-21/dsh-install-audit)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### Try This First

> Run `install_audit` on `/abs/path/to/plugin` to inspect install scripts, runtime hooks, and `cordis.patch.yml` host overrides before installing.

## Overview

`dsh-install-audit` turns "only install packages you trust" into a concrete, repeatable fact report before a DeepSeek Harness (DSH) plugin enters your profile. It scans a local directory, tarball, or (in CLI `--allow-network` mode) an npm spec packed to a temporary folder without installing it.

The report surfaces install-time lifecycle scripts, process spawning or dynamic code evaluation, filesystem writes, external URLs, and row-level `cordis.patch.yml` changes (`insert`, `override`, `remove`), outputting a 0–100 score and a `pass`, `review`, or `block` recommendation.

## Quick Start

Run the CLI directly against a local directory or tarball:

```bash
npx dsh-install-audit audit ./my-plugin
npx dsh-install-audit audit ./my-plugin-1.0.0.tgz
npx dsh-install-audit audit ./my-plugin --html --out audit.html
```

To inspect an npm spec without installing it:

```bash
npx dsh-install-audit audit <package-spec> --allow-network
```

To install as a DSH bundle (exposing the `install_audit` runtime tool):

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-install-audit
```

## Core Capabilities

- **Install-script detection**: Flags `preinstall`, `install`, and `postinstall` hooks as critical findings.
- **Runtime execution & host surface checks**: Flags `child_process`, `exec`, `spawn`, `eval`, `new Function`, `process.env` reads, filesystem writes, and external URLs.
- **Cordis patch row auditing**: Distinguishes additive `insert` rows from `override` and `remove` rows targeting host components.
- **Deterministic scoring & exit codes**: Starts at `100` (deducting 40/20/8/2 for critical/high/medium/low); returns exit code `0` (pass/review), `1` (block), or `2` (usage/error).
- **Multiple output formats**: Supports human-readable terminal summaries, `--json`, and standalone `--html --out <file>` reports.

## How It Works

1. **Target Acquisition**: Reads a local directory or tarball directly; when `--allow-network` is passed on the CLI for an npm spec, packs the package into a temporary directory without running install scripts.
2. **Heuristic Scan**: Traverses runtime source files and manifests while skipping non-runtime directories (`docs/`, `.github/`, `test/`, `tests/`, `bench/`, `examples/`, `fixtures/`) by default.
3. **Scoring & Verdict**: Aggregates rule hits into a score and maps results to `block` (score `< 40` or any critical finding), `review` (score `< 75` or any high finding), or `pass`.

## Commands, Tools & UI

| Surface | Name | Purpose |
| --- | --- | --- |
| CLI | `dsh-install-audit audit <target>` | Audit a local directory, `.tgz` tarball, or npm spec (`--allow-network`, `--json`, `--html --out`) |
| Agent tool | `install_audit` | Offline pre-install audit inside DSH taking `{ "path": "/abs/path/to/plugin" }` |

Full CLI flags, exit codes, and scoring rules are documented in [docs/configuration.md](docs/configuration.md).

## Configuration

`dsh-install-audit` requires no mandatory runtime config keys and ships with `listedByDefault: false` in `package.json`. See [docs/configuration.md](docs/configuration.md) for CLI flags, tool inputs, and the complete severity table.

## Security Boundaries, Permissions & Known Limitations

- **Fact report, not a malware verdict**: Heuristic hits indicate areas to inspect manually; a clean report does not guarantee safety, and a hit does not prove malicious intent.
- **No host pre-install gate**: DSH does not expose a public pre-install blocking hook for Web plugin-page installs; invoke `dsh-install-audit` or `install_audit` before running `dsh plugin add`.
- **Offline runtime tool**: The in-DSH `install_audit` tool never accesses the network; use the CLI with `--allow-network` for remote npm specs.
- **Row-level patch diff**: Reports `insert` / `override` / `remove` row IDs rather than a line-by-line merged YAML diff.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (compatible with `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Runtime dependencies**: Zero

## Extensions & Advanced Usage

- **CI pre-merge gate**: Run `dsh-install-audit audit ./plugin --json` in CI to fail builds (exit code `1`) on unexpected install scripts or host patch overrides.
- **Migrating to `dsh-policy-ledger`**: New installations should transition to [`dsh-policy-ledger`](https://github.com/PerryLink/dsh-policy-ledger), which consolidates audit and provenance workflows.

## FAQ

**Does auditing an npm spec execute its `postinstall` script?**
No. With `--allow-network`, the CLI packs the tarball into a temporary directory for static inspection without installing or executing lifecycle scripts.

**Why are `.github/` and `tests/` skipped by default?**
Workflows and test fixtures frequently contain URLs or shell helpers that never run in production; skipping them reduces false positives.

**Should I install this on a new DSH setup?**
No. This package was deprecated on `2026-12-06`; use [`dsh-policy-ledger`](https://github.com/PerryLink/dsh-policy-ledger) instead.

## Ecosystem & Interoperability

`dsh-install-audit` is part of the PerryLink DeepSeek Harness plugin family and has been superseded by `dsh-policy-ledger`. See [docs/family.md](docs/family.md) for the complete PerryLink plugin catalog.

## Development & License

```bash
pnpm test
```

Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->

### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。
<!-- /automd:footer -->
