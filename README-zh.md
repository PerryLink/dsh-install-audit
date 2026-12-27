# dsh-install-audit

[![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[English](README-en.md) | 简体中文

**面向 DeepSeek Harness 插件的安装前事实审计工具——在安装前扫描生命周期脚本、动态执行、文件/外联表面与 `cordis.patch.yml` 宿主覆写。**

> **已弃用（`2026-12-06`）**：本包仅保留用于存量兼容，且已从默认插件列表隐藏（`listedByDefault: false`）。新用户请直接改用 [`dsh-policy-ledger`](https://github.com/PerryLink/dsh-policy-ledger)。

![dsh-install-audit 在 DeepSeek Harness 插件界面中的注册卡片](docs/assets/dsh-install-audit-plugins-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · 零运行时依赖
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**747**（2026-12-19 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-12-19:2026-12-21/dsh-install-audit)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-install-audit` 在将 DeepSeek Harness（DSH）插件装入工作区前生成可复核的静态事实报告，支持扫描本地目录、`.tgz` 压缩包，或在 CLI 下通过 `--allow-network` 将 npm spec 拉取到临时目录检查而不执行安装。

报告覆盖安装期脚本、子进程与动态代码求值、环境变量读取、文件写入、外部 URL 以及 `cordis.patch.yml` 行级变更（`insert` / `override` / `remove`），给出 0–100 评分与 `pass` / `review` / `block` 建议。

## 快速上手

直接通过 CLI 审计本地目录或压缩包：

```bash
npx dsh-install-audit audit ./my-plugin
npx dsh-install-audit audit ./my-plugin-1.0.0.tgz
npx dsh-install-audit audit ./my-plugin --html --out audit.html
```

检查远程 npm 包而不实际安装：

```bash
npx dsh-install-audit audit <package-spec> --allow-network
```

作为 DSH 插件安装（注册 `install_audit` 运行时工具）：

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-install-audit
```

## 核心能力

- **安装脚本检测**：将 `preinstall`、`install`、`postinstall` 生命周期脚本标为 `critical` 风险项。
- **高危运行时表面扫描**：识别 `child_process`、`exec`、`spawn`、`eval`、`new Function`、`process.env`、文件写入与外联 URL。
- **Cordis 补丁行审计**：区分新增的 `insert` 行与覆写/删除宿主组件的 `override` / `remove` 行。
- **确定性评分与退出码**：满分 `100`，按 critical/high/medium/low 分别扣 40/20/8/2 分；退出码 `0`（pass/review）、`1`（block）、`2`（参数/错误）。
- **多格式输出**：支持终端摘要、机器可读 `--json` 与独立 `--html --out <file>` 报告。

## 工作原理

1. **获取目标**：直接读取本地目录或 `.tgz`；CLI 开启 `--allow-network` 时仅将 npm 包打包至临时目录，不执行任何安装脚本。
2. **启发式扫描**：遍历运行时源码与清单，默认跳过 `docs/`、`.github/`、`test/`、`tests/`、`bench/`、`examples/`、`fixtures/` 以减少误报。
3. **评分与裁决**：汇总命中规则，总分低于 `40` 或命中任一 `critical` 判为 `block`，低于 `75` 或命中任一 `high` 判为 `review`，其余为 `pass`。

## 命令、工具与界面

| 入口类型 | 名称 | 用途说明 |
| --- | --- | --- |
| CLI 命令 | `dsh-install-audit audit <target>` | 审计本地目录、压缩包或 npm spec（支持 `--allow-network`、`--json`、`--html --out`） |
| 代理工具 | `install_audit` | 在 DSH 内部离线审计指定路径 `{ "path": "/abs/path/to/plugin" }` |

完整 CLI 参数、退出码与规则权重表见 [docs/configuration.md](docs/configuration.md)。

## 配置

插件无需必填运行时配置键，且在 `package.json` 中声明 `listedByDefault: false`。完整参数与评分矩阵见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **事实报告而非恶意判定**：命中规则代表“需要人工复核”，不代表该包一定恶意；未命中也不构成绝对安全背书。
- **无宿主安装拦截钩子**：DSH 尚未暴露公开的 Web 插件页安装前拦截接口，需在执行 `dsh plugin add` 前手动运行本工具或调用 `install_audit`。
- **运行时工具纯离线**：`install_audit` 代理工具不访问网络；扫描远程 npm spec 需使用 CLI 的 `--allow-network`。
- **行级补丁摘要**：仅列出 `insert` / `override` / `remove` 行 ID，而非宿主合并后的逐行 YAML diff。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**：`>=24.9.0 <25 || >=26.13.1`
- **运行时依赖**：零依赖

## 扩展与进阶

- **CI 门禁集成**：在流水线中运行 `dsh-install-audit audit ./plugin --json`，命中 `block` 时凭退出码 `1` 自动阻断发布。
- **迁移至 `dsh-policy-ledger`**：新工作流建议直接采用 [`dsh-policy-ledger`](https://github.com/PerryLink/dsh-policy-ledger) 统一承接安装审计与溯源账本能力。

## FAQ

**审计远程 npm 包时会触发它的 `postinstall` 脚本吗？**
不会。`--allow-network` 仅拉取压缩包至临时目录做静态分析，不执行安装与生命周期脚本。

**为什么默认跳过 `.github/` 和 `tests/` 目录？**
CI 工作流与测试夹具常包含外链或命令调用，不代表插件运行时行为，默认跳过可避免噪声。

**新部署的 DSH 环境还应该安装这个插件吗？**
不需要。本包已于 `2026-12-06` 弃用，请改用 [`dsh-policy-ledger`](https://github.com/PerryLink/dsh-policy-ledger)。

## 生态与互操作

`dsh-install-audit` 属于 PerryLink DeepSeek Harness 插件家族，其能力已收拢至 `dsh-policy-ledger`。完整的 PerryLink 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm test
```

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
