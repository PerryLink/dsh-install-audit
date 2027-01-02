<div align="center">

# dsh-install-audit

**Pre-install fact auditor for DeepSeek Harness plugins: inspects install scripts, runtime execution hooks, filesystem/network surfaces, and `cordis.patch.yml` host overrides.**

[简体中文](README.md) | **English** | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.13` · DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

> **DEPRECATED (`2026-12-06`)**: This package is retained for compatibility only and is hidden from default plugin lists (`listedByDefault: false`). New users should adopt **`dsh-policy-ledger`**, which consolidates audit and provenance workflows.

`dsh-install-audit` (Cordis row ID `perrylink-install-audit`) scans a local plugin directory, `.tgz` tarball, or npm spec before a plugin enters your DeepSeek Harness profile, producing a 0–100 score and a `pass`, `review`, or `block` recommendation.

## Quick Start

1. Run the CLI directly against a local directory or tarball:

```bash
npx dsh-install-audit audit ./my-plugin
npx dsh-install-audit audit ./my-plugin-1.0.0.tgz
npx dsh-install-audit audit ./my-plugin --html --out audit.html
```

2. To install as a DSH bundle exposing `install_audit` (compatibility maintenance only; new setups should use `dsh-policy-ledger`):

```bash
dsh plugin --profile <name> add dsh-install-audit
```

3. Try this first prompt:

> Run `install_audit` on `/abs/path/to/plugin` to inspect install scripts, runtime hooks, and `cordis.patch.yml` host overrides before installing.

## Core Capabilities

- **Install-script detection**: Flags `preinstall`, `install`, and `postinstall` lifecycle hooks as critical findings.
- **Runtime execution & host surface checks**: Flags `child_process`, `exec`, `spawn`, `eval`, `new Function`, `process.env` reads, filesystem writes, and external URLs.
- **Cordis patch row auditing**: Distinguishes additive `insert` rows from host-targeting `override` and `remove` rows.
- **Deterministic scoring & report formats**: Starts at 100 (deducting 40/20/8/2); supports terminal summaries, `--json`, and standalone `--html --out` reports with exit codes `0` (pass/review), `1` (block), and `2` (usage/error).

## Commands, Tools & UI

| Surface | Name | Purpose |
| --- | --- | --- |
| CLI | `dsh-install-audit audit <target>` | Audit a local directory, `.tgz` tarball, or npm spec (`--allow-network`, `--json`, `--html --out`) |
| Agent tool | `install_audit` | Offline pre-install audit inside DSH taking `{ "path": "/abs/path/to/plugin" }` |

See [docs/configuration.md](docs/configuration.md) for full CLI flags, exit codes, and the severity matrix.

## Configuration

Ships with `listedByDefault: false` in `package.json`; runtime scan limits can be configured in `cordis.patch.yml`:

| Key | Default | Description |
| --- | --- | --- |
| `maxFiles` | `500` | Maximum number of files scanned per local plugin directory by `install_audit` |

```yaml
- insert:
    - id: perrylink-install-audit
      name: dsh-install-audit
      config:
        maxFiles: 500
```

## Security Boundaries & Compatibility

- **Fact report, not a malware verdict**: Heuristic hits indicate items for manual review; a clean report does not guarantee safety and a hit does not prove malicious intent.
- **Offline runtime tool**: The in-DSH `install_audit` tool never accesses the network; only CLI `--allow-network` packs remote npm specs to a temporary folder without running install scripts.
- **No host pre-install blocking hook**: Invoke `dsh-install-audit` or `install_audit` before installing plugins.
- **Compatibility & migration**: DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`, zero runtime dependencies. Deprecated on `2026-12-06`; migrate to `dsh-policy-ledger` (see [docs/family.md](docs/family.md)).

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under [Apache-2.0](LICENSE). See [docs/MARKET-en.md](docs/MARKET-en.md) and [docs/MARKET-zh.md](docs/MARKET-zh.md) for market details.
