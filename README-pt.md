<div align="center">

# dsh-install-audit

**Auditor estático pré-instalação para plugins DeepSeek Harness: inspeciona scripts de instalação, ganchos de execução, superfície de arquivos/rede e sobrescritas em `cordis.patch.yml`.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | **Português** | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.13` · DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Detalhes de mercado](docs/MARKET-en.md)

</div>

> **DESCONTINUADO (`DEPRECATED 2026-12-06`)**: Este pacote é mantido apenas para compatibilidade e fica oculto das listas padrão (`listedByDefault: false`). Novos usuários devem adotar **`dsh-policy-ledger`**.

`dsh-install-audit` (ID de linha Cordis `perrylink-install-audit`) analisa diretórios locais, arquivos `.tgz` ou especificações npm antes da instalação no DSH, emitindo pontuação de 0 a 100 e recomendação `pass`, `review` ou `block`.

## Início rápido

1. Execute a CLI diretamente em um diretório local ou tarball:

```bash
npx dsh-install-audit audit ./my-plugin
npx dsh-install-audit audit ./my-plugin-1.0.0.tgz
npx dsh-install-audit audit ./my-plugin --html --out audit.html
```

2. Para instalar como bundle DSH com a ferramenta `install_audit` (apenas manutenção de compatibilidade; use `dsh-policy-ledger` em novos ambientes):

```bash
dsh plugin --profile <name> add dsh-install-audit
```

3. Experimente este primeiro comando:

> Execute `install_audit` em `/abs/path/to/plugin` para inspecionar scripts de instalação, ganchos de execução e sobrescritas em `cordis.patch.yml`.

## Recursos principais

- **Detecção de scripts de instalação**: Sinaliza `preinstall`, `install` e `postinstall` como críticos.
- **Verificação de execução e superfície**: Detecta `child_process`, `exec`, `spawn`, `eval`, `new Function`, leituras de `process.env`, escritas em disco e URLs externas.
- **Auditoria de linhas Cordis**: Diferencia `insert` aditivos de `override` e `remove` no host.
- **Pontuação determinística e relatórios**: Inicia em 100 (deduz 40/20/8/2); suporta terminal, `--json` e `--html --out` (códigos de saída `0`/`1`/`2`).

## Comandos, ferramentas e interface

| Superfície | Nome | Finalidade |
| --- | --- | --- |
| CLI | `dsh-install-audit audit <target>` | Audita diretório local, `.tgz` ou pacote npm (`--allow-network`, `--json`, `--html --out`) |
| Ferramenta | `install_audit` | Auditoria offline no DSH com `{ "path": "/abs/path/to/plugin" }` |

Veja [docs/configuration.md](docs/configuration.md) para todas as flags e tabela de severidade.

## Configuração

Declarado com `listedByDefault: false` em `package.json`; o limite de varredura em tempo de execução pode ser configurado em `cordis.patch.yml`:

| Chave | Padrão | Descrição |
| --- | --- | --- |
| `maxFiles` | `500` | Número máximo de arquivos analisados por diretório local em `install_audit` |

```yaml
- insert:
    - id: perrylink-install-audit
      name: dsh-install-audit
      config:
        maxFiles: 500
```

## Limites de segurança e compatibilidade

- **Relatório factual, não veredito de malware**: Alertas heurísticos orientam revisão manual e não garantem segurança nem provam malícia.
- **Ferramenta offline em tempo de execução**: `install_audit` no DSH nunca acessa a rede; apenas CLI `--allow-network` empacota sem executar scripts.
- **Sem bloqueio automático no host**: Execute a auditoria antes de instalar plugins.
- **Compatibilidade e migração**: DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`, zero dependências de execução. Descontinuado em `2026-12-06`; migre para `dsh-policy-ledger` ([docs/family.md](docs/family.md)).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE). Veja [docs/MARKET-en.md](docs/MARKET-en.md) e [docs/MARKET-zh.md](docs/MARKET-zh.md).
