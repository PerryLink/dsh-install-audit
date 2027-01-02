<div align="center">

# dsh-install-audit

**Статический аудит плагинов DeepSeek Harness перед установкой: проверяет скрипты установки, хуки выполнения кода, файловую/сетевую поверхность и переопределения `cordis.patch.yml`.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | **Русский**

`v0.1.14` · DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Описание маркета](docs/MARKET-en.md)

</div>

> **УСТАРЕЛ (`DEPRECATED 2026-12-06`)**: Пакет сохранён только для обратной совместимости и скрыт из списков по умолчанию (`listedByDefault: false`). Новым пользователям следует перейти на **`dsh-policy-ledger`**.

`dsh-install-audit` (ID строки Cordis `perrylink-install-audit`) сканирует локальную папку, архив `.tgz` или npm-пакет до установки в DSH, выставляя оценку 0–100 и рекомендацию `pass`, `review` или `block`.

## Быстрый старт

1. Запустите CLI для локальной папки или архива:

```bash
npx dsh-install-audit audit ./my-plugin
npx dsh-install-audit audit ./my-plugin-1.0.0.tgz
npx dsh-install-audit audit ./my-plugin --html --out audit.html
```

2. Установка в DSH для инструмента `install_audit` (только для совместимости; в новых средах используйте `dsh-policy-ledger`):

```bash
dsh plugin --profile <name> add dsh-install-audit
```

3. Первый запрос для проверки:

> Выполни `install_audit` для `/abs/path/to/plugin`, чтобы проверить скрипты установки, хуки выполнения и переопределения в `cordis.patch.yml`.

## Основные возможности

- **Поиск скриптов установки**: Помечает `preinstall`, `install` и `postinstall` как критические находки.
- **Проверка поверхности выполнения**: Выявляет `child_process`, `exec`, `spawn`, `eval`, `new Function`, чтение `process.env`, запись файлов и внешние URL.
- **Аудит строк Cordis**: Отличает добавление `insert` от `override` и `remove` хост-компонентов.
- **Детерминированная оценка и отчёты**: Старт со 100 (штрафы 40/20/8/2); вывод в терминал, `--json` и `--html --out` (коды возврата `0`/`1`/`2`).

## Команды, инструменты и интерфейс

| Интерфейс | Имя | Назначение |
| --- | --- | --- |
| CLI | `dsh-install-audit audit <target>` | Аудит локальной папки, `.tgz` или npm-пакета (`--allow-network`, `--json`, `--html --out`) |
| Инструмент | `install_audit` | Офлайн-аудит в DSH с параметром `{ "path": "/abs/path/to/plugin" }` |

Полный список флагов CLI и таблицу серьёзности см. в [docs/configuration.md](docs/configuration.md).

## Конфигурация

В `package.json` задано `listedByDefault: false`; лимит сканирования можно настроить в `cordis.patch.yml`:

| Ключ | По умолчанию | Описание |
| --- | --- | --- |
| `maxFiles` | `500` | Максимальное число файлов, сканируемых `install_audit` в локальном каталоге плагина |

```yaml
- insert:
    - id: perrylink-install-audit
      name: dsh-install-audit
      config:
        maxFiles: 500
```

## Границы безопасности и совместимость

- **Отчёт фактов, а не антивирусный вердикт**: Эвристические совпадения служат для ручной проверки и не гарантируют безопасность или вредоносность.
- **Офлайн-инструмент**: `install_audit` в DSH не выходит в сеть; только CLI с `--allow-network` загружает пакет во временную папку без запуска скриптов.
- **Нет автоматической блокировки**: Запускайте аудит вручную перед установкой плагинов.
- **Совместимость и миграция**: DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`, без runtime-зависимостей. Устарел `2026-12-06`; переходите на `dsh-policy-ledger` ([docs/family.md](docs/family.md)).

## Разработка и лицензия

```bash
pnpm install
pnpm run check
```

Распространяется по лицензии [Apache-2.0](LICENSE). Подробности см. в [docs/MARKET-en.md](docs/MARKET-en.md) и [docs/MARKET-zh.md](docs/MARKET-zh.md).
