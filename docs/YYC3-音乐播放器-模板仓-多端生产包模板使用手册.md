---
file: YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md
title: YYC³ 音乐播放器 — 模板仓·多端生产包模板使用手册
description: 将本仓作为多端生产包项目模板的使用、初始化、校验、发布与升级手册
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-24
updated: 2026-12-24
status: stable
tags: [template, multi-platform, production, capacitor, pwa, github-pages, yyc3]
category: guide
language: zh-CN
audience: developers,devops,managers
complexity: intermediate
---

# YYC³ 音乐播放器 — 模板仓·多端生产包模板使用手册

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

## 一、定位与设计目标

本仓在完成 MoYu 生产交付后，沉淀为 **YYC³ 多端生产包项目模板仓**：

- **一套源码，五端产物**：React 19 + Vite 8 + Tailwind CSS 4 源码 → Web 静态包 / PWA / Capacitor 8 Android APK / Capacitor 8 SPM iOS App / Tauri 2 桌面应用（macOS/Windows/Linux）；
- **开箱即用的生产管线**：CI 质量门禁、覆盖率徽章校验、GitHub Pages 域名自动部署、Android/iOS/Desktop 标签发布；
- **模板库目录**：`templates/library.json` + `pnpm run template:info` 提供平台矩阵、能力清单、预设组合、变量与门禁；
- **可复用工程契约**：本地优先（零上传、IndexedDB 库名 `aura`）、严格 CSP、Capacitor 单桥接层（`src/native/bridge.ts`）、模式 B 安装包、版本锚点；
- **模板化工具链**：`scripts/init-template.mjs` 参数化初始化（品牌/包名/应用 ID/域名/仓库）、`scripts/verify-template.mjs` 模板体检；
- **全链路提示词闭环**：[`全链路提示词闭环/`](./YYC3-音乐播放器-全链路提示词闭环/README.md) 将 01–08 阶段方法、DoD、证据包与回灌机制随模板一起分发。

相关入口：

| 入口 | 路径 |
| ---- | ---- |
| 模板总说明（仓根） | [`TEMPLATE.md`](../TEMPLATE.md) |
| 模板库目录（机器可读） | [`templates/library.json`](../templates/library.json) · `pnpm run template:info` |
| 机器可读模板清单 | [`template.manifest.json`](../template.manifest.json) |
| 模板库多端矩阵文档 | [`YYC3-音乐播放器-模板库-多端模板矩阵.md`](./YYC3-音乐播放器-模板库-多端模板矩阵.md) |
| iOS 与桌面端设计规范 | [`YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md`](./YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md) |
| 全端命名指导规范 | [`YYC3-音乐播放器-全端命名指导规范.md`](./YYC3-音乐播放器-全端命名指导规范.md) |
| YYC³ 文化带入规划 | [`YYC3-音乐播放器-YYC3文化带入规划.md`](./YYC3-音乐播放器-YYC3文化带入规划.md) |
| 文化要素包（模板库） | [`templates/culture.json`](../templates/culture.json) |
| 文档总索引 | [`docs/README.md`](./README.md) |
| 全端 Logo 引用规范 | [`YYC3-音乐播放器-品牌-全端Logo资产引用规范.md`](./YYC3-音乐播放器-品牌-全端Logo资产引用规范.md) |
| 项目记录压缩与需求总结 | [`YYC3-音乐播放器-项目记录-压缩检索与需求总结.md`](./YYC3-音乐播放器-项目记录-压缩检索与需求总结.md) |

## 二、模板资产清单

| 类别 | 文件 / 目录 | 作用 |
| ---- | ----------- | ---- |
| 模板说明 | `TEMPLATE.md`、`template.manifest.json`、`templates/library.json`、`.oxfmtrc.json` | 人类可读说明 + 机器可读清单/模板库目录 + 格式化配置 |
| 初始化 | `scripts/init-template.mjs`（`pnpm run template:init`） | 参数化改写包名/应用名/Android/iOS/Desktop ID/域名/仓库/品牌显示名，支持 `--dry-run` |
| 模板库查看 | `scripts/template-info.mjs`（`pnpm run template:info`） | 打印五端矩阵、预设、变量（`--json` 机读） |
| 体检 | `scripts/verify-template.mjs`（`pnpm run template:verify`） | 校验模板完备性/模板库一致性、四端版本与品牌一致性、全端 Logo/原生资产规格、工作流门禁、安全边界、文档链接 |
| Web/PWA | `index.html`、`vite.config.ts`、`public/`、`src/sw.js` | favicon/Apple Touch、PWA manifest、离线壳、严格 CSP |
| Android | `android/`、`capacitor.config.ts`、`VERSION_ANCHOR.yaml`、`src/native/bridge.ts` | Capacitor 8 模式 B 壳工程、原生桥接、版本锚点 |
| iOS | `ios/App/App.xcodeproj`、`ios/App/CapApp-SPM/`、`ios/App/App/Assets.xcassets/` | Capacitor 8 SPM 工程、1024 不透明 AppIcon、2732 启动图、LaunchScreen、Info.plist |
| 桌面端 | `src-tauri/`（`Cargo.toml`、`tauri.conf.json`、`capabilities/`、`icons/`、`src/main.rs`） | Tauri 2 工程、最小权限 capability、严格 CSP+IPC、图标集 |
| 品牌资产 | `public/yyc3-icons/`、`public/pwa-*.png`、`ios/App/App/Assets.xcassets/`、`src-tauri/icons/` | 全端 Logo 唯一源与派生安全区/原生/桌面图标 |
| 工作流 | `.github/workflows/ci.yml`、`deploy-pages.yml`、`android-apk.yml`、`ios-build.yml`、`desktop-build.yml` | CI、Pages、APK、iOS、Desktop 发布 |
| 文档 | `docs/README.md`、模板库矩阵、平台设计规范、设计指导、运维手册、安装包手册、品牌规范、提示词闭环 | 项目交付与迭代知识底座 |
| 历史记录 | `docs/logs/`、`docs/reports/`、`docs/YYC3-音乐播放器-FigmaMake-移除归档.md` | 模板来源项目的审计与归档（新项目可归档/移除） |

## 三、初始化新项目

### 3.1 准备仓库

```bash
# 方式 A：GitHub「Use this template」创建新仓库后克隆
git clone git@github.com:<org>/<new-repo>.git my-new-app
cd my-new-app

# 方式 B：本地复制模板（清理旧历史后重新初始化）
git clone <template-repo-url> my-new-app
cd my-new-app
rm -rf .git && git init -b main
```

> 模板仓状态：**Gitea 主源**（`yyc3/YYC3-Music-Player-APP`）已启用模板仓库（`template: true`），可直接「从模版创建」派生新仓；**GitHub 镜像**因包含 Git LFS 对象（`public/yyc3-icons`、启动图、gradle wrapper jar 等），GitHub 不支持含 LFS 内容的模板仓库（API 返回 422 `template LFS content is not supported`），未开启 Template repository，请直接克隆本仓或从 Gitea 主源派生。

### 3.2 执行初始化

先预览（不写入）：

```bash
node scripts/init-template.mjs \
  --app-name "星云笔记" \
  --app-id com.yyc3.nebula \
  --package-name yyc3-nebula \
  --domain nebula.yyc3.cn \
  --repository YYC3-Nebula \
  --dry-run
```

确认后去掉 `--dry-run` 执行（或 `pnpm run template:init -- --app-name ...`）：

| 参数 | 必填 | 校验规则 | 改写位置 |
| ---- | ---- | -------- | -------- |
| `--app-name` | 是 | ≤ 40 字符；不含控制字符、引号、反斜杠、`< > &` | `capacitor.config.ts`、`strings.xml`、`vite.config.ts`、`README.md`、`src/**/*.{ts,tsx,css}` 中独立 `MoYu` 字样、iOS `Info.plist`（`CFBundleDisplayName`）、`src-tauri/tauri.conf.json`（`productName`/窗口标题/描述）、Android APK `artifactSlug`（独立词替换 + ASCII 回退）、`template.manifest.json` |
| `--app-id` | 是 | 小写反向域名（如 `com.yyc3.nebula`） | `capacitor.config.ts`、`android/app/build.gradle`、`strings.xml`、`MainActivity.java` 包声明与目录迁移、iOS `project.pbxproj`（`PRODUCT_BUNDLE_IDENTIFIER`）、`src-tauri/tauri.conf.json`（`identifier`）、`VERSION_ANCHOR.yaml`（android/ios/desktop）、`README.md`、`template.manifest.json` |
| `--package-name` | 是 | `yyc3-` 前缀 kebab-case 包名（如 `yyc3-nebula`） | `package.json` 的 `name`、`VERSION_ANCHOR.yaml` 的 `project`、`src-tauri/Cargo.toml`（crate 包名派生前缀）、`template.manifest.json` |
| `--domain` | 是 | 合法域名（转小写） | `public/CNAME`、`.github/workflows/ci.yml`、`.github/workflows/deploy-pages.yml`、`README.md`、`template.manifest.json` |
| `--repository` | 否 | 仅字母/数字/`._-` | `README.md` 仓库名引用、`template.manifest.json` 的 `brand.repository` |
| `--dry-run` | 否 | 只打印计划变更，不落盘 | — |
| `-h, --help` | 否 | 打印用法 | — |

初始化脚本的保守替换规则：

- **保留内部标识符**：`useMoYu`、`MoYuDB`、`moyu` 等代码标识符不被改写；
- **保留数据兼容名**：`src/storage.ts` 的 IndexedDB 库名 `aura` 不变（改库名会丢失既有用户数据）；
- **不触碰**：`docs/` 中的历史记录/报告与提示词方法论文档（由团队按需重命名归档，见 §六）；
- **不执行**：git 操作、网络操作、签名配置、远程设置。

### 3.3 初始化后自检

```bash
pnpm install
pnpm run format:check
pnpm run template:info
pnpm run template:verify
pnpm exec tsc --noEmit
pnpm run test:coverage
pnpm run build
pnpm run build:lib
# 可选原生端（按需）
# pnpm run ios:debug && pnpm run ios:release
# pnpm run desktop:debug
```

`template:verify` 应输出 `PASS`；如替换了新品牌名/包名后仍失败，按提示逐项修复（通常为 `README.md`/工作流/Android 包路径残留）。

## 四、模板体检（`pnpm run template:verify`）

`scripts/verify-template.mjs` 为只读脚本，任何 FAIL 退出码为 1，CI 的 `verify` job 已接入。检查维度：

1. **模板库与完备性**：`templates/library.json` 五端 ready/预设/变量/命令/文档索引与 `template.manifest.json` 一致；`TEMPLATE.md`、脚本、Android/iOS/Desktop 工程、五个工作流、运维/安装包/品牌/模板库/平台设计/模板手册、提示词闭环 00–08 齐全；无 `.figma/` 残留；
2. **四端版本锚点**：`package.json.version` = `VERSION_ANCHOR.web.version` = Android `versionName` = iOS `versionName` = Desktop `versionName`；`versionCode` = `major*10000 + minor*100 + patch` = iOS `build` = Desktop `build`；iOS `bundleId` / Desktop `identifier` = appId；
3. **品牌/包标识**：`package.json.name`、`VERSION_ANCHOR.project`、`capacitor.config.ts`、`build.gradle` namespace/applicationId、`strings.xml`、`MainActivity.java` 包路径、iOS `project.pbxproj`/`Info.plist`、`src-tauri/tauri.conf.json`/`Cargo.toml`、`public/CNAME`、manifest 域名互相一致；
4. **全端 Logo/原生资产**：`index.html`（favicon 16/32/ico + Apple Touch 180×180 v2 不透明）、PWA manifest（`pwa-192.png` / `pwa-512.png` / `pwa-maskable-512.png` v2 不透明）、`Navigation.tsx`（favicon 48×48）；运行期 public 白名单（`scripts/runtime-public.mjs`）仅打包正确端侧 Logo，跨平台源库不入 dist；Android 四层图标/11 张启动图 + 深色系统启动主题；Android Release 启用 R8 + `shrinkResources`；iOS AppIcon 1024×1024 不透明 RGB + Splash 2732×2732 + 深色 LaunchScreen；桌面图标 PNG/ICNS/ICO 魔数真实且非 LFS 指针；
5. **部署/工作流门禁**：`ci.yml`/`deploy-pages.yml` 含 `format:check`、`template:verify`、生产 PWA 浏览器测试；`android-apk.yml` 构建 debug+release 且 `secrets` 仅经 job `env`；`ios-build.yml`（macOS）执行 `ios:debug` + `ios:release`；`desktop-build.yml` 覆盖 macos/ubuntu/windows 执行 `desktop:build`；全部 checkout `lfs: true`、最小权限、超时、标签触发；
6. **工程不变量/安全边界**：IndexedDB `openDB<...>("aura")`；除 `src/native/bridge.ts` 外业务源码零直接 `@capacitor/*` 引用；业务代码零外部网络请求；Tauri CSP 严格同源+IPC、capabilities 仅 `core:default` 且无网络/fs/shell 插件；`.gitignore` 拦截 keystore/jks/p12/mobileprovision/ipa；工作区无签名材料；
7. **文档与测试门禁**：新增文档集链接可达；全量 docs（frontmatter/品牌标尾/变更历史/相对链接）通过；浏览器测试不依赖 dev-only 源路径；
8. **iOS/桌面运行时契约**：`src/native/bridge.ts` 探测 `__TAURI_INTERNALS__` → `desktop`，桌面端不加载 Capacitor 插件且跳过 Service Worker。

## 五、多端生产包与发布流程

### 5.1 本地构建矩阵

| 端 | 命令 | 产物 / 校验 |
| ---- | ---- | ----------- |
| Web/PWA | `pnpm run build` | `dist/`；校验 `dist/CNAME`、`dist/manifest.webmanifest` 图标、`dist/index.html` favicon/品牌 |
| 库模式 | `pnpm run build:lib` | `dist-lib/` + 类型声明 |
| Android 同步 | `pnpm cap:sync` | `vite build` + `cap sync android`（模式 B 静态资源打入） |
| Android Debug | `pnpm android:debug` | `android/app/build/outputs/apk/debug/MoYu-v1.0.0-debug.apk`（`{artifactSlug}-v{version}-{buildType}[-unsigned].apk`） |
| Android Release | `pnpm android:release` | 无签名时 `MoYu-v1.0.0-release-unsigned.apk`；签名后 `MoYu-v1.0.0-release.apk` |
| iOS 同步/Debug/Release | `pnpm run ios:sync` / `ios:debug` / `ios:release` | `ios/build/Build/Products/{Debug-iphonesimulator,Release-iphoneos}/App.app`（SPM，无 CocoaPods；Xcode 26+ 必需） |
| Desktop Debug | `pnpm run desktop:debug` | `src-tauri/target/debug/bundle/macos/MoYu.app`（Tauri 2；冒烟构建） |
| Desktop Build | `pnpm run desktop:build` | `src-tauri/target/release/bundle/`（macOS/Linux/Windows bundle） |

本地 Android 环境基线（详见 [`运维手册`](./YYC3-音乐播放器-运维手册.md)）：JDK 21、Android SDK platform 36 / build-tools 36.0.0、Gradle wrapper 8.14.3（网络受限时预置腾讯镜像）。
iOS 基线：macOS + Xcode 26+（本机 Xcode 27.3 实测）；SPM 依赖 `capacitor-swift-pm` 8.7.2（无需 CocoaPods）。
桌面端基线：Rust 1.77+ / Cargo、Node 22、pnpm 10；Linux 需 WebKitGTK 4.1 开发包。
完整设计与证据见 [`多端平台设计规范（iOS 与桌面端）`](./YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md)。

### 5.2 CI/CD 工作流

| 工作流 | 触发 | 流程 |
| ---- | ---- | ---- |
| `ci.yml` | push/PR `main`、手动 | format:check → tsc → test:coverage → 徽章校验 → build → CNAME 校验 → build:lib → **template:verify** → 上传 dist artifact；并行 browser-test（Chromium + Playwright） |
| `deploy-pages.yml` | push `main`、手动 | 同质量门禁 → 构建 → 读取 manifest 校验 CNAME/PWA/品牌 → configure-pages → upload-pages-artifact → deploy-pages → verify-online（探测 `/`、`/CNAME`、`/manifest.webmanifest`、`/offline.html`、`/pwa-192.png`、`/pwa-512.png`、`/apple-touch-icon.png`、favicon 与 PNG 魔数，且首页含品牌名） |
| `android-apk.yml` | `v*` 标签、手动 | 构建 debug + release APK；签名从 Secrets 注入 job `env`，产物与版本台账上传 artifact |
| `ios-build.yml` | `v*` 标签、手动 | macOS runner：`template:verify` → `ios:debug`（模拟器）→ `ios:release`（无签名设备）→ 归档 `App.app` + 版本台账 |
| `desktop-build.yml` | `v*` 标签、手动 | 矩阵 `macos-latest` / `ubuntu-22.04` / `windows-latest`：`template:verify` → `desktop:build` → 归档 `src-tauri/target/release/bundle/` |

> **Git LFS 必读**：本仓图标、启动图、gradle wrapper jar 由 Git LFS 跟踪。所有 workflow 的 `actions/checkout` 必须启用 `lfs: true`；本地首次克隆/构建需 `git lfs pull`。否则 `public/` 与 `android/` 中的 PNG 会落成 130 字节的 LFS 指针文本，线上状态码仍为 200 但图片实际损坏。`template:verify` 会校验图标真实内容与 PNG 魔数，`deploy-pages.yml` 线上探测会校验 `89504e47` PNG 魔数。

新仓库启用必做设置：

1. **GitHub Pages**：Settings → Pages → Source = **GitHub Actions**，Custom domain = 新域名（DNS 将域名 CNAME 指向 `<org>.github.io`）；
2. **远程拓扑**：`origin` = Gitea 主源、`github` = GitHub 镜像；推送纪律 `git push origin main && git push github main`；
3. **Android 签名 Secrets**（仅发布签名包时需要）：`ANDROID_KEYSTORE_BASE64`、`ANDROID_KEYSTORE_PASSWORD`、`ANDROID_KEY_ALIAS`、`ANDROID_KEY_PASSWORD`；
4. **分支/标签**：`main` 受保护；发版打 `vX.Y.Z` 标签并同步 `VERSION_ANCHOR.yaml` 与 `android/app/build.gradle`。

## 六、新项目收尾清单（人工确认项）

- [ ] **README 与 docs 重命名**：`docs/YYC3-音乐播放器-*` 前缀可按新项目命名规范调整（保留团队标规与提示词方法论），并在 `docs/README.md` 更新索引；
- [ ] **历史记录处理**：`docs/logs/`、`docs/reports/`、`docs/YYC3-音乐播放器-FigmaMake-移除归档.md` 标注为来源模板历史或归档清理；
- [ ] **品牌视觉**：`public/yyc3-icons/` 更新为新品牌全端资产（保持 favicon/ios/android/macos/windows/tvos/watchos 源库目录约定），运行 `python3 scripts/generate-brand-icons.py` 重派 Android 四层图标/11 启动图/iOS AppIcon+Splash/`pwa-192.png`/`pwa-512.png`/`pwa-maskable-512.png`/`apple-touch-icon.png`（v2 不透明），桌面图标用 `tauri icon` 重生；更新 `brand.svg` / `src/about.ts` 文案；
- [ ] **功能与文案**：按需求替换页面、领域模型、IndexedDB schema（若改库名须评估数据迁移）；
- [ ] **域名与远程**：`public/CNAME`、Pages 自定义域名、Gitea/GitHub 远程、README 徽章链接；
- [ ] **提示词闭环**：按 [`全链路提示词闭环/README.md`](./YYC3-音乐播放器-全链路提示词闭环/README.md) 从 01 阶段开始驱动需求与验收；
- [ ] **最终门禁**：`pnpm run template:verify` + tsc + test:coverage + build + build:lib（+ 可用时 test:browser / Android 实测）全绿后，再双推与打标签。

## 七、iOS 与桌面端实现（已落地，五端全 ready）

| 端 | 工程与框架 | 关键设计 | 构建/测试 |
| ---- | ---------- | -------- | --------- |
| **iOS** | `ios/App/App.xcodeproj` + `ios/App/CapApp-SPM/Package.swift`（Capacitor 8.7 SPM，iOS 15.0+） | 模式 B 本地静态包；Bundle ID `com.yyc3.music`；`Info.plist` 显示名 + `zh_CN` + 出口合规；1024 不透明 RGB AppIcon + 2732 深色启动图 + 深色 LaunchScreen；SPM 无 CocoaPods；`isEmbeddedShell()` 跳过 SW | `pnpm run ios:sync` → `ios:debug`（模拟器）+ `ios:release`（无签名设备）；`ios-build.yml` |
| **Desktop** | `src-tauri/`（Tauri 2，Rust；macOS/Windows/Linux） | 复用 `dist`；窗口 1280×860 / 最小 960×640；CSP 严格同源 + IPC；capabilities 仅 `core:default`（无 fs/http/shell 插件）；`bridge.ts` 探测 `__TAURI_INTERNALS__` → `desktop` 且 Capacitor 插件 no-op；`src-tauri/icons/` 品牌图标集 | `pnpm run desktop:debug` / `desktop:build`；`desktop-build.yml` |

扩展/裁剪原则：**桥接边界不变**（原生能力仅经 `src/native/bridge.ts`）、**本地优先不变**（数据留在设备本地、零外部网络请求）、**版本锚点先更新再发版**、**签名凭据零入库**。
下游项目若仅需部分端，可参考模板库预设（`web-pwa` / `mobile` / `desktop`）裁剪对应原生目录与工作流，并同步更新 `templates/library.json` 与 `template.manifest.json`（`template:verify` 会按声明校验）。

## 八、常见问题（FAQ）

| 问题 | 处置 |
| ---- | ---- |
| 初始化后 `template:verify` 报 MainActivity 路径不一致 | 确认 `--app-id` 为合法小写反向域名；重跑初始化脚本会幂等迁移；或手动移动 `android/app/src/main/java/<pkg>/MainActivity.java` 并更新 `package` 行 |
| 修改 `version` 后 CI 失败 | 同步更新 `VERSION_ANCHOR.yaml`（web.version、android.versionName、versionCode 按公式）与 `android/app/build.gradle` |
| 更新 Logo 后 CI 报图标规格/引用不一致 | 以 `public/yyc3-icons/ios/AppIcon.appiconset/Icon-App-1024x1024@1x.png` 为源运行 `python3 scripts/generate-brand-icons.py` 重派 Android 四层图标/启动图、iOS AppIcon/Splash、`pwa-192/512.png`、`pwa-maskable-512.png`、`apple-touch-icon.png`，桌面图标用 `pnpm exec tauri icon ... --output src-tauri/icons`；确认真实 PNG 非 LFS 指针并跑 `pnpm run template:verify`；详见 [Logo 规范](./YYC3-音乐播放器-品牌-全端Logo资产引用规范.md) |
| `pnpm format` 后 TypeScript 报错 / 格式校验失败 | oxfmt 已升级至 0.84.0（修复 0.2.0 分号 bug），配置见 `.oxfmtrc.json`；执行 `pnpm run format` 后跑 `pnpm run format:check` 与 `pnpm exec tsc --noEmit` 复验 |
| Android workflow 报 `Unrecognized named-value: 'secrets'` | Actions 不允许在 step `if:` 使用 `secrets` 上下文；将凭据放到 job 级 `env`，在 `if` 中判断 `env.XXX != ''` |
| Pages 部署成功但页面 404 | 首次部署有 1–2 分钟延迟；核对 Pages Source=GitHub Actions、Custom domain、DNS；`/public/CNAME` 为 404 属预期，正确路径是 `/CNAME` |
| 线上图片/图标 200 但显示破损，内容为 `version https://git-lfs.github.com/spec/v1` | checkout 未拉取 LFS：给所有 workflow checkout 加 `lfs: true`，本地执行 `git lfs pull`，重新构建部署；`template:verify` 会检测 PNG 魔数与 LFS 指针 |
| 模板初始化后旧文档仍出现 MoYu/旧域名 | 属预期（脚本不改历史文档/记录）；按 §六 手动重命名/归档/检索替换 |

## 九、模板版本与升级

- 模板版本记录于 `template.manifest.json` 的 `templateVersion`；初始化会在 manifest 写入 `initialized.fromTemplate` 与日期；
- 模板仓自身迭代规则：每次修复门禁/工作流/桥接/图标纪律后，同步更新 `verify-template.mjs` 校验项与 `TEMPLATE.md`/本手册变更历史，并在同仓运行 `template:verify` + 全门禁；
- 下游项目升级策略：以 `template.manifest.json` 与 `scripts/verify-template.mjs` 为契约，对比模板 diff 后手动合并关键修复（工作流、安全边界、桥接层、图标源），再跑 `template:verify` 回归。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-24 | 初版：模板仓多端生产包模板使用手册（初始化、体检、发布、收尾、升级） | YYC³ Team |
| v1.0.1 | 2026-12-24 | 生产闭环：oxfmt 0.84 配置/format:check 门禁、FAQ 与自检命令更新 | YYC³ Team |
| v1.0.2 | 2026-12-24 | 五端全 ready：iOS（Capacitor 8 SPM）与桌面端（Tauri 2）落地、模板库目录/预设/变量与门禁更新 | YYC³ Team |
| v1.0.3 | 2026-12-24 | MoYu（沫语）更正；APK 品牌命名（`artifactSlug`）与图标设计 v2 规范、init 同步与模板门禁更新 | YYC³ Team |
| v1.0.4 | 2026-12-24 | 同步运行期 Logo 资产过滤（runtime-public）、PWA/Apple-Touch v2 图标、Android Release R8/资源裁剪与 Pages 线上探测端点 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
