<div align="center">

# dsh-install-audit

**DeepSeek Harness プラグイン向けインストール前静的監査ツール：インストールスクリプト、実行フック、ファイル/ネットワーク面、`cordis.patch.yml` のホスト上書きを検査します。**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | **日本語** | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.14` · DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [マーケット詳細](docs/MARKET-en.md)

</div>

> **非推奨（`DEPRECATED 2026-12-06`）**：本パッケージは互換性維持のみのため残されており、既定の一覧では非表示です（`listedByDefault: false`）。新規利用者は **`dsh-policy-ledger`** へ移行してください。

`dsh-install-audit`（Cordis 行 ID `perrylink-install-audit`）は、ローカルディレクトリ・`.tgz`・npm 指定を導入前に静的スキャンし、0〜100 スコアと `pass` / `review` / `block` 判定を出力します。

## クイックスタート

1. CLI でローカルディレクトリや tarball を直接監査します：

```bash
npx dsh-install-audit audit ./my-plugin
npx dsh-install-audit audit ./my-plugin-1.0.0.tgz
npx dsh-install-audit audit ./my-plugin --html --out audit.html
```

2. `install_audit` ツールとして DSH へ導入する場合（互換維持専用、新規は `dsh-policy-ledger` 推奨）：

```bash
dsh plugin --profile <name> add dsh-install-audit
```

3. 最初のプロンプト例：

> `/abs/path/to/plugin` に対して `install_audit` を実行し、インストールスクリプト・実行フック・`cordis.patch.yml` の上書きを確認してください。

## 主な機能

- **インストールスクリプト検出**：`preinstall`・`install`・`postinstall` を重大（critical）として検出。
- **実行面・ホスト面チェック**：`child_process`、`exec`、`spawn`、`eval`、`new Function`、`process.env`、ファイル書込、外部 URL を検査。
- **Cordis パッチ行監査**：追加 `insert` 行とホスト対象 `override` / `remove` 行を区別。
- **決定的スコアリングと出力**：100 点満点（40/20/8/2 減点）、端末出力・`--json`・`--html --out` に対応（終了コード `0`/`1`/`2`）。

## コマンド・ツール・UI

| 入口 | 名称 | 用途 |
| --- | --- | --- |
| CLI | `dsh-install-audit audit <target>` | ローカル・`.tgz`・npm 指定を監査（`--allow-network`、`--json`、`--html --out`） |
| ツール | `install_audit` | DSH 内で `{ "path": "/abs/path/to/plugin" }` をオフライン監査 |

詳細な CLI オプションと重大度表は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

`package.json` で `listedByDefault: false` を宣言しており、`cordis.patch.yml` でスキャン上限を設定できます：

| キー | 既定値 | 説明 |
| --- | --- | --- |
| `maxFiles` | `500` | `install_audit` が 1 回のローカル監査で走査する最大ファイル数 |

```yaml
- insert:
    - id: perrylink-install-audit
      name: dsh-install-audit
      config:
        maxFiles: 500
```

## セキュリティ境界と互換性

- **事実レポートでありマルウェア判定ではない**：ヒューリスティック検出は手動確認の指標であり、安全保証や悪意の証明ではありません。
- **オフライン実行ツール**：DSH 内の `install_audit` は通信しません。CLI の `--allow-network` 指定時のみスクリプト未実行で一時展開して静的検査します。
- **事前ブロックフックなし**：プラグイン導入前に手動で監査を実行してください。
- **互換性と移行**：DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`、Node.js `^24.22.3 || >=26.13.1`、ランタイム依存ゼロ。`2026-12-06` に非推奨化済みのため `dsh-policy-ledger` へ移行してください（[docs/family.md](docs/family.md)）。

## 開発とライセンス

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。詳細は [docs/MARKET-en.md](docs/MARKET-en.md) および [docs/MARKET-zh.md](docs/MARKET-zh.md) を参照してください。
