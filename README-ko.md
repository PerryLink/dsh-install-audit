<div align="center">

# dsh-install-audit

**DeepSeek Harness 플러그인 설치 전 정적 사실 감사 도구: 설치 스크립트, 런타임 실행 훅, 파일시스템/네트워크 표면 및 `cordis.patch.yml` 호스트 덮어쓰기를 검사합니다.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | **한국어** | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.14` · DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [마켓 상세](docs/MARKET-en.md)

</div>

> **지원 중단(`DEPRECATED 2026-12-06`)**: 이 패키지는 하위 호환성 유지 전용으로만 보존되며 기본 목록에서 숨겨집니다(`listedByDefault: false`). 신규 사용자는 **`dsh-policy-ledger`** 로 마이그레이션하세요.

`dsh-install-audit`(Cordis 행 ID `perrylink-install-audit`)는 DSH 프로필 설치 전 로컬 디렉터리, `.tgz` 아카이브 또는 npm 패키지를 정적 분석해 0~100 점수와 `pass` / `review` / `block` 권고를 제공합니다.

## 빠른 시작

1. CLI로 로컬 디렉터리나 tarball을 직접 감사합니다:

```bash
npx dsh-install-audit audit ./my-plugin
npx dsh-install-audit audit ./my-plugin-1.0.0.tgz
npx dsh-install-audit audit ./my-plugin --html --out audit.html
```

2. DSH 번들로 `install_audit` 도구를 등록하는 경우(호환 유지 전용, 신규 환경은 `dsh-policy-ledger` 권장):

```bash
dsh plugin --profile <name> add dsh-install-audit
```

3. 첫 실행 예시:

> `/abs/path/to/plugin`에 대해 `install_audit`를 실행해 설치 스크립트, 런타임 훅, `cordis.patch.yml` 덮어쓰기 항목을 점검해 주세요.

## 핵심 기능

- **설치 스크립트 탐지**: `preinstall`, `install`, `postinstall` 훅을 치명적(critical) 항목으로 표시합니다.
- **실행·호스트 표면 검사**: `child_process`, `exec`, `spawn`, `eval`, `new Function`, `process.env`, 파일 쓰기, 외부 URL을 점검합니다.
- **Cordis 패치 행 감사**: 추가 `insert` 행과 호스트 대상 `override` / `remove` 행을 구분합니다.
- **결정적 채점 및 보고서**: 100점 만점(40/20/8/2 감점), 터미널 요약·`--json`·`--html --out` 지원(종료 코드 `0`/`1`/`2`).

## 명령, 도구 및 UI

| 진입점 | 이름 | 용도 |
| --- | --- | --- |
| CLI | `dsh-install-audit audit <target>` | 로컬 디렉터리·`.tgz`·npm 스펙 감사(`--allow-network`, `--json`, `--html --out`) |
| 에이전트 도구 | `install_audit` | DSH 내부에서 `{ "path": "/abs/path/to/plugin" }` 오프라인 감사 |

전체 CLI 플래그와 심각도 표는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

`package.json`에 `listedByDefault: false`가 설정되어 있으며 `cordis.patch.yml`에서 스캔 상한을 조정할 수 있습니다:

| 키 | 기본값 | 설명 |
| --- | --- | --- |
| `maxFiles` | `500` | `install_audit`가 로컬 플러그인 디렉터리당 스캔하는 최대 파일 수 |

```yaml
- insert:
    - id: perrylink-install-audit
      name: dsh-install-audit
      config:
        maxFiles: 500
```

## 보안 경계 및 호환성

- **악성코드 판정이 아닌 사실 보고서**: 휴리스틱 탐지는 수동 검토 단서이며 안전 보장이나 악의 증명이 아닙니다.
- **오프라인 런타임 도구**: DSH 내부 `install_audit`는 네트워크를 사용하지 않으며, CLI `--allow-network`도 라이프사이클 스크립트 실행 없이 임시 폴더에서 정적 검사합니다.
- **호스트 사전 차단 훅 없음**: 플러그인 설치 전에 직접 감사를 실행하세요.
- **호환성 및 마이그레이션**: DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`, 런타임 의존성 0개. `2026-12-06` 지원 중단됨 — `dsh-policy-ledger` 사용 권장([docs/family.md](docs/family.md)).

## 개발 및 라이선스

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다. 자세한 내용은 [docs/MARKET-en.md](docs/MARKET-en.md) 및 [docs/MARKET-zh.md](docs/MARKET-zh.md)를 참고하세요.
