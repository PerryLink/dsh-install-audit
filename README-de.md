<div align="center">

# dsh-install-audit

**Statischer Vorab-Faktenprüfer für DeepSeek-Harness-Plugins: prüft Installationsskripte, Laufzeit-Hooks, Datei-/Netzwerkflächen und `cordis.patch.yml`-Host-Überschreibungen.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | **Deutsch** | [Русский](README-ru.md)

`v0.1.14` · DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Marktdetails](docs/MARKET-en.md)

</div>

> **VERALTET (`DEPRECATED 2026-12-06`)**: Dieses Paket wird nur aus Kompatibilitätsgründen beibehalten und standardmäßig ausgeblendet (`listedByDefault: false`). Neue Installationen sollten **`dsh-policy-ledger`** nutzen.

`dsh-install-audit` (Cordis-Zeilen-ID `perrylink-install-audit`) scannt lokale Verzeichnisse, `.tgz`-Archive oder npm-Pakete vor der Installation in DSH und liefert einen 0–100-Score samt `pass`-, `review`- oder `block`-Empfehlung.

## Schnellstart

1. CLI direkt auf ein lokales Verzeichnis oder Tarball anwenden:

```bash
npx dsh-install-audit audit ./my-plugin
npx dsh-install-audit audit ./my-plugin-1.0.0.tgz
npx dsh-install-audit audit ./my-plugin --html --out audit.html
```

2. Als DSH-Bundle mit dem Tool `install_audit` installieren (nur Kompatibilitätspflege; für neue Setups `dsh-policy-ledger` verwenden):

```bash
dsh plugin --profile <name> add dsh-install-audit
```

3. Erster Beispiel-Prompt:

> Führe `install_audit` auf `/abs/path/to/plugin` aus, um Installationsskripte, Laufzeit-Hooks und `cordis.patch.yml`-Überschreibungen zu prüfen.

## Kernfunktionen

- **Installationsskript-Erkennung**: Meldet `preinstall`, `install` und `postinstall` als kritische Funde.
- **Laufzeit- & Host-Flächenprüfung**: Erkennt `child_process`, `exec`, `spawn`, `eval`, `new Function`, `process.env`-Zugriffe, Dateischreibvorgänge und externe URLs.
- **Cordis-Patch-Zeilenprüfung**: Unterscheidet additive `insert`-Zeilen von `override` und `remove`.
- **Deterministisches Scoring & Berichte**: Startet bei 100 (Abzug 40/20/8/2); unterstützt Terminal, `--json` und `--html --out` (Exit-Codes `0`/`1`/`2`).

## Befehle, Tools & Oberfläche

| Oberfläche | Name | Zweck |
| --- | --- | --- |
| CLI | `dsh-install-audit audit <target>` | Prüft lokales Verzeichnis, `.tgz` oder npm-Paket (`--allow-network`, `--json`, `--html --out`) |
| Agent-Tool | `install_audit` | Offline-Vorabprüfung in DSH mit `{ "path": "/abs/path/to/plugin" }` |

Alle CLI-Flags und die Schweregrad-Tabelle stehen in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Wird mit `listedByDefault: false` in `package.json` ausgeliefert; das Laufzeit-Scanlimit lässt sich in `cordis.patch.yml` setzen:

| Schlüssel | Standard | Beschreibung |
| --- | --- | --- |
| `maxFiles` | `500` | Maximale Anzahl geprüfter Dateien pro lokalem Plugin-Verzeichnis in `install_audit` |

```yaml
- insert:
    - id: perrylink-install-audit
      name: dsh-install-audit
      config:
        maxFiles: 500
```

## Sicherheitsgrenzen & Kompatibilität

- **Faktenbericht statt Malware-Urteil**: Heuristische Treffer dienen der manuellen Prüfung und beweisen weder Sicherheit noch Schadsoftware.
- **Offline-Laufzeittool**: `install_audit` innerhalb von DSH greift nie aufs Netzwerk zu; nur CLI `--allow-network` packt ohne Skriptausführung in ein temporäres Verzeichnis.
- **Kein automatischer Host-Block**: Audit vor der Plugin-Installation manuell ausführen.
- **Kompatibilität & Migration**: DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`, keine Laufzeitabhängigkeiten. Seit `2026-12-06` veraltet; Wechsel auf `dsh-policy-ledger` empfohlen ([docs/family.md](docs/family.md)).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run check
```

Veröffentlicht unter [Apache-2.0](LICENSE). Marktdetails siehe [docs/MARKET-en.md](docs/MARKET-en.md) und [docs/MARKET-zh.md](docs/MARKET-zh.md).
