---
file: YYC3-音乐播放器-全端命名指导规范.md
title: YYC³ 音乐播放器 — 全端命名指导规范
description: 全端命名指导规范 — 品牌写法/仓库包名/五端工程/代码文档/模板库/产物与豁免清单
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-24
updated: 2026-12-24
status: stable
tags: [standard, naming, multiplatform, template, brand]
category: guide
language: zh-CN
audience: developers,designers,devops,managers
complexity: intermediate
---

# YYC³ 音乐播放器 — 全端命名指导规范

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

## 一、定位与适用范围

本规范是 **MoYu 仓库五端（Web / PWA / Android / iOS / Desktop）与模板库** 的统一命名指导，上承 YYC³ 团队通用标规，下接 `template.manifest.json`、`templates/library.json` 与 `template:init/verify/info` 工具链。

| 适用范围 | 说明 |
| -------- | ---- |
| 本仓全部文件/目录/标识 | 源码、原生工程、桌面壳、工作流、文档、资产、测试、模板库目录 |
| 模板下游项目 | 通过 `scripts/init-template.mjs` 初始化的新项目继承本规范与例外登记 |
| 品牌与文化写作 | 与[YYC³ 文化带入规划](./YYC3-音乐播放器-YYC3文化带入规划.md)、[`templates/culture.json`](../templates/culture.json) 配套执行 |

## 二、规范性引用

| 引用文档 | 版本 | 本规范采纳要点 |
| -------- | ---- | -------------- |
| [《YYC³ 团队通用-命名规范》](./YYC3-团队通用-标规文档/README.md)（SSOT：`/Users/yanyu/YANYUCLOUDCUBE/YYC3-团队通用-标规体系/YYC3-团队通用-标规文档/YYC3-团队通用-命名规范.md`） | v3.2.0 | 文档命名格式、品牌写法双轨（正文 `YYC³` / 路径 `YYC3`）、豁免清单机制 |
| 《YYC³ 团队通用-标头标尾》 | v1.1.0 | 品牌元素、中英文标语、Markdown 标头字段顺序、标尾模板 |
| 《YYC³ 团队通用-开发标准》 | v2.2.0 | 项目 `yyc3-` 前缀 kebab-case、`@yyc3/` 作用域、组件/ Hook/类型/样式文件命名、status 枚举 |
| 《YYC³ 团队通用-五维驱动》 | v2.2.0 | 五高 / 五标 / 五化 / 五维作为评审与度量口径 |
| 《YYC³ 团队通用-多端适配》 | v2.1.0 | 端矩阵、目录分层、桌面端兼容层命名 |
| 《YYC³ 团队通用-安装生产》 | v1.0.0 | 安装包版本号规则、版本锚点、版本台账、签名纪律 |

> 事实源优先级：本仓代码/配置与 `VERSION_ANCHOR.yaml` 实测 > 本仓 `docs/` > 团队 SSOT 标规体系 > Hub 扫描快照。

## 三、命名总则（七条）

1. **唯一事实源**：工程标识以 `template.manifest.json` 为机器真源，版本以 `VERSION_ANCHOR.yaml` 为真源，品牌文化要素以 `templates/culture.json` 为真源；禁止在多处各写一套。
2. **品牌双轨**：正文、标题、标语、版权写 **`YYC³`**；文件名、目录名、包名、应用 ID、代码标识、工作流名、CLI 参数写 ASCII **`YYC3`/`yyc3`**（详见 §四）。
3. **端内一致、跨端映射**：同一逻辑概念在各端使用固定映射（如 `MoYu` ↔ `com.yyc3.music` ↔ `yyc3-music-player-app`），新增端口必须扩展映射表而不是另起名字。
4. **产品品牌与工程命名空间分离**：面向用户展示用产品品牌 **MoYu**；组织/仓库/包/作用域/域名的工程命名空间固定 **yyc3**。
5. **可迁移、可自动化**：所有标识满足对应平台语法约束与大小写敏感文件系统要求；避免空格、全角字符、Unicode 上标、中文标点；可由 `template:init` 参数化替换。
6. **兼容优先、豁免登记**：已持久化/已发布/已产生契约的旧名（如 IndexedDB `aura`、`moyu-*` 事件）**不得为美观直接改名**；必须登记在 §十二豁免清单并写明理由与退出条件。
7. **门禁化**：命名规范由 `scripts/verify-template.mjs`、`tests/platform-config.test.ts` 与 CI 持续校验；新增端/端标识时同步更新门禁与本文档。

## 四、品牌写法与标语（强制）

### 4.1 品牌写法矩阵

| 场景 | 唯一写法 | 示例 |
| ---- | -------- | ---- |
| 正文、标题、文档 H1、示例名称 | `YYC³` | `YYC³ 音乐播放器 — 全端命名指导规范` |
| 首次出现（标头标语行、版权行） | `YYC³（YanYuCloudCube™ 注册商标）` | 文档标头、README 顶部 |
| 文件名、目录名、包名、代码标识、CLI | `YYC3` / `yyc3` | `YYC3-音乐播放器-运维手册.md`、`yyc3-music-player-app`、`com.yyc3.music` |
| 团队署名 | `YYC³ Team` | frontmatter `author`、版本台账 |
| 版权主体 | `© 2026 YanYuCloudCube™（YYC³）` | 标尾、发布元数据 |
| 联系邮箱 | `admin@0379.email` | 标头标尾 |

**禁止**：带序号/后缀的品牌变体（如 `YanYuCloudCube 02`）；把 `YYC³` 上标写入路径/文件名/包名；正文用 `YYC3` 替代 `YYC³`（代码、路径、命令示例除外）。

### 4.2 官方标语（标头标尾唯一取值）

| 项 | 中文 | 英文 |
| -- | ---- | ---- |
| 标语 1 | `言启象限 \| 语枢未来` | `Words Initiate Quadrants, Language Serves as Core for Future` |
| 标语 2 | `万象归元于云枢 \| 深栈智启新纪元` | `All things converge in cloud pivot; Deep stacks ignite a new era of intelligence` |

> 标语书写归属见[YYC³ 文化带入规划](./YYC3-音乐播放器-YYC3文化带入规划.md)：标头/标尾/README/发布台账必须完整；产品主界面以 MoYu 产品口号为主，不堆叠集团标语。

### 4.3 产品品牌命名

| 维度 | 取值 | 说明 |
| ---- | ---- | ---- |
| 产品品牌 | `MoYu` | 面向用户唯一显示品牌；中文叙述统一为“MoYu（沫语）”（2026-12-24 更正） |
| 产品口号 | `声音开启。世界静音。` | 首页主视觉 / 商店副标题 / 启动页可选 |
| 产品副标语 | `你的音乐，由你做主。` | 落地页与 README 描述 |
| 承诺短句 | `本地优先 · 零上传 · 零追踪 · 无需账号` | 元数据/商店描述/关于页 |
| 工程命名空间 | `yyc3` | 包名、应用 ID、DOM/i18n 前缀等 |

## 五、仓库、包与顶层标识

| 对象 | 规范 | 本仓当前值 | 状态 |
| ---- | ---- | ---------- | ---- |
| 仓库名 | `YYC3-{Project}-{Type}`（ASCII，kebab/大驼峰按平台惯例） | `YYC3-Music-Player-APP` | ✅ |
| npm 包名 | `yyc3-{slug}`（kebab-case，小写）或 `@yyc3/{name}` | `yyc3-music-player-app` | ✅ |
| 包作用域 | `@yyc3/`（共享包） | 本仓未发布共享包；`@yyc3/i18n-core` 为家族包 | ✅ |
| 应用 ID / Bundle ID / identifier | 反向域名 `com.yyc3.{product}` | `com.yyc3.music` | ✅（Android namespace/applicationId、iOS PRODUCT_BUNDLE_IDENTIFIER、Tauri identifier 三端一致） |
| 自定义域名 | `{product}.yyc3.cn`（既有历史域可登记豁免） | `my-music.yyc3.cn` | ⚠️ 历史域，豁免登记（§十二） |
| 显示名 | `MoYu` | Android `app_name`、iOS `CFBundleDisplayName`、Tauri `productName`/窗口标题、Capacitor `appName` | ✅ 全端一致 |
| 版本号 | SemVer `major.minor.patch`；构建号 `major*10000 + minor*100 + patch` | `1.0.0` / `10000`（Web/Android/iOS/Desktop 四端锚定） | ✅ |
| 默认分支 / 标签 | `main`；发布标签 `vX.Y.Z`（附 `v*` 触发） | `main` / `v*` | ✅ |

`scripts/init-template.mjs` 参数约束（与《开发标准》对齐）：

- `--app-name`：显示名，≤ 40 字符，禁控制字符、引号、反斜杠、`< > &`；
- `--app-id`：小写反向域名（推荐 `com.yyc3.{product}`）；
- `--package-name`：**必须 `yyc3-` 前缀 + kebab-case**（如 `yyc3-nebula`），同步派生的 Cargo crate 为 `{package-name}-desktop`、`VERSION_ANCHOR.project` 同名；
- `--domain`：合法小写域名（推荐 `{product}.yyc3.cn`）；
- `--repository`：仅字母/数字/`._-`。

## 六、全端目录与工程命名矩阵

### 6.1 顶层目录

| 目录/文件 | 命名规范 | 用途 |
| --------- | -------- | ---- |
| `src/` | kebab/固定目录名 | 唯一业务源码 |
| `public/` | kebab-case 资产；`yyc3-icons/` 唯一 Logo 源 | Web/PWA 静态资产与全端图资源 |
| `android/` | 固定平台目录 | Capacitor 8 Android 壳（模式 B） |
| `ios/` | 固定平台目录 + `App/` 目标名 | Capacitor 8 SPM iOS 壳（模式 B） |
| `src-tauri/` | kebab-case 固定目录 | Tauri 2 桌面壳（`Cargo.toml`、`tauri.conf.json`、`capabilities/`、`icons/`） |
| `templates/` | 固定目录；文件 kebab-case | 模板库目录（`library.json`、`culture.json`） |
| `scripts/` | kebab-case `.mjs` / `.sh` | 模板与质量脚本 |
| `tests/` | `*.test.ts`（单测）；`tests/browser/*.spec.ts`（浏览器） | 单测与 Playwright |
| `docs/` | 见 §九 | 项目与团队文档 |
| `.github/workflows/` | kebab-case `*.yml` | CI/CD 工作流 |

### 6.2 五端工程标识映射

| 维度 | Web | PWA | Android | iOS | Desktop（Tauri 2） |
| ---- | --- | --- | ---- | ---- | ------------------ |
| 工程入口 | `index.html` / `vite.config.ts` | `dist/manifest.webmanifest` + `src/sw.js` | `android/` + `capacitor.config.ts` | `ios/App/App.xcodeproj` + `ios/App/CapApp-SPM/` | `src-tauri/` |
| 产品/显示名 | `siteConfiguration.title`（`{Brand} — 你的个人声音空间`） | manifest `name`（`{Brand} — 本地音乐播放器`）、`short_name`（`{Brand}`） | `app_name` / `title_activity_main` = `MoYu` | `CFBundleDisplayName` = `MoYu` | `productName` / 窗口 `title` = `MoYu` |
| 工程包标识 | — | `start_url`/`scope` = `.`；`theme_color`/`background_color` = `#0c1017` | namespace/applicationId = `com.yyc3.music`；`MainActivity` 路径 = `com/yyc3/music/MainActivity.java` | `PRODUCT_BUNDLE_IDENTIFIER` = `com.yyc3.music`；scheme = `App`；target = `App` | `identifier` = `com.yyc3.music`；窗口 `label` = `main`；crate = `moyu-desktop`（豁免登记） |
| 版本/构建 | `package.json.version` = `1.0.0` | 同左 | `versionName=1.0.0` / `versionCode=10000` | `MARKETING_VERSION=1.0.0` / `CURRENT_PROJECT_VERSION=10000` | `version=1.0.0`（`Cargo.toml`/`tauri.conf.json`） |
| 图标命名 | `yyc3-icons/favicon/favicon-{16,32,48,96}.png`、`favicon.ico` | `pwa-192.png`、`pwa-512.png`、`pwa-maskable-512.png` | `mipmap-*/ic_launcher.png`（不透明 legacy）、`ic_launcher_round.png`、`ic_launcher_foreground.png`、`ic_launcher_monochrome.png` + `mipmap-anydpi-v26/v33` | `Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png`（1024 RGB）+ `Splash.imageset/splash-2732x2732*.png` | `icons/{32x32.png,64x64.png,128x128.png,128x128@2x.png,icon.icns,icon.ico}` |
| 构建命令 | `pnpm run build` | `pnpm run build` | `pnpm run android:debug` / `android:release` | `pnpm run ios:sync` / `ios:debug` / `ios:release` | `pnpm run desktop:dev` / `desktop:debug` / `desktop:build` |
| 工作流 | `deploy-pages.yml` | `deploy-pages.yml` | `android-apk.yml` | `ios-build.yml` | `desktop-build.yml` |
| 产物路径 | `dist/` | `dist/{manifest.webmanifest,sw.js,offline.html}` | `android/app/build/outputs/apk/debug/MoYu-v1.0.0-debug.apk`（pattern `{artifactSlug}-v{versionName}-{buildType}[-unsigned].apk`） | `ios/build/Build/Products/{Debug-iphonesimulator,Release-iphoneos}/App.app` | `src-tauri/target/{debug,release}/bundle/` |

**命名规则**：

- 图标文件按“平台-尺寸/用途”命名，禁止跨平台混用源图（详见[品牌 Logo 规范](./YYC3-音乐播放器-品牌-全端Logo资产引用规范.md)）；
- 原生工程的手工改动只允许在平台标准文件内进行，禁止另建同名变体（如 `Android/`、`iOS/`、`src-tauri-2/`）；
- 所有模式 B 壳工程禁止出现远程 `server.url` 配置。

### 6.3 Android 图标设计与 APK 命名（MoYu（沫语）升级）

**APK 产物命名（强制）**：

```text
{artifactSlug}-v{versionName}-{buildType}[-unsigned].apk
```

| 构建类型 | 文件名示例（当前） | 说明 |
| -------- | ------------------ | ---- |
| Debug | `MoYu-v1.0.0-debug.apk` | `artifactSlug` 取产品 ASCII 品牌 `MoYu`（`android/app/build.gradle` `def artifactSlug`） |
| Release（无签名材料） | `MoYu-v1.0.0-release-unsigned.apk` | 未配置 `keystore.properties` 自动追加 `-unsigned`，禁止直接分发 |
| Release（已签名） | `MoYu-v1.0.0-release.apk` | 配置签名后自动去掉 `-unsigned` |
| CI artifact | `MoYu-debug-apk` / `MoYu-release-apk` | `android-apk.yml` 产物归档名；文件本身保留版本化命名 |

- 下游项目 `init-template` 会同步改写 `artifactSlug`（ASCII 品牌优先，否则用 `packageName` 去 `yyc3-` 前缀）与 `template.manifest.json` 的 `targets.android.output`；
- 禁止发布仍使用 `app-debug.apk` / `app-release-unsigned.apk` 这类无品牌默认文件名的产物。

**图标设计规范（四层 + 启动图，源图唯一）**：

| 层级 | 文件/命名 | 规格 | 设计要点 |
| ---- | --------- | ---- | -------- |
| 源图 | `public/yyc3-icons/ios/AppIcon.appiconset/Icon-App-1024x1024@1x.png` | 1024×1024 透明底品牌标 | 全端图标唯一源，不得外链或手绘替代 |
| Android legacy | `mipmap-{mdpi..xxxhdpi}/ic_launcher.png` | 48/72/96/144/192，**不透明 RGB** | `#0C1017` 深色画布 + 径向光晕 + 双声波环（沫语“声波之沫”意象）+ 白色品牌标 |
| Android round | `mipmap-*/ic_launcher_round.png` | 同尺寸，RGBA 圆形裁切 | 与 legacy 同源；透明四角 |
| Android adaptive foreground | `mipmap-*/ic_launcher_foreground.png` | 108/162/216/324/432，RGBA | 透明画布；Logo 与光环收敛在 66dp 安全区内（logo 约 50% 画布），避免启动器裁切 |
| Android monochrome（API 33+） | `mipmap-*/ic_launcher_monochrome.png` + `mipmap-anydpi-v33/ic_launcher*.xml` | 同 adaptive 尺寸，RGBA 白色剪影 | 支持主题图标着色；与 v26 adaptive 并存 |
| Android 启动图 | `drawable*/splash.png`（11 个尺寸） | 不透明 RGB，保持原尺寸 | 全量替换默认 Capacitor 蓝色启动图；`#0C1017` + 声波光环 + 居中品牌标 |
| iOS AppIcon | `ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png` | 1024×1024 RGB 无 alpha | 与 Android legacy 同一 v2 视觉（深色 + 光环 + 标） |
| iOS / Desktop 启动/图标 | `ios/.../Splash.imageset/*`、`src-tauri/icons/*` | 2732 Splash；PNG/ICNS/ICO | 由 v2 AppIcon 派生（`tauri icon` 重新生成并移除多余移动端子目录） |

> 说明：`public/yyc3-icons/*` 全端源库保留于仓库作为品牌溯源；Android/iOS/Desktop/PWA/Apple-Touch 运行期图标均为 v2 派生设计（含深色画布/光环/安全区/单色层），不再与源 PNG 逐字节相等，`template:verify` 改为校验各层尺寸/色彩类型/真实 PNG 与引用路径。构建期由 `scripts/runtime-public.mjs` 仅复制运行期正确 Logo（favicon + `pwa-192/512.png` + `pwa-maskable-512.png` + `apple-touch-icon.png` + 站点必需文件），不把跨平台源库或 README 展示图带入 `dist`/APK；Android Release 启用 R8 + `shrinkResources` 优化体积。

## 七、源码文件与代码标识命名

| 类别 | 规范 | 本仓示例 | 状态 |
| ---- | ---- | -------- | ---- |
| 页面组件 | PascalCase `*.tsx` | `src/pages/Home.tsx`、`Library.tsx`、`Stats.tsx` | ✅ |
| 共享组件 | PascalCase `*.tsx` | `Navigation.tsx`、`TrackList.tsx`、`ImportDialog.tsx` | ✅（`ui.tsx` 历史例外，§十二） |
| Hook | camelCase `use*.ts` | `src/components/useScrub.ts`、`src/state.tsx#useMoYu` | ✅（`useMoYu` 内部标识符冻结，§十二） |
| 工具/领域模块 | camelCase `*.ts` | `playback.ts`、`storage.ts`、`recommendations.ts` | ✅ |
| 类型/模型 | 接口 PascalCase；类型别名 PascalCase | `Track`、`Playlist`、`MoYuDB` | ✅（`MoYuDB` 历史标识符） |
| 样式 | kebab-case `.css`；CSS 变量 `--kebab-case` | `src/index.css`、`--bg`、`--safe-area-top` | ✅ |
| 配置 | kebab-case | `vite.config.ts`、`vite.config.lib.ts`、`vitest.config.ts`、`playwright.config.ts`、`capacitor.config.ts` | ✅ |
| 脚本 | kebab-case `.mjs` | `init-template.mjs`、`verify-template.mjs`、`template-info.mjs`、`update-coverage-badge.mjs` | ✅ |
| 单测/浏览器测试 | `{module}.test.ts`；`{flow}.spec.ts` | `tests/native-bridge.test.ts`、`tests/platform-config.test.ts`、`tests/browser/offline-pwa.spec.ts` | ✅ |
| 原生桥接导出 | 语义化 camelCase；平台枚举小写 | `getNativePlatform`、`isNativeApp`、`isDesktopApp`、`isEmbeddedShell`、`initNativeShell`、`syncNativeChrome`；`"android"｜"ios"｜"desktop"｜"web"` | ✅ |
| CLI 选项 | kebab-case `--flag-name`；JS 字段 camelCase | `--app-name` → `appName`；`--dry-run` → `dryRun` | ✅ |
| 测试/构建环境变量 | 产品前缀 SCREAMING_SNAKE：`MOYU_*`；通用环境变量 `PORT`/`CI` 例外 | `MOYU_TEST_URL`、`MOYU_PWA_TEST` | ✅（`FIGMA_*` 历史兼容，§十二） |

- 组件名与文件名一致；默认导出组件使用 default export（与 `AGENTS.md` 一致）；
- 禁止拼音缩写、无意义序号、`test2`/`final` 等临时命名进入 `main`；
- 数据层与 UI 层按《开发标准》§3.6 双标准：前端 UI/TS 标识 camelCase/PascalCase，IndexedDB 幂等键与持久化字段需保持既有兼容。

### 7.1 持久化与运行时标识（兼容冻结）

| 标识 | 当前值 | 规则 |
| ---- | ------ | ---- |
| IndexedDB 数据库 | `aura` | **永久冻结**，改名即丢失存量用户媒体库 |
| IndexedDB 对象仓 | `tracks`、`sources`、`playlists`、`events`、`settings`、`artwork`、`recommendationProfiles`、`recommendationFeedback` | 新增仓使用 camelCase；旧仓不改名 |
| Service Worker 缓存 | `moyu-shell-{hash}`；清理遗留 `aura-shell-*` | 产品前缀 + 内容哈希；版本变化自动清理旧缓存 |
| 内部广播/事件 | `BroadcastChannel("moyu-library")`、`CustomEvent("moyu-artwork-changed")` | 产品前缀 kebab-case；跨端同版本一致 |
| i18n 持久化键 | `yyc3.i18n.locale` | 组织命名空间点分小写；由 `@yyc3/i18n-core/browser` 管理 |
| 模板生成标识占位 | `MoYu`（独立词）、`com.yyc3.music`、`yyc3-music-player-app`、`my-music.yyc3.cn` | `init-template` 精确替换；标识符 `useMoYu`/`MoYuDB` 保留 |

## 八、工作流、版本与发布命名

| 对象 | 规则 | 当前值 |
| ---- | ---- | ------ |
| 工作流文件 | kebab-case 动词/端名：`{scope}.yml` | `ci.yml`、`deploy-pages.yml`、`android-apk.yml`、`ios-build.yml`、`desktop-build.yml` |
| Job 名称 | 端/用途 + 中文动作（可读性优先） | `Capacitor 模式 B · APK 构建`、`Capacitor iOS · SPM · 模拟器与设备构建`、`Tauri 2 · ${{ matrix.os }}` |
| 触发标签 | `vX.Y.Z`（`tags: ["v*"]`） | `v*` |
| 版本锚点字段 | `web.version`；`android.versionName/versionCode`；`ios.bundleId/versionName/build`；`desktop.identifier/versionName/build` | 见 `VERSION_ANCHOR.yaml` |
| 构建产物命名 | APK 使用品牌命名：`{artifactSlug}-v{versionName}-{buildType}[-unsigned].apk`（当前 `MoYu-v1.0.0-debug.apk` / `MoYu-v1.0.0-release-unsigned.apk`）；CI artifact `MoYu-debug-apk` / `MoYu-release-apk`；iOS：`App.app`；Desktop：`MoYu.app` + `target/.../bundle/*`；Web：`dist/` | 命名门禁校验 |
| 版本台账 | 每次标签发布写入 `GITHUB_STEP_SUMMARY`（标签、commit、版本字段、产物 SHA/签名状态） | CI 内已实现 |
| 签名 Secrets | SCREAMING_SNAKE 语义前缀：`ANDROID_*`；Apple/Desktop 发布凭据按平台命名 | `ANDROID_KEYSTORE_BASE64` 等；禁止入库 |
| 提交信息 | Conventional Commits：`type(scope): 摘要` | `feat(multiplatform): ...`、`fix(template): ...`、`docs(report): ...` |
| 状态枚举（文档 frontmatter） | `draft / review / stable / deprecated / archived` | 现有文档均为 `stable` |

## 九、文档命名与元数据规范

### 9.1 文档命名模式

| 类型 | 规则 | 本仓示例 |
| ---- | ---- | -------- |
| 项目标准/指南/报告主文档 | `YYC3-音乐播放器-{功能}-{描述}.md`（继承项目前缀约定；ASCII `YYC3`） | `YYC3-音乐播放器-运维手册.md`、`YYC3-音乐播放器-模板库-多端模板矩阵.md` |
| 文档总索引 | `docs/README.md` | 固定名 |
| 治理/审计报告 | `docs/reports/YYYY-MM-DD-{主题}.md` | `2026-12-24-多端生产落地-iOS与桌面端及模板库报告.md` |
| 历史会话日志 | `docs/logs/YYYY-MM-DD-{repo}-{主题}.md`（历史既有小写 `yyc3` 归档豁免） | `2026-12-18-yyc3-music-player-app-试点审查-会话日志.md` |
| 设计指导 | `docs/YYC3-音乐播放器-设计指导/{序号}-{主题}.md` + `README.md` | `01-套件接入.md`、`04-视觉语言.md` |
| 全链路提示词闭环 | `docs/YYC3-音乐播放器-全链路提示词闭环/{00–08}-{阶段}-{主题}.md` + `README.md` | `00-总纲-闭环模型与提示词范式.md`、`05-阶段-多端封装与安装包生产.md` |
| 外部标规指针存根 | `docs/YYC3-团队通用-标规文档/README.md` | 仅存指针，不复制 SSOT 正文 |

**禁止**：文件名含空格、全角符号、`YYC³` 上标、`final`/`new`/`v2` 等临时词；同一文档出现两个并存版本（应走变更历史）。

### 9.2 Frontmatter 与标尾（强制）

- 13 个必填字段顺序固定：`file`、`title`、`description`、`author`、`version`、`created`、`updated`、`status`、`tags`、`category`、`language`、`audience`、`complexity`；扩展字段追加其后；
- `file` = 磁盘文件名；`title` = 正文 H1；`author` = `YYC³ Team <admin@0379.email>`；日期 `YYYY-MM-DD`；`version` `vX.Y.Z`；`tags` 必须是合法 YAML 流式序列（禁止 `[a],[b]`）；
- 正文顶部必须带 YYC³ 标头（品牌 + 中英文双标语）；末尾必须带品牌标尾（`<p align="center">...`）与「变更历史」表格；
- 相对 `.md` 链接必须可达；`template:verify` 对 `docs/**/*.md` 全量强制校验上述规则。

## 十、模板库命名规范（Template Library）

| 对象 | 规则 | 当前值 |
| ---- | ---- | ------ |
| 模板库 ID | kebab-case `yyc3-{scope}-library` | `yyc3-multiplatform-production-library`（`templates/library.json#libraryId`） |
| Canonical 模板 ID | kebab-case `yyc3-{scope}-template` | `yyc3-multiplatform-production-template`（`templateId`/`canonicalTemplate.templateId`） |
| 平台键 | 小写单数：`web/pwa/android/ios/desktop` | `templates/library.json#platforms` 五键齐全 |
| 平台 ID | kebab-case `{platform}-{stack}` | `web-static`、`pwa-workbox-inject-manifest`、`android-capacitor-mode-b`、`ios-capacitor-spm`、`desktop-tauri` |
| 预设键 | kebab-case `{scope}` | `full-multiplatform`、`web-pwa`、`mobile`、`desktop` |
| 能力键 | kebab-case 动/名短语 | `mode-b-local-bundle`、`swift-package-manager`、`core-default-capability-only` |
| 变量键 / CLI | camelCase JSON 键；kebab-case CLI | `appName` ↔ `--app-name`、`appId` ↔ `--app-id`、`packageName` ↔ `--package-name`、`domain` ↔ `--domain`、`repository` ↔ `--repository` |
| 脚本命令 | `template:{verb}` | `template:info`、`template:init`、`template:verify` |
| 模板库文档键 | camelCase 语义键 | `manual`、`libraryMatrix`、`platformDesign`、`promptLoop`、`logoSpec`、`opsManual`、`installerManual`、`namingGuide`、`culturePlan` |
| 文化要素包 | kebab-case 文件 + `yyc3-culture-kit` | `templates/culture.json` |
| Hub 模板条目 | `YYC3-Template-{Type}` | `YYC3-Template-MultiPlatform（MoYu 五端生产包模板库）` |

**模板初始化约束**：

- `init-template.mjs` 必须同步改写：`package.json.name`、`VERSION_ANCHOR.project`、`capacitor.config.ts`（appId/appName）、Android `build.gradle`/`strings.xml`/`MainActivity` 路径、iOS `project.pbxproj`（`PRODUCT_BUNDLE_IDENTIFIER`）/`Info.plist`（`CFBundleDisplayName`）、`src-tauri/tauri.conf.json`（`productName`/`identifier`/窗口标题）、`src-tauri/Cargo.toml`（crate 名 `{packageName}-desktop`/版本/描述）、`template.manifest.json`、部署域名（`public/CNAME`/workflows/README）；
- `packageName` 必须 `yyc3-` 前缀；下游项目若需裁剪端，需同步更新 `templates/library.json`、`template.manifest.json`、工作流与文档，保持 `template:verify` 通过。

## 十一、命名评审与自动化门禁

| 门禁 | 覆盖 | 命令 |
| ---- | ---- | ---- |
| `template:verify` | 模板库五端/预设/变量/文档键 kebab 校验、品牌/版本/包标识四端一致、文档命名与 frontmatter、工作流 kebab 命名、ASCII 路径禁 `YYC³`、命名与文化文档存在 | `pnpm run template:verify` |
| 单元契约测试 | 平台配置与模板库一致性（含新文档键） | `pnpm run test` |
| 文档合规 | 31+ 篇 docs frontmatter / 标头标尾 / 变更历史 / 相对链接 | `template:verify` §8 |
| AI/Hub 同步 | `templates/culture.json` 标语与 `标头标尾` 一致；Hub 模板条目命名 | 人工 + 脚本辅助 |

评审动作：新增端/改名时，必须提交「命名影响面清单」（仓库/包/ID/域/工作流/文档/测试/模板库/Hub）→ 更新唯一事实源 → 跑全量门禁 → 更新变更历史。

## 十二、本仓命名现状与豁免清单

### 12.1 现状确认（与规范一致）

- 包名 `yyc3-music-player-app`（`yyc3-` + kebab）✅
- 应用 ID `com.yyc3.music` 在 Android（namespace/applicationId）、iOS（bundle id）、Desktop（identifier）、模板清单四处一致 ✅
- 产品显示名 `MoYu` 在 Android `strings.xml`、iOS `Info.plist`、Tauri `productName`/窗口标题、Capacitor config、Vite manifest 一致 ✅
- 五端版本锚点 `1.0.0` / `10000` 与 `package.json`、构建配置一致 ✅
- 工作流文件名、脚本文件名、组件/页面/Hook/样式命名符合规范 ✅
- 中文品牌名统一为 **MoYu（沫语）**（文化包/本规范/文化规划无旧写残留）✅
- APK 产物品牌化命名 `MoYu-v1.0.0-debug.apk` / `MoYu-v1.0.0-release-unsigned.apk`（Gradle + CI + manifest/library 一致）✅
- Android 四层图标 + 11 张品牌启动图 + v2 iOS/Desktop 图标已落地 ✅
- 全量 docs（含模板库/命名/文化文档）通过 frontmatter/标头标尾/变更历史/链接校验 ✅

### 12.2 豁免登记（不得随意改名）

| 标识/路径 | 当前值 | 豁免原因 | 退出条件 |
| --------- | ------ | -------- | -------- |
| IndexedDB 库名 | `aura` | 历史品牌持久化兼容，改名即丢失存量用户媒体库 | 永不退出（除非提供显式数据迁移方案） |
| 内部标识符 | `useMoYu`、`MoYuDB`、`moyu` 局部变量 | 源码 API 与历史测试契约；`init-template` 独立词替换有意保留 | 大版本重构时统一提供兼容层 |
| 组件聚合文件 | `src/components/ui.tsx` | 套件原语历史入口，被公开 API 与文档引用 | 可计划迁为 `ui/Primitives.tsx` 并保留 re-export |
| 历史域 | `my-music.yyc3.cn` | 已配置 GitHub Pages/证书/DNS 与线上健康检查，改名有外链断链风险 | 新项目使用 `{product}.yyc3.cn`；本仓如需迁移先做 301 |
| 桌面 crate/二进制 | `moyu-desktop` | 与已产出 `MoYu.app` 可执行名、构建报告与本地冒烟证据绑定；新项目由 `init-template` 生成 `{packageName}-desktop`（`yyc3-*` 合规） | 下个桌面大版本统一为 `yyc3-music-player-app-desktop` 并重建产物 |
| 历史日志/报告小写 `yyc3` 前缀 | `docs/logs/`、`docs/reports/2026-12-18-*` | 审计归档保持原貌（《命名规范》豁免清单归档原则） | 不追溯改名 |
| 项目文档中文前缀 | `YYC3-音乐播放器-*.md` | 项目既有命名约定，已被全仓链接与 Hub 引用 | 新模板可保持 `YYC3-{功能}-{描述}.md` 或项目前缀二选一并全仓一致 |
| 外部工具兼容变量 | `FIGMA_PUBLIC_URL`、`FIGMA_DEV_SERVER_HOST`、`FIGMA_EID` | Figma Make/CI 环境兼容残留；不影响业务命名 | 移除 Figma Make 兼容构建钩子时同步清理 |
| 构建指纹/临时目录 | `coverage/`、`dist/`、`dist-lib/`、`ios/build/`、`src-tauri/target/` | 平台工具默认输出目录，已 gitignore | 由各工具约定管理 |

## 十三、新项目命名清单（复制即用）

```text
[ ] 仓库名：YYC3-{Project}-APP（或平台约定名，ASCII）
[ ] npm 包名：yyc3-{slug}
[ ] 应用 ID：com.yyc3.{product}
[ ] 域名：{product}.yyc3.cn（历史域走豁免登记）
[ ] 显示名：{Brand}（中文/英文均长度可控、无引号尖括号）
[ ] VERSION_ANCHOR：web/android/ios/desktop 四端 versionName=version，build=versionCode
[ ] 执行：node scripts/init-template.mjs --app-name ... --app-id ... --package-name yyc3-... --domain ...
[ ] 文档：README + docs/README + 全端设计/命名/文化/Logo/运维/模板手册
[ ] 运行：pnpm run template:info && pnpm run template:verify && pnpm run test
[ ] 更新 Hub 模板库与项目条目（YYC3-Template-{Type} / YYC3 项目命名）
```

相关文档：[YYC³ 文化带入规划](./YYC3-音乐播放器-YYC3文化带入规划.md) · [模板库多端矩阵](./YYC3-音乐播放器-模板库-多端模板矩阵.md) · [品牌 Logo 规范](./YYC3-音乐播放器-品牌-全端Logo资产引用规范.md) · [模板仓使用手册](./YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md)

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-24 | 初版：基于 YYC³ 团队标规 v3.2.0 命名规范与五端版本，建立全端命名矩阵、品牌写法、模板库命名、自动化门禁与豁免清单 | YYC³ Team |
| v1.0.1 | 2026-12-24 | 品牌中文名更正为 MoYu（沫语）；新增 Android APK 品牌命名（`{artifactSlug}-v{version}-{buildType}[-unsigned].apk`）与四层图标/启动图设计规范，同步 Gradle/CI/门禁 | YYC³ Team |
| v1.0.2 | 2026-12-24 | PWA/Apple-Touch 切换 v2 不透明派生图标；新增运行期 Logo 白名单与 Android Release R8/资源裁剪说明 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
