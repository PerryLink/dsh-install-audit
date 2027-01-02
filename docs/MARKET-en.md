# dsh-install-audit — Plugin Pre-Install Fact Auditor

> **DEPRECATED (`2026-12-06`)**: This package is retained for compatibility only and is hidden from default plugin lists (`listedByDefault: false`). New users should adopt **`dsh-policy-ledger`**.

`dsh-install-audit` (Cordis row ID `perrylink-install-audit`) produces a repeatable pre-install static fact report before a DeepSeek Harness plugin enters a profile. It inspects lifecycle install scripts, process spawning or dynamic evaluation, filesystem writes, external URLs, and row-level `cordis.patch.yml` changes (`insert`, `override`, `remove`), outputting a 0–100 score and a `pass`, `review`, or `block` recommendation.

## Entry Points

| Surface | Name | Purpose |
| --- | --- | --- |
| CLI | `dsh-install-audit audit <target>` | Audit a local directory, `.tgz` tarball, or npm spec (`--allow-network`, `--json`, `--html --out`) |
| Runtime tool | `install_audit` | Offline in-DSH audit for `{ "path": "/abs/path/to/plugin" }` |

## Security Boundaries & Limitations

- **Fact report, not a malware verdict**: Heuristic hits highlight items for manual review; a clean report does not guarantee safety and a hit does not prove malicious intent.
- **Offline runtime tool**: The in-DSH `install_audit` tool never accesses the network; only the CLI with `--allow-network` packs remote npm specs into a temporary directory without running lifecycle scripts.
- **Migration**: Deprecated on `2026-12-06`; adopt `dsh-policy-ledger` for consolidated audit and provenance workflows.
