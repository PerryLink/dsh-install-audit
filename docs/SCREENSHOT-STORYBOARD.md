# dsh-install-audit 实拍分镜与采集计划（含旧图复核说明）

本包已于 `2026-12-06` 标记为 `DEPRECATED`（`listedByDefault: false`，建议新用户迁至 `dsh-policy-ledger`）。仓库内已保留 1 张历史实拍图 `docs/assets/dsh-install-audit-plugins-card-2026-12-13.png`（未删除，待按需复核）。**在新的 3 张 `1440×900` 实拍 PNG 落盘前，11 语 README 不嵌入占位 `<img>` 块。**

## 采集目标目录

- 本机暂存目录：`C:\dshcap\dsh-install-audit\`
- 仓库落盘目录：`docs/assets/`

## 3 图分镜规划（如需补充兼容期展示）

| 序号 | 文件名建议 | 画面内容 | 脱敏与验收要点 |
| :---: | :--- | :--- | :--- |
| 1 | `01-plugin-installed.png` | DSH Desktop 中 `dsh-install-audit`（`perrylink-install-audit`）已启用状态与旧图 `dsh-install-audit-plugins-card-2026-12-13.png` 复核 | 确认版本号 `0.1.13`、弃用/兼容说明清晰，隐藏本机用户名 |
| 2 | `02-audit-fact-report.png` | 调用 `install_audit` 或 CLI `dsh-install-audit audit ./sample-plugin` 输出分数、`pass/review/block` 结论与 `cordis.patch.yml` 行级变更 | 使用合成示例插件目录，无真实私有路径或令牌 |
| 3 | `03-html-report-preview.png` | `--html --out audit.html` 生成的独立 HTML 审计报告预览 | 确认安装脚本、执行钩子与严重度扣分表清晰可读 |
