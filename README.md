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

### 免费使用

MoYu 完全免费：没有账号、没有付费、没有追踪。你可以自由使用、修改、复制、分享或在它之上构建——就像你自己写的一样。许可证唯一的要求是在源代码副本中保留版权声明。

### 核心特性

- **本地优先**：音频以副本形式导入浏览器 IndexedDB，永不上传；离线可用（PWA）。
- **完整播放引擎**：单曲持久 audio 元素，队列、随机、循环、进度、键盘与 Media Session 控制。
- **导入与管理**：本地元数据与封面提取、文件夹导入、重复检测、缺失源恢复与重新关联。
- **播放列表与统计**：收藏、播放列表增删改复制排序、真实收听时长累计、排行与本地日活动。
- **主题系统**：九套材质驱动预设、对比度校验的自定义主题实时预览、主题 JSON 导入导出。
- **可视化**：旋转黑胶/CD、Web Audio 频带丝带可视化、沉浸式聆听画布与浮动音频坞。
- **安全加固**：严格 CSP、导入尺寸与类型白名单、控制/双向字符清洗、备份全量校验。
- **UI 套件**：Button/Field/Select/Modal/Artwork 等公开原语与 `KitPreview` 交互演示。

### 快速开始

```bash
pnpm install          # 安装依赖
pnpm run dev          # 启动开发服务器
pnpm run test         # Vitest 单元测试
pnpm run test:browser # Playwright 浏览器测试（默认端口 3000）
pnpm run build        # 生产构建（含 PWA Service Worker）
pnpm run build:lib    # UI 套件构建 + 类型声明（输出 dist-lib/）
```

首次运行浏览器测试前需安装：`pnpm exec playwright install chromium`。

### 作为多端生产包项目模板仓使用

本仓同时是 YYC³ 多端生产包项目模板库（Template Library）：一套源码五端交付 **Web / PWA / Android / iOS / Desktop（Tauri 2）** + CI/CD + 全链路提示词闭环：

- 模板库目录：[`templates/library.json`](templates/library.json)（`pnpm run template:info` 查看五端矩阵/预设/变量）；模板总说明：[`TEMPLATE.md`](TEMPLATE.md)；机器可读清单：[`template.manifest.json`](template.manifest.json)；深度手册：[`docs/YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md`](docs/YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md)；模板库矩阵：[`docs/YYC3-音乐播放器-模板库-多端模板矩阵.md`](docs/YYC3-音乐播放器-模板库-多端模板矩阵.md)；iOS/桌面端设计规范：[`docs/YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md`](docs/YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md)；
- 新项目初始化：`node scripts/init-template.mjs --app-name "新应用" --app-id com.yyc3.newapp --package-name yyc3-newapp --domain new.yyc3.cn [--repository YYC3-NewApp] [--dry-run]`（或 `pnpm run template:init -- ...`，同步改写 Android/iOS/Desktop 标识）；
- 模板体检：`pnpm run template:verify`（CI 已接入，校验模板库五端 ready、四端版本锚点、品牌/Logo 真实内容与 PNG 魔数、iOS/Desktop 配置与权限、工作流 `lfs: true`、安全边界、全量文档）；
- **Git LFS**：图标/启动图/gradle wrapper 由 LFS 跟踪，本地构建前执行 `git lfs pull`，CI checkout 已启用 `lfs: true`（否则 PNG 会变成 LFS 指针导致线上图片损坏）；
- 模板仓库状态：Gitea 主源已启用模板（`template: true`）可直接派生；GitHub 镜像因包含 Git LFS 对象（图标/启动图/gradle wrapper jar 等）不支持设为 Template repository（GitHub 限制：422 `template LFS content is not supported`），请克隆本仓或从 Gitea 主源模板派生后运行初始化脚本。

### 架构要点

| 模块 | 职责 |
| --- | --- |
| `src/main.tsx` → `src/App.tsx` | 应用挂载、导航外壳与弹窗编排 |
| `src/state.tsx` + `src/storage.ts` | 媒体库唯一状态源，IndexedDB 读写 |
| `src/playback.ts` | 单例播放引擎（队列/随机/循环/分析器/收听统计） |
| `src/importer.ts` / `src/backup.ts` | 音频导入与版本化备份，均经 `src/security.ts` 校验 |
| `src/pages/` / `src/components/` | 路由级页面与共享 UI |
| `src/themes.ts` | 预设映射为 CSS 变量，供 `src/index.css` 使用 |
| `src/index.ts` | 公开 UI 套件 API（不含播放与私有存储） |

### 安全与隐私

- 生产构建强制严格 CSP：仅同源脚本、无插件、无外部连接、`no-referrer`。
- 导入音频有大小限制；封面仅接受小型 PNG/JPEG/WebP/GIF/AVIF（拒绝 SVG）。
- 标签、编辑与备份文本去除控制字符与双向字符并限制长度；备份恢复仅复制已知字段。
- 音频、元数据与历史记录全部留在本浏览器中，不上传任何数据。
- 漏洞报告请见 [`SECURITY.md`](SECURITY.md)。

### 存储与平台边界

音乐永不上传：每次导入都会在本浏览器（当前源）中保存一份永久音频副本。存储可能被清除或驱逐（包括隐私浏览模式）；申请持久化存储可降低风险但并非永久备份保证，请保留原始文件。元数据备份不包含音频、封面与文件权限，恢复新曲目需要重新关联。文件引用与文件夹选择器需要浏览器支持；编解码支持因浏览器而异；移动端后台播放取决于浏览器/OS。大文件去重指纹采样首尾 1MB 加文件大小，用于识别疑似重复，并非逐字节一致性证明。

### 多端适配

依据《YYC³ 团队通用-多端适配》标规落地，以 PC Web 为基准端，覆盖 PWA 与移动 H5 响应式版本：

**端矩阵**（对标规第 7 章功能裁剪清单）

| 功能 | PC Web（基准端） | PWA | 移动 H5 |
| --- | --- | --- | --- |
| 完整播放引擎 / 导入 / 播放列表 / 统计 | ✅ | ✅ | ✅ |
| 沉浸式聆听画布 / 音效工作室 | ✅ | ✅ | ✅ |
| 离线外壳（Service Worker + offline.html） | ❌ | ✅ | ❌ |
| 安装引导（beforeinstallprompt + standalone 检测） | 桌面手动 | ✅ | ✅ |
| 底部导航 + 滑出抽屉 | ❌ | ❌ | ✅ |
| 主题系统（CSS Variables 全端共享） | ✅ | ✅ | ✅ |
| 桌面客户端（Tauri 2 · macOS/Windows/Linux） | ✅ `desktop:debug/build` | — | — |
| 小程序 / 跨端 App | 路线图（Taro / RN·Flutter 桥） | — | — |

**响应式断点**（对齐标规 md 边界 768px，内部设更细分档）

| 档位 | 范围 | 布局 |
| --- | --- | --- |
| 移动 H5（xs/sm） | ≤ 767px（内部分档 520/420/360/300） | 底部导航、抽屉导航、精简播放坞 |
| 平板/折叠屏（md） | 768–1023px（内部分档 850/1000） | 收窄图标侧栏 |
| 桌面小屏（lg） | 1024–1279px（内部 1150 档） | 完整侧栏 + 双列网格 |
| 桌面大屏（xl） | ≥ 1280px（1600 放大档） | 宽幅页面容器 |

**端侧细节**：`viewport-fit=cover` + `env(safe-area-inset-*)` 四向安全区（刘海屏/Home 条）；底部导航触控目标 ≥ 44px；`<html lang="zh-CN">` 默认简体中文，语言经 `@yyc3/i18n-core/browser` 引擎持久化；favicon 引用 `yyc3-icons/favicon` 源，apple-touch 与 PWA 192/512/maskable 使用由 `scripts/generate-brand-icons.py` 派生的 v2 不透明品牌图标（深色画布 + 光环，避免透明白标在浅底不可见）；构建期 `scripts/runtime-public.mjs` 仅将运行期正确 Logo 复制进 `dist`/安装包（全端源库保留于 `public/yyc3-icons/`）。

**多端验证**：`tests/browser/multi-platform.spec.ts` 断言 767/768 档位切换、语言与安全区、品牌端点可达；`tests/browser/offline-pwa.spec.ts`（`MOYU_PWA_TEST=1` 门禁）断言生产 manifest（zh-CN + 品牌图标）与离线外壳。

### 安装包（Android APK · Capacitor 模式 B）

依据《YYC³ 团队通用-安装生产》标规落地（落地手册见 [`docs/YYC3-音乐播放器-安装包生产-落地手册.md`](docs/YYC3-音乐播放器-安装包生产-落地手册.md)）：

- **加载模式 B（本地静态打包）**：`vite build` 产物经 `cap sync` 全量打入 APK（`com.yyc3.music`），断网首启可用；上架版本禁止切换远程 URL 模式；
- **原生桥接层**：`src/native/bridge.ts` 为唯一原生能力入口（业务层零处直接 import Capacitor API），Web/PWA 端自动降级 no-op；Android 返回键映射为路由回退，状态栏图标随明暗主题切换；
- **SW 换轨**：安装包端跳过 Service Worker 注册，离线主责由本地静态包承担（标规 §6.1 R3）；
- **版本锚点**：`VERSION_ANCHOR.yaml` 统一管理 web `1.0.0` ↔ Android `1.0.0(10000)` 绑定关系；
- **签名纪律**：keystore 与 `keystore.properties` 禁止入库（`.gitignore` 已拦截），CI 凭据仅从 GitHub Secrets 读取；
- **构建**：`pnpm android:debug` / `pnpm android:release`；产物品牌命名 `MoYu-v1.0.0-debug.apk` / `MoYu-v1.0.0-release-unsigned.apk`（`{artifactSlug}-v{version}-{buildType}[-unsigned].apk`），并采用四层自适应图标（legacy/round/adaptive/monochrome）与品牌深色启动图；CI 见 [`.github/workflows/android-apk.yml`](.github/workflows/android-apk.yml)（打 `v*` 标签自动出 debug + release APK 与版本台账，artifact `MoYu-*-apk`）。

### iOS 与桌面端（Capacitor 8 SPM · Tauri 2 模式 B）

- **iOS**：`ios/App/App.xcodeproj`（Capacitor 8.7 + Swift Package Manager，iOS 15.0+，无需 CocoaPods）；`pnpm run ios:debug`（模拟器）与 `pnpm run ios:release`（无签名设备）由 Xcode 26+ 构建；1024 不透明 RGB AppIcon + 2732 深色启动图；CI 见 [`.github/workflows/ios-build.yml`](.github/workflows/ios-build.yml)；详细设计见 [`docs/YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md`](docs/YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md)。
- **桌面端**：`src-tauri/`（Tauri 2，Rust + 系统 WebView，复用同一份 `dist`；窗口 1280×860 / 最小 960×640；CSP 严格同源 + IPC；capabilities 仅 `core:default`，无 fs/http/shell 网络插件）；`pnpm run desktop:dev` / `desktop:debug` / `desktop:build`；CI 见 [`.github/workflows/desktop-build.yml`](.github/workflows/desktop-build.yml)（macOS/Ubuntu/Windows 矩阵）。
- **原生桥接**：`src/native/bridge.ts` 探测 Tauri `__TAURI_INTERNALS__` → `desktop`；桌面端不加载 Capacitor 插件、跳过 Service Worker；iOS/Android 走 Capacitor 插件且离线由本地静态包承担。

### Web 部署（GitHub Pages · my-music.yyc3.cn）

- 自定义域名 `my-music.yyc3.cn` 由 `public/CNAME` 声明，随 `vite build` 复制到 `dist/CNAME`（`base: "/"`）；
- 推送到 GitHub `main` 后由 [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) 自动执行：质量门禁（tsc/覆盖率/徽章/build）→ CNAME 与 PWA 产物校验 → `actions/configure-pages` → `actions/upload-pages-artifact` → `actions/deploy-pages` → `https://my-music.yyc3.cn` 线上健康检查；
- GitHub 仓库 Pages 设置：Source = **GitHub Actions**，Custom domain = `my-music.yyc3.cn`；`ci.yml` 同步校验 `dist/CNAME` 域名。

### 验证

```bash
pnpm run format
pnpm exec tsc --noEmit
pnpm run test
pnpm run test:browser         # dev：23 passed / 2 skipped（离线 PWA 门禁跳过）
pnpm run build
pnpm run build:lib
# 生产 PWA 全量 25 例：先 PORT=3001 pnpm exec vite preview --host 127.0.0.1 --port 3001 --strictPort
# MOYU_PWA_TEST=1 MOYU_TEST_URL=http://127.0.0.1:3001 pnpm run test:browser
```

浏览器测试自动生成测试音（不含受版权保护的素材），默认连接 3000 端口，可用 `MOYU_TEST_URL` 指定其他受监督服务器地址。自动化套件以 Chromium 为目标（dev + 生产构建 PWA 双轮均已接入 CI）；Safari/Firefox、真机后台播放、文件引用权限续期与真实配额驱逐仍需人工验收。

### 社区与贡献

- 欢迎贡献，请先阅读 [`CONTRIBUTING.md`](CONTRIBUTING.md)。
- 请遵守 [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)。
- 安全问题请参照 [`SECURITY.md`](SECURITY.md) 私下报告，请勿公开提 issue。

### 许可证

MIT — 见 [`LICENSE`](LICENSE)。

---

---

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
