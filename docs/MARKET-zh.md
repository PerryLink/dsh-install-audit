# dsh-install-audit — 插件安装前事实审计

> **已弃用（`DEPRECATED 2026-12-06`）**：本包仅为存量兼容保留，默认不在插件列表展示（`listedByDefault: false`）。新部署与持续维护用户请直接迁移至 **`dsh-policy-ledger`**。

`dsh-install-audit`（Cordis 行 ID `perrylink-install-audit`）用于在向 DeepSeek Harness profile 安装第三方插件前生成可复核的静态事实报告，覆盖生命周期安装脚本、动态代码执行/子进程调用、文件写入与外联 URL，以及 `cordis.patch.yml` 行级 `insert` / `override` / `remove` 变更，并输出 0–100 分数与 `pass` / `review` / `block` 建议。

## 核心入口

| 入口 | 名称 | 用途 |
| --- | --- | --- |
| CLI | `dsh-install-audit audit <target>` | 审计本地目录、`.tgz` 压缩包或 npm 包（配合 `--allow-network`、`--json`、`--html --out`） |
| 运行时工具 | `install_audit` | 在 DSH 内部离线审计本地插件路径 `{ "path": "/abs/path/to/plugin" }` |

## 安全边界与已知限制

- **事实报告而非恶意软件定性**：启发式命中仅用于人工复核线索，无命中不代表绝对安全，有命中也不代表存在恶意。
- **离线运行时工具**：DSH 内的 `install_audit` 严格离线不联网；仅 CLI 显式传入 `--allow-network` 时才会拉包到临时目录做静态检查（不执行生命周期脚本）。
- **迁移建议**：本包已于 `2026-12-06` 标记弃用，完整策略与溯源审计请使用 `dsh-policy-ledger`。
