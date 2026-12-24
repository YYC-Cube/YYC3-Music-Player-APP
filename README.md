# MoYu（沫语）— YYC3-Music-Player-APP

![YYC³ Family Banner](public/yyc3-family.png)

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

![Music Banner](public/yyc3-dong-music.png)

**中文** | [English](#english)

[![CI](https://github.com/YYC-Cube/YYC3-Music-Player-APP/actions/workflows/ci.yml/badge.svg)](https://github.com/YYC-Cube/YYC3-Music-Player-APP/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-green.svg)](package.json)
[![Coverage](https://img.shields.io/badge/coverage-67%25-green)](vitest.config.ts)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)](https://vite.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Tests](https://img.shields.io/badge/tests-vitest%20%2B%20playwright-brightgreen)](#verification--验证)
[![Docs](https://img.shields.io/badge/docs-passing-brightgreen)](docs/YYC3-音乐播放器-设计指导/README.md)
[![Contributing](https://img.shields.io/badge/contributions-welcome-orange)](CONTRIBUTING.md)
[![Code of Conduct](https://img.shields.io/badge/code_of_conduct-required-red)](CODE_OF_CONDUCT.md)
[![Security Policy](https://img.shields.io/badge/security-policy-blueviolet)](SECURITY.md)
[![PWA](https://img.shields.io/badge/PWA-ready-5a0fc8?logo=pwa&logoColor=white)](public/)
[![Coverage](https://img.shields.io/badge/coverage-68%25-green)](./vitest.config.ts) <!-- yyc3:coverage-badge -->


**MoYu（沫语）** — 一个免费、本地优先的音乐播放器，同时是一套可复用的 React UI 组件套件。

由 **Develofer2** 开发 · YYC³（YanYuCloudCube™）。版权所有 (c) 2026 Develofer2，基于 MIT 许可证发布（见 [`LICENSE`](LICENSE)）。

## 🌍 设计语言 · Design Language

**双语全局全维度覆盖 / Bilingual global coverage in all dimensions**

- 当前语种 / Current language：**中文 / Chinese**（默认显示 / default display）
- 副语种 / Secondary language：English
- 可安装 YYC³ 自研语言包 / Installable YYC³ self-developed i18n package：

```bash
npm i @yyc3/i18n-core
```

> @yyc3/i18n-core 是 YYC³（YanYuCloudCube）智能应用链中的国际化基础设施层，为整个生态提供多语言、AI翻译、MCP协议集成能力。它不仅是一个独立的 i18n 框架，更是 YYC³ 生态「五高五标五化五维」核心理念在国际化领域的具体落地。
>
> @yyc3/i18n-core is the i18n infrastructure layer of the YYC³ (YanYuCloudCube) intelligent application chain, providing multilingual support, AI translation and MCP protocol integration. It is not only an independent i18n framework, but also a concrete implementation of the YYC³ "Five-High, Five-Standard, Five-Transformation, Five-Dimension" core philosophy in the internationalization domain.

## English


A free, local-first music player and reusable React UI kit.

Developed by **Develofer2** · YYC³ (YanYuCloudCube™). Copyright (c) 2026 Develofer2. Released under the MIT license (see [`LICENSE`](LICENSE)).

## Free to use

MoYu is free. There are no accounts, payments or tracking. It is yours: use it, change it, copy it, share it or build on it however you like, as if you made it yourself. The only request of the license is to keep the copyright notice in copies of the source.

## Quick Start / 快速开始

```bash
pnpm install                     # install dependencies
pnpm run dev                     # start the dev server
pnpm run format                  # format with oxfmt
pnpm exec tsc --noEmit           # type check
pnpm run test                    # Vitest unit tests
pnpm run test:browser            # Playwright browser tests (port 3000)
pnpm run build                   # production build (PWA)
pnpm run build:lib               # reusable UI kit build + type declarations (dist-lib/)
```

Install the test browser once: `pnpm exec playwright install chromium`.

### Multi-platform production template

This repository doubles as a YYC³ multi-platform production-package **Template Library** (Web / PWA / Android / iOS / Desktop via Tauri 2 + CI/CD + phase prompt closed loop):

- Template library catalog: [`templates/library.json`](templates/library.json) (`pnpm run template:info`) · guide: [`TEMPLATE.md`](TEMPLATE.md) · machine-readable manifest: [`template.manifest.json`](template.manifest.json) · detailed manual: [`docs/YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md`](docs/YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md) · library matrix: [`docs/YYC3-音乐播放器-模板库-多端模板矩阵.md`](docs/YYC3-音乐播放器-模板库-多端模板矩阵.md) · iOS/desktop design: [`docs/YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md`](docs/YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md)
- Initialize a new project: `node scripts/init-template.mjs --app-name "NewApp" --app-id com.yyc3.newapp --package-name yyc3-newapp --domain new.yyc3.cn [--repository YYC3-NewApp] [--dry-run]` (rewrites Android, iOS and Tauri desktop identifiers too)
- Verify template integrity: `pnpm run template:verify` (wired into CI; checks five-platform template library, version anchors, iOS/desktop assets and permissions, real PNG content / LFS pointers and workflow `lfs: true`)
- **Git LFS**: icons, splash images and the gradle wrapper jar are LFS-tracked — run `git lfs pull` before local builds; all CI checkouts enable `lfs: true`
- Template repository status: the Gitea primary remote has `template: true` enabled for direct template generation; the GitHub mirror contains Git LFS objects (icons/splash/gradle wrapper jar), which GitHub does not allow in template repositories (422 `template LFS content is not supported`), so clone this repo or derive from the Gitea primary and run the init script.

## Architecture / 架构

```mermaid
flowchart LR
    subgraph Entry
        M["src/main.tsx"] --> A["src/App.tsx<br/>shell · navigation · dialogs"]
    end
    subgraph State["State & Data"]
        S["src/state.tsx<br/>single provider"] --> ST["src/storage.ts<br/>IndexedDB (idb)"]
    end
    subgraph Audio["Playback"]
        P["src/playback.ts<br/>singleton audio engine<br/>queue · shuffle · analyser"]
        FX["src/audioFx.ts"]
    end
    subgraph IO["Input / Output"]
        IMP["src/importer.ts<br/>audio import · metadata · artwork"]
        BK["src/backup.ts<br/>versioned backup"]
        SEC["src/security.ts<br/>shared input checks"]
    end
    subgraph UI
        PAGES["src/pages/<br/>Home · Library · Playlists<br/>Discover · Stats · Settings · Appearance"]
        COMP["src/components/<br/>TrackList · ImportDialog · SoundStudio<br/>Listening · Canvas · Navigation"]
        TH["src/themes.ts<br/>presets → CSS variables"]
        KIT["src/index.ts<br/>public kit API"]
    end
    A --> S
    A --> PAGES
    PAGES --> COMP
    S --> TH
    P --> FX
    IMP --> SEC
    BK --> SEC
    IMP --> ST
    COMP --> KIT
```

- `src/main.tsx` mounts `src/App.tsx`, the shell that owns navigation and dialogs.
- `src/state.tsx` is the single provider for library data; it reads and writes IndexedDB through `src/storage.ts`.
- `src/playback.ts` is a singleton engine around one audio element (queue, shuffle/repeat, analyser, listening accounting).
- `src/importer.ts` and `src/backup.ts` handle everything that enters the app.
- `src/security.ts` holds the shared input checks (see below).
- `src/pages/` are route-level views; `src/components/` are shared UI; `src/themes.ts` maps presets to CSS variables used by `src/index.css`.
- `src/about.ts` is the one place for developer name, copyright and the user notice.
- `src/pwa.ts` + `src/sw.js` provide the offline-ready PWA shell (via `vite-plugin-pwa`).

## Security

- Production builds ship a strict Content-Security-Policy (same-origin scripts only, no plugins, no external connections) and `no-referrer`.
- Audio imports are size-limited; embedded and chosen covers must be small PNG/JPEG/WebP/GIF/AVIF images (SVG is rejected).
- Text from tags, edits and backups has control and bidi characters removed and length capped; backup restore copies only known fields.
- Backups and theme files are size-limited and fully validated before use.
- Nothing is uploaded: audio, metadata and history stay in this browser.
- Report vulnerabilities via [`SECURITY.md`](SECURITY.md).

## Implemented

- Audio-copy import with local metadata and artwork extraction, folder imports where supported, duplicate detection, optional authorized file references, cancellation, quota guidance, missing-source recovery and relinking.
- IndexedDB library, favorites, playlists, local covers, preferences, custom themes, listening events and paused queue/position restoration.
- One persistent audio element; seek, previous/next, volume/mute, shuffle, repeat, ordered queue controls, keyboard and optional Media Session controls.
- Search, filtering, sorting, album/artist views, list/grid modes, playlist creation/editing/duplication/order/deletion and track-removal Undo.
- Nine material-driven full-app presets, contrast-validated custom themes with live preview/cancel, color/background/corner/glow/motion options and theme JSON.
- Artwork, rotating vinyl/CD, honest progress display and Web Audio frequency ribbon visualization. An immersive responsive listening canvas and floating audio dock, reduced-motion preferences and an optional decorative companion.
- Real listening accumulation, once-per-session qualification, rankings and local-day activity; no fake music, plays, or charts.
- Versioned metadata backup validation/merge, storage estimates/protection, explicit clear-data confirmation, responsive navigation and accessible dialogs.
- Public kit primitives, interactive `KitPreview`, and design guides（`docs/YYC3-音乐播放器-设计指导/`）.

## Storage and platform boundaries

Music never uploads. Every import saves a permanent audio copy in this browser, for this origin, so you import once and it stays. Re-importing a file that is marked missing reconnects it automatically (playlists and history are kept). Storage may be cleared or evicted, including in private browsing. Requesting persistent storage reduces eviction risk but is not a permanent-backup guarantee. Keep your original files. Metadata backups exclude audio, cover images and file permissions; restoring new tracks requires relinking.

File references and folder pickers require supporting browsers. Codec support varies; accepting an extension does not guarantee successful decoding. Mobile background playback depends on the browser/OS. Loading the app itself may require network access; service-worker offline-shell caching is deliberately deferred.

Large-file duplicate fingerprints sample the first/last megabyte plus size to bound memory; small files use full SHA-256. These identify likely duplicates, not a proof of byte-for-byte identity for large files.

## Multi-platform adaptation / 多端适配

Implemented per the YYC³ multi-platform standard, with PC Web as the baseline tier, plus PWA and a responsive mobile H5 layout:

| Feature | PC Web (baseline) | PWA | Mobile H5 |
| --- | --- | --- | --- |
| Full playback engine / import / playlists / stats | ✅ | ✅ | ✅ |
| Immersive listening canvas / sound studio | ✅ | ✅ | ✅ |
| Offline shell (service worker + offline.html) | ❌ | ✅ | ❌ |
| Install prompt (beforeinstallprompt + standalone detection) | manual | ✅ | ✅ |
| Bottom navigation + slide-out drawer | ❌ | ❌ | ✅ |
| Theme system (CSS variables, shared across tiers) | ✅ | ✅ | ✅ |
| Mini-app / cross-platform app / desktop shell | roadmap (Taro / RN·Flutter bridge / Tauri) | — | — |

Responsive tiers align with the standard's 768px md boundary (with finer internal breakpoints): mobile H5 ≤ 767px (bottom navigation, drawer, compact dock), tablet/foldable 768–1023px (collapsed icon rail), desktop small 1024–1279px, desktop large ≥ 1280px. Platform details include `viewport-fit=cover` with four-way `env(safe-area-inset-*)` support, ≥ 44px touch targets, zh-CN default language persisted via `@yyc3/i18n-core/browser`, favicon from `yyc3-icons/favicon`, and opaque v2 brand icons (`apple-touch-icon.png`, `pwa-192/512.png`, `pwa-maskable-512.png`) derived by `scripts/generate-brand-icons.py`; the build-time runtime public filter (`scripts/runtime-public.mjs`) ships only runtime logos while the full source library stays in `public/yyc3-icons/`.

Verification: `tests/browser/multi-platform.spec.ts` asserts the 767/768 tier switch, language, safe-area viewport and brand endpoints; `tests/browser/offline-pwa.spec.ts` (gated by `MOYU_PWA_TEST=1`) asserts the production manifest (zh-CN + brand icons) and the offline shell.

## Installer builds / 安装包（Android APK）

Implemented per the YYC³ installer-production standard (Capacitor 8, loading mode B — local static packaging):

- The Vite `dist` build ships inside the APK (`com.yyc3.music`) via `cap sync`, so first launch works fully offline; store submissions must stay on mode B.
- `src/native/bridge.ts` is the single native-capability entry (no direct Capacitor imports in business code) with automatic no-op fallbacks on web/PWA; the Android back button maps to route history and status-bar icons follow the light/dark theme.
- Service-worker registration is skipped inside the installer — offline duty belongs to the packaged static bundle (standard §6.1 R3).
- Version binding lives in `VERSION_ANCHOR.yaml` (web `1.0.0` ↔ Android `1.0.0(10000)` ↔ iOS `1.0.0(10000)` ↔ Desktop `1.0.0(10000)`); signing credentials never enter the repo (`keystore.properties`/`*.jks`/`*.p12`/`*.mobileprovision`/`*.ipa` git-ignored, CI reads GitHub Secrets only).
- Build locally with `pnpm android:debug` / `pnpm android:release`; CI in [`.github/workflows/android-apk.yml`](.github/workflows/android-apk.yml) produces debug + release APKs and a version ledger on `v*` tags. See the handbook（[`docs/YYC3-音乐播放器-安装包生产-落地手册.md`](docs/YYC3-音乐播放器-安装包生产-落地手册.md)）.
- **iOS**: `pnpm ios:debug` / `ios:release` (Capacitor 8 + SPM, unsigned simulator/device builds; [`.github/workflows/ios-build.yml`](.github/workflows/ios-build.yml)).
- **Desktop**: `pnpm desktop:debug` / `desktop:build` (Tauri 2; `core:default` capability only, no network/fs/shell plugins; [`.github/workflows/desktop-build.yml`](.github/workflows/desktop-build.yml) macOS/Ubuntu/Windows matrix). See [`docs/YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md`](docs/YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md) and [`docs/YYC3-音乐播放器-模板库-多端模板矩阵.md`](docs/YYC3-音乐播放器-模板库-多端模板矩阵.md).

## Web deployment (GitHub Pages)

Custom domain `my-music.yyc3.cn` is declared in `public/CNAME` and copied to `dist/CNAME` by `vite build` (`base: "/"`). Pushes to GitHub `main` run [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml): quality gates → CNAME/PWA artifact verification → `configure-pages` → `upload-pages-artifact` → `deploy-pages` → online health probe at `https://my-music.yyc3.cn`. Repository Pages settings must use Source = **GitHub Actions** and Custom domain = `my-music.yyc3.cn`; `ci.yml` also verifies `dist/CNAME`.

## Verification / 验证

Use the supervised development server, not a second Vite process.

```bash
pnpm run format
pnpm exec tsc --noEmit
pnpm run test
pnpm run test:browser
pnpm run build
pnpm run build:lib
```

Browser tests generate their own tone WAVs (no copyrighted fixtures) and connect to port 3000 by default. Use `MOYU_TEST_URL` for another supervised-server URL. The automated suite targets Chromium; Safari/Firefox, real-device background audio, file-reference permission renewal and real quota eviction still require manual browser/device acceptance testing.

## Kit API

`src/index.ts` exports Button, IconButton, Field, Select, Heading, Slider, Modal, Artwork, KitPreview, theme presets/utilities and visual theme types. It does not export the app's playback or private storage. See [`docs/YYC3-音乐播放器-设计指导/`](docs/YYC3-音乐播放器-设计指导/README.md) for usage.

## Project structure / 项目结构

```
YYC3-Music-Player-APP/
├── index.html                 # app entry HTML
├── src/
│   ├── main.tsx / App.tsx     # mount + shell
│   ├── state.tsx / storage.ts # library state + IndexedDB
│   ├── playback.ts / audioFx.ts
│   ├── importer.ts / backup.ts / security.ts
│   ├── native/bridge.ts       # 原生桥接层（安装生产 §5.5 单一事实源）
│   ├── pages/                 # route-level views (7)
│   ├── components/            # shared UI
│   ├── themes.ts / models.ts
│   ├── index.ts               # public kit API
│   └── sw.js                  # service worker
├── tests/                     # Vitest unit tests
├── tests/browser/             # Playwright browser tests
├── docs/                      # 标规 / 模板库 / 手册 / 设计指导 / 日志
├── templates/                 # 模板库目录（library.json：五端矩阵/预设/变量/门禁）
├── android/ + capacitor.config.ts  # Capacitor Android 壳工程（模式 B）
├── ios/                       # Capacitor iOS 工程（SPM + Assets.xcassets + Info.plist）
├── src-tauri/                 # Tauri 2 桌面壳（Cargo.toml / tauri.conf.json / capabilities / icons）
├── VERSION_ANCHOR.yaml        # web ↔ Android ↔ iOS ↔ Desktop 版本锚点
└── public/                    # PWA assets + brand icons + banner images
```

## Documentation / 文档导航

<!-- yyc3:dev-docs -->
> 📘 开发者文档：[目录索引](./docs/yyc3-music-player-app/README.md) · [架构说明](./docs/yyc3-music-player-app/yyc3-music-player-app-架构说明.md) · [快速开始与构建测试](./docs/yyc3-music-player-app/yyc3-music-player-app-快速开始-构建测试.md) · [发布运维与 FAQ](./docs/yyc3-music-player-app/yyc3-music-player-app-发布运维-FAQ.md) · [文档总索引](./docs/README.md)


| Document | Description |
| --- | --- |
| [中文说明](#中文) | Chinese README section |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to contribute |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | Community code of conduct |
| [SECURITY.md](SECURITY.md) | Security policy & reporting |
| [docs/README.md](docs/README.md) | 文档总索引（记录压缩 / 提示词闭环 / 品牌 / 模板仓 / 设计 / 运维） |
| [TEMPLATE.md](TEMPLATE.md) | 多端生产包模板仓使用说明（初始化、门禁、五端构建矩阵） |
| [templates/library.json](templates/library.json) | 模板库目录（Web/PWA/Android/iOS/Desktop 能力、预设、变量、门禁） |
| [docs/YYC3-音乐播放器-模板库-多端模板矩阵.md](docs/YYC3-音乐播放器-模板库-多端模板矩阵.md) | 模板库五端矩阵、能力清单、预设与验收 |
| [docs/YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md](docs/YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md) | iOS（Capacitor 8 SPM）与桌面端（Tauri 2）设计规范与测试矩阵 |
| [docs/YYC3-音乐播放器-全端命名指导规范.md](docs/YYC3-音乐播放器-全端命名指导规范.md) | 全端命名指导：品牌双轨写法、五端工程/代码/文档/模板库命名矩阵与豁免清单 |
| [docs/YYC3-音乐播放器-YYC3文化带入规划.md](docs/YYC3-音乐播放器-YYC3文化带入规划.md) | YYC³ 文化带入规划：标语/五高五标五化五维/文案库/分阶段路线/KPI |
| [templates/culture.json](templates/culture.json) | 模板库文化要素包（品牌/标语/机制/产品口号/渠道边界） |
| [docs/YYC3-音乐播放器-项目记录-压缩检索与需求总结.md](docs/YYC3-音乐播放器-项目记录-压缩检索与需求总结.md) | 项目记录压缩、需求台账与关键不变量 |
| [docs/YYC3-音乐播放器-全链路提示词闭环/README.md](docs/YYC3-音乐播放器-全链路提示词闭环/README.md) | 全链路阶段提示词闭环（总纲 + 00–08 阶段） |
| [docs/YYC3-音乐播放器-品牌-全端Logo资产引用规范.md](docs/YYC3-音乐播放器-品牌-全端Logo资产引用规范.md) | 全端 Logo（yyc3-icons）引用矩阵与审计证据 |
| [docs/YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md](docs/YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md) | 模板仓初始化、体检、发布与升级手册 |
| [docs/YYC3-音乐播放器-设计指导/01-套件接入.md](docs/YYC3-音乐播放器-设计指导/01-套件接入.md) | UI kit setup |
| [docs/YYC3-音乐播放器-设计指导/03-组件规范.md](docs/YYC3-音乐播放器-设计指导/03-组件规范.md) | Component usage |
| [docs/YYC3-音乐播放器-设计指导/02-设计令牌.md](docs/YYC3-音乐播放器-设计指导/02-设计令牌.md) | Design tokens |
| [docs/YYC3-音乐播放器-设计指导/04-视觉语言.md](docs/YYC3-音乐播放器-设计指导/04-视觉语言.md) | Style conventions |
| [docs/YYC3-音乐播放器-运维手册.md](docs/YYC3-音乐播放器-运维手册.md) | Operations handbook |
| [docs/YYC3-音乐播放器-安装包生产-落地手册.md](docs/YYC3-音乐播放器-安装包生产-落地手册.md) | Android installer handbook |
| [docs/YYC3-团队通用-标规文档](docs/YYC3-团队通用-标规文档/README.md) | Team standards index（指针存根，SSOT 位于工作区 `~/YYC-Cube/docs/YYC3-团队通用-标规文档/`） |

## Community / 社区

- Contributions welcome — read [`CONTRIBUTING.md`](CONTRIBUTING.md) first.
- Please follow [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).
- Security issues: see [`SECURITY.md`](SECURITY.md) (do not open public issues for vulnerabilities).

## License

MIT — see [`LICENSE`](LICENSE).

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
