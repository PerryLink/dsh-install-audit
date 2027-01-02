<div align="center">

# dsh-install-audit

**Auditor estático previo a la instalación para complementos de DeepSeek Harness: inspecciona scripts de instalación, ganchos de ejecución, superficie de archivos/red y anulaciones de `cordis.patch.yml`.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | **Español** | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.14` · DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Detalles del mercado](docs/MARKET-en.md)

</div>

> **OBSOLETO (`DEPRECATED 2026-12-06`)**: Este paquete se mantiene solo por compatibilidad y permanece oculto de las listas predeterminadas (`listedByDefault: false`). Los nuevos usuarios deben adoptar **`dsh-policy-ledger`**.

`dsh-install-audit` (ID de fila Cordis `perrylink-install-audit`) analiza un directorio local, archivo `.tgz` o paquete npm antes de instalarlo en DSH, generando una puntuación de 0 a 100 y un veredicto `pass`, `review` o `block`.

## Inicio rápido

1. Ejecuta la CLI directamente sobre un directorio local o archivo tarball:

```bash
npx dsh-install-audit audit ./my-plugin
npx dsh-install-audit audit ./my-plugin-1.0.0.tgz
npx dsh-install-audit audit ./my-plugin --html --out audit.html
```

2. Para instalarlo como complemento DSH con la herramienta `install_audit` (solo mantenimiento de compatibilidad; usa `dsh-policy-ledger` en entornos nuevos):

```bash
dsh plugin --profile <name> add dsh-install-audit
```

3. Prueba esta primera instrucción:

> Ejecuta `install_audit` sobre `/abs/path/to/plugin` para revisar scripts de instalación, ganchos de ejecución y anulaciones de `cordis.patch.yml`.

## Capacidades principales

- **Detección de scripts de instalación**: Marca `preinstall`, `install` y `postinstall` como hallazgos críticos.
- **Comprobación de ejecución y superficie**: Detecta `child_process`, `exec`, `spawn`, `eval`, `new Function`, lecturas de `process.env`, escrituras de archivos y URL externas.
- **Auditoría de filas Cordis**: Distingue `insert` aditivos de `override` y `remove` dirigidos al anfitrión.
- **Puntuación determinista y formatos**: Parte de 100 (resta 40/20/8/2); soporta resumen en terminal, `--json` y `--html --out` (códigos de salida `0`/`1`/`2`).

## Comandos, herramientas e interfaz

| Superficie | Nombre | Propósito |
| --- | --- | --- |
| CLI | `dsh-install-audit audit <target>` | Audita directorio local, `.tgz` o paquete npm (`--allow-network`, `--json`, `--html --out`) |
| Herramienta | `install_audit` | Auditoría sin conexión en DSH con `{ "path": "/abs/path/to/plugin" }` |

Consulta [docs/configuration.md](docs/configuration.md) para ver todas las opciones y la matriz de severidad.

## Configuración

Se distribuye con `listedByDefault: false` en `package.json`; el límite de escaneo en tiempo de ejecución se ajusta en `cordis.patch.yml`:

| Clave | Predeterminado | Descripción |
| --- | --- | --- |
| `maxFiles` | `500` | Número máximo de archivos escaneados por directorio local en `install_audit` |

```yaml
- insert:
    - id: perrylink-install-audit
      name: dsh-install-audit
      config:
        maxFiles: 500
```

## Límites de seguridad y compatibilidad

- **Informe de hechos, no veredicto de malware**: Las coincidencias heurísticas guían la revisión manual y no garantizan seguridad ni prueban malicia.
- **Herramienta en ejecución sin conexión**: `install_audit` dentro de DSH nunca accede a la red; solo CLI `--allow-network` empaqueta sin ejecutar scripts.
- **Sin gancho de bloqueo previo**: Ejecuta la auditoría antes de instalar complementos.
- **Compatibilidad y migración**: DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`, cero dependencias en ejecución. Obsoleto desde `2026-12-06`; migra a `dsh-policy-ledger` ([docs/family.md](docs/family.md)).

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

Publicado bajo la licencia [Apache-2.0](LICENSE). Consulta [docs/MARKET-en.md](docs/MARKET-en.md) y [docs/MARKET-zh.md](docs/MARKET-zh.md).
