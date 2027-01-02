<div align="center">

# dsh-install-audit

**面向 DeepSeek Harness 外掛的安裝前靜態事實稽核工具：檢查生命週期安裝腳本、動態執行掛鉤、檔案/網路面與 `cordis.patch.yml` 宿主覆寫項。**

[简体中文](README.md) | [English](README-en.md) | **繁體中文** | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.14` · DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [市場詳情](docs/MARKET-zh.md)

</div>

> **已棄用（`DEPRECATED 2026-12-06`）**：本套件僅供存量相容保留，預設不顯示於外掛清單（`listedByDefault: false`）。新部署請直接採用 **`dsh-policy-ledger`**。

`dsh-install-audit`（Cordis 行 ID `perrylink-install-audit`）在第三方外掛進入 DSH profile 前掃描本地目錄、`.tgz` 或 npm 套件，輸出 0–100 分數與 `pass` / `review` / `block` 建議。

## 快速上手

1. 使用 CLI 直接稽核本地目錄或 `.tgz` 壓縮檔：

```bash
npx dsh-install-audit audit ./my-plugin
npx dsh-install-audit audit ./my-plugin-1.0.0.tgz
npx dsh-install-audit audit ./my-plugin --html --out audit.html
```

2. 若需掛載 `install_audit` 執行期工具（僅限相容維護，新用戶建議改用 `dsh-policy-ledger`）：

```bash
dsh plugin --profile <name> add dsh-install-audit
```

3. 安裝後第一句試試：

> 對 `/abs/path/to/plugin` 執行 `install_audit`，檢查安裝腳本、執行掛鉤與 `cordis.patch.yml` 宿主覆寫項。

## 核心能力

- **安裝腳本偵測**：將 `preinstall`、`install`、`postinstall` 標為嚴重（critical）命中。
- **執行期與宿主面檢查**：偵測 `child_process`、`exec`、`spawn`、`eval`、`new Function`、`process.env`、檔案寫入與外聯 URL。
- **Cordis 補丁行級稽核**：區分增量 `insert` 與針對宿主元件的 `override` / `remove`。
- **確定性評分與多格式報告**：滿分 100（扣分 40/20/8/2），支援終端摘要、`--json` 與 `--html --out`，退出碼 `0`/`1`/`2`。

## 命令、工具與介面

| 入口 | 名稱 | 用途 |
| --- | --- | --- |
| CLI | `dsh-install-audit audit <target>` | 稽核本地目錄、`.tgz` 或 npm 套件（`--allow-network`、`--json`、`--html --out`） |
| 執行期工具 | `install_audit` | DSH 內部離線稽核 `{ "path": "/abs/path/to/plugin" }` |

完整參數與嚴重度表見 [docs/configuration.md](docs/configuration.md)。

## 配置

預設於 `package.json` 宣告 `listedByDefault: false`，可在 `cordis.patch.yml` 調整掃描上限：

| 鍵 | 預設值 | 說明 |
| --- | --- | --- |
| `maxFiles` | `500` | `install_audit` 單次掃描本地外掛目錄的最大檔案數 |

```yaml
- insert:
    - id: perrylink-install-audit
      name: dsh-install-audit
      config:
        maxFiles: 500
```

## 安全邊界與相容性

- **事實報告而非惡意定性**：啟發式命中僅供人工複核，無命中不保證安全，命中亦不代表惡意。
- **離線執行期工具**：`install_audit` 嚴格離線；僅 CLI 傳入 `--allow-network` 時才會靜態打包檢查遠端 npm 套件（不執行安裝腳本）。
- **無宿主前置阻斷掛鉤**：請於安裝外掛前手動執行稽核。
- **相容版本與遷移**：支援 DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`、Node.js `^24.22.3 || >=26.13.1`、零執行期依賴。已於 `2026-12-06` 棄用，請遷移至 `dsh-policy-ledger`（見 [docs/family.md](docs/family.md)）。

## 開發與授權條款

```bash
pnpm install
pnpm run check
```

依 [Apache-2.0](LICENSE) 授權條款發布。市場詳情見 [docs/MARKET-zh.md](docs/MARKET-zh.md) 與 [docs/MARKET-en.md](docs/MARKET-en.md)。
