<div align="center">

# dsh-install-audit

**Auditeur statique pré-installation pour plugins DeepSeek Harness : inspecte les scripts d'installation, hooks d'exécution, surfaces fichiers/réseau et surcharges `cordis.patch.yml`.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | **Français** | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.13` · DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Détails marché](docs/MARKET-en.md)

</div>

> **OBSOLÈTE (`DEPRECATED 2026-12-06`)** : Ce paquet est conservé uniquement pour compatibilité et reste masqué par défaut (`listedByDefault: false`). Les nouveaux utilisateurs doivent adopter **`dsh-policy-ledger`**.

`dsh-install-audit` (ID de ligne Cordis `perrylink-install-audit`) analyse un répertoire local, une archive `.tgz` ou un paquet npm avant installation dans DSH, avec un score 0–100 et un verdict `pass`, `review` ou `block`.

## Démarrage rapide

1. Exécutez la CLI directement sur un dossier local ou une archive :

```bash
npx dsh-install-audit audit ./my-plugin
npx dsh-install-audit audit ./my-plugin-1.0.0.tgz
npx dsh-install-audit audit ./my-plugin --html --out audit.html
```

2. Pour l'installer comme plugin DSH exposant `install_audit` (maintenance de compatibilité uniquement ; privilégiez `dsh-policy-ledger`) :

```bash
dsh plugin --profile <name> add dsh-install-audit
```

3. Premier essai recommandé :

> Exécute `install_audit` sur `/abs/path/to/plugin` pour vérifier les scripts d'installation, hooks d'exécution et surcharges `cordis.patch.yml`.

## Capacités principales

- **Détection des scripts d'installation** : Signale `preinstall`, `install` et `postinstall` en sévérité critique.
- **Contrôle d'exécution et de surface** : Détecte `child_process`, `exec`, `spawn`, `eval`, `new Function`, lectures `process.env`, écritures disque et URL externes.
- **Audit des lignes Cordis** : Distingue les ajouts `insert` des `override` et `remove` ciblant l'hôte.
- **Score déterministe et exports** : Part de 100 (déductions 40/20/8/2) ; sorties terminal, `--json` et `--html --out` (codes retour `0`/`1`/`2`).

## Commandes, outils et interface

| Surface | Nom | Usage |
| --- | --- | --- |
| CLI | `dsh-install-audit audit <target>` | Audite un répertoire local, `.tgz` ou paquet npm (`--allow-network`, `--json`, `--html --out`) |
| Outil agent | `install_audit` | Audit hors ligne dans DSH avec `{ "path": "/abs/path/to/plugin" }` |

Voir [docs/configuration.md](docs/configuration.md) pour les options CLI et la matrice de sévérité.

## Configuration

Livré avec `listedByDefault: false` dans `package.json` ; la limite d'analyse à l'exécution se règle dans `cordis.patch.yml` :

| Clé | Défaut | Description |
| --- | --- | --- |
| `maxFiles` | `500` | Nombre maximal de fichiers analysés par répertoire local par `install_audit` |

```yaml
- insert:
    - id: perrylink-install-audit
      name: dsh-install-audit
      config:
        maxFiles: 500
```

## Limites de sécurité et compatibilité

- **Rapport factuel, non verdict antivirus** : Les détections heuristiques guident la revue manuelle et ne garantissent ni sûreté ni malveillance.
- **Outil hors ligne** : `install_audit` dans DSH n'accède jamais au réseau ; seule la CLI `--allow-network` télécharge dans un dossier temporaire sans exécuter de scripts.
- **Pas de blocage automatique** : Lancez l'audit avant toute installation de plugin.
- **Compatibilité et migration** : DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`, zéro dépendance d'exécution. Obsolète depuis le `2026-12-06` ; migrez vers `dsh-policy-ledger` ([docs/family.md](docs/family.md)).

## Développement et licence

```bash
pnpm install
pnpm run check
```

Publié sous licence [Apache-2.0](LICENSE). Voir [docs/MARKET-en.md](docs/MARKET-en.md) et [docs/MARKET-zh.md](docs/MARKET-zh.md).
