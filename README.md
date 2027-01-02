<div align="center">

# dsh-install-audit

**面向 DeepSeek Harness 插件的安装前静态事实审计工具：检查生命周期安装脚本、动态代码执行钩子、文件/网络面与 `cordis.patch.yml` 宿主覆盖项。**

**简体中文** | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.14` · DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [市场详情](docs/MARKET-zh.md)

</div>

> **已弃用（`DEPRECATED 2026-12-06`）**：本包仅为存量兼容保留，默认不在插件列表展示（`listedByDefault: false`）。新部署用户请直接采用 **`dsh-policy-ledger`**（整合审计与来源溯源工作流）。

`dsh-install-audit`（Cordis 行 ID `perrylink-install-audit`）在第三方插件写入你的 DSH profile 之前扫描本地目录、`.tgz` 压缩包或 npm 包，输出 0–100 分数与 `pass` / `review` / `block` 建议，帮助人工复核高危变更。

## 快速上手

1. 使用 CLI 直接审计本地目录或 `.tgz` 压缩包（零安装执行）：

```bash
npx dsh-install-audit audit ./my-plugin
npx dsh-install-audit audit ./my-plugin-1.0.0.tgz
npx dsh-install-audit audit ./my-plugin --html --out audit.html
```

2. 如需作为 DSH 插件挂载 `install_audit` 运行时工具（仅限兼容维护场景，新用户建议使用 `dsh-policy-ledger`）：

```bash
dsh plugin --profile <name> add dsh-install-audit
```

3. 装完后第一句试试：

> 对 `/abs/path/to/plugin` 执行 `install_audit`，检查安装脚本、执行钩子与 `cordis.patch.yml` 宿主覆盖项。

## 核心能力

- **安装脚本检测**：将 `preinstall`、`install`、`postinstall` 生命周期钩子标为严重（critical）命中。
- **运行时执行与宿主面检查**：检测 `child_process`、`exec`、`spawn`、`eval`、`new Function`、`process.env` 读取、文件写入与外联 URL。
- **Cordis 补丁行级审计**：区分增量 `insert` 行与针对宿主组件的 `override` / `remove` 行。
- **确定性评分与多格式输出**：满分 100（按 40/20/8/2 扣分），支持终端摘要、`--json` 与独立 `--html --out` 报告，退出码 `0`（pass/review）、`1`（block）、`2`（用法/错误）。

## 命令、工具与界面

| 入口 | 名称 | 用途 |
| --- | --- | --- |
| CLI | `dsh-install-audit audit <target>` | 审计本地目录、`.tgz` 或 npm 包（`--allow-network`、`--json`、`--html --out`） |
| 运行时工具 | `install_audit` | DSH 内部离线审计 `{ "path": "/abs/path/to/plugin" }` |

完整 CLI 参数、退出码与严重度表见 [docs/configuration.md](docs/configuration.md)。

## 配置

本插件在 `package.json` 中默认设置 `listedByDefault: false`，可通过 `cordis.patch.yml` 配置运行时扫描上限：

| 键 | 默认值 | 说明 |
| --- | --- | --- |
| `maxFiles` | `500` | `install_audit` 运行时工具单次扫描本地插件目录的最大文件数 |

```yaml
- insert:
    - id: perrylink-install-audit
      name: dsh-install-audit
      config:
        maxFiles: 500
```

## 安全边界与兼容性

- **事实报告而非恶意定性**：启发式命中仅提供人工审查线索，无命中不保证绝对安全，命中也不代表存在恶意。
- **离线运行时工具**：DSH 内的 `install_audit` 严格离线不联网；仅 CLI 显式传入 `--allow-network` 时才会拉包到临时目录做静态检查（不执行生命周期脚本）。
- **无宿主前置拦截钩子**：请先执行 `dsh-install-audit` / `install_audit` 复核，再决定是否安装插件。
- **兼容版本与迁移**：支持 DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`、Node.js `^24.22.3 || >=26.13.1`、零运行时依赖。本包已于 `2026-12-06` 弃用，新场景请迁移至 `dsh-policy-ledger`（插件家族目录见 [docs/family.md](docs/family.md)）。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证发布。市场详情见 [docs/MARKET-zh.md](docs/MARKET-zh.md) 与 [docs/MARKET-en.md](docs/MARKET-en.md)。
