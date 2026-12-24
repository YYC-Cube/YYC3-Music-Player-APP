---
file: YYC3-音乐播放器-模板库-多端模板矩阵.md
title: YYC³ 音乐播放器 — 模板库·多端模板矩阵
description: 模板库完整规格 — 五端平台矩阵、能力清单、预设组合、初始化变量、门禁与验收
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-24
updated: 2026-12-24
status: stable
tags: [template, library, multiplatform, ios, desktop, tauri, capacitor]
category: guide
language: zh-CN
audience: developers,devops,managers
complexity: intermediate
---

# YYC³ 音乐播放器 — 模板库·多端模板矩阵

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

## 一、模板库定位（三层模型）

本仓不只是 MoYu 应用仓库，而是 **YYC³ 多端生产包模板库** 的规范模板（canonical template），由三层构成：

| 层 | 载体 | 职责 |
| -- | ---- | ---- |
| **模板目录层** | [`templates/library.json`](../templates/library.json)、`scripts/template-info.mjs` | 机器可读目录：平台矩阵、能力清单、预设组合、初始化变量、质量门禁、文档索引 |
| **模板资产层** | `src/`、`public/`、`android/`、`ios/`、`src-tauri/`、`.github/workflows/`、`docs/` | 可直接构建交付的生产级代码、原生壳工程、品牌资产、CI/CD、全链路提示词闭环 |
| **模板治理层** | `scripts/init-template.mjs`、`scripts/verify-template.mjs`、`template.manifest.json` | 参数化初始化、完整性/一致性体检、平台门禁、模板升级契约 |

模板库信息查看：

```bash
pnpm run template:info          # 人读矩阵
pnpm run template:info -- --json # 机读 JSON
pnpm run template:verify        # 模板库 + 全端工程体检
```

## 二、五端平台矩阵（全部 ready）

| 平台 | 实现 | 构建产物 | 构建命令 | 测试/门禁 | 工作流 | 图标源 |
| ---- | ---- | -------- | -------- | --------- | ------ | ------ |
| **Web** | Vite 8 + React 19 + Tailwind 4 | `dist/`（运行期 Logo 白名单过滤，1.4 MB） | `pnpm run build` | `pnpm run test:browser`（dev） | `deploy-pages.yml` | `public/yyc3-icons/favicon/`（仅 5 个文件入 dist） |
| **PWA** | `vite-plugin-pwa` injectManifest（`src/sw.js`） | `dist/manifest.webmanifest`、`dist/sw.js`、`dist/offline.html` | `pnpm run build` | 生产 preview + `MOYU_PWA_TEST=1` 25 用例 | `deploy-pages.yml` | `public/pwa-192.png` / `pwa-512.png` / `pwa-maskable-512.png` + `apple-touch-icon.png`（v2 不透明派生） |
| **Android** | Capacitor 8.7 模式 B（本地静态包） | `android/app/build/outputs/apk/debug/MoYu-v1.0.0-debug.apk`（pattern `{artifactSlug}-v{version}-{buildType}[-unsigned].apk`；Release R8 优化 2.3 MB） | `pnpm run android:debug` / `android:release` | `android-apk.yml` + 模拟器实测（Release R8 已验证） | `android-apk.yml` | `public/yyc3-icons/ios/…1024` 派生四层 Android 图标 + 11 张启动图 |
| **iOS** | Capacitor 8.7 + Swift Package Manager（iOS 15.0+） | `ios/build/Build/Products/{Debug-iphonesimulator,Release-iphoneos}/App.app` | `pnpm run ios:debug` / `ios:release` | `ios-build.yml` + `xcodebuild` 双构建 | `ios-build.yml` | `public/yyc3-icons/ios/AppIcon.appiconset/Icon-App-1024x1024@1x.png` → `ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png` |
| **Desktop** | Tauri 2（Rust + 系统 WebView，macOS/Windows/Linux） | `src-tauri/target/release/bundle/` | `pnpm run desktop:build` / `desktop:debug` | `desktop-build.yml` 三平台矩阵 | `desktop-build.yml` | `src-tauri/icons/`（由同一 1024 品牌源图派生） |

> 安装包/桌面壳统一采用 **模式 B（本地静态打包）**，不配置远程 `server.url`；离线主责由本地静态包承担（Web 端由 Service Worker 承担）。

## 三、能力清单（Capabilities）

| 平台 | 能力清单（`templates/library.json`） |
| ---- | ----------------------------------- |
| Web | static-spa · hash-routing · strict-csp · indexeddb-local-first · zero-upload |
| PWA | web-manifest · service-worker · offline-shell · install-prompt · cache-ignore-vary |
| Android | capacitor-8 · mode-b-local-bundle · bridge-single-entry · back-button-routing · statusbar-theme-sync · apk-debug-release · release-r8-shrink · runtime-public-asset-pruning |
| iOS | capacitor-8 · swift-package-manager · wkwebview · mode-b-local-bundle · app-store-42-mitigation · safe-area · statusbar-theme-sync · idevice-unsigned-build |
| Desktop | tauri-2 · reuse-vite-dist · webkit-webview · strict-csp-plus-ipc · core-default-capability-only · no-network-plugin · local-first-indexeddb |

## 四、模板预设组合（Presets）

| 预设 | 平台集合 | 适用场景 |
| ---- | -------- | -------- |
| `full-multiplatform`（默认） | web · pwa · android · ios · desktop | 需要完整五端交付与门禁 |
| `web-pwa` | web · pwa | 仅静态部署/浏览器离线；原生目录保留待后续启用 |
| `mobile` | web · pwa · android · ios | 移动应用商店/私有化安装包优先 |
| `desktop` | web · desktop | macOS/Windows/Linux 独立桌面客户端优先 |

预设为模板库组合说明；当前 canonical 模板保留全部五端工程与门禁，初始化时可通过平台目录裁剪或后续扩展（见模板使用手册 §七）。

## 五、初始化变量（`scripts/init-template.mjs`）

| 参数 | 必填 | 校验 | 覆盖目标 |
| ---- | ---- | ---- | -------- |
| `--app-name` | 是 | ≤ 40 字符；禁控制字符/引号/反斜杠/`< > &` | `capacitor.config.ts`、`vite.config.ts`、`src/**`、Android `strings.xml`、iOS `Info.plist`（`CFBundleDisplayName`）、`src-tauri/tauri.conf.json`（`productName`/窗口 `title`/描述）、`README.md`、`template.manifest.json` |
| `--app-id` | 是 | 小写反向域名 | `capacitor.config.ts`、`android/app/build.gradle`、Android `MainActivity` 包路径、iOS `project.pbxproj`（`PRODUCT_BUNDLE_IDENTIFIER`）、`src-tauri/tauri.conf.json`（`identifier`）、`VERSION_ANCHOR.yaml`、`template.manifest.json` |
| `--package-name` | 是 | 合法小写 npm 包名 | `package.json`、`VERSION_ANCHOR.project`、`src-tauri/Cargo.toml`（包名派生）、`template.manifest.json` |
| `--domain` | 是 | 合法域名 | `public/CNAME`、`ci.yml`、`deploy-pages.yml`、`README.md`、`template.manifest.json` |
| `--repository` | 否 | 字母/数字/`._-` | `README.md`、`template.manifest.json` |

## 六、质量门禁矩阵

| 层级 | 命令 | 触发 |
| ---- | ---- | ---- |
| 共享门禁 | `format:check` · `tsc --noEmit` · `test:coverage` · 徽章校验 · `build` · `build:lib` · `template:verify` | 每次 push/PR（`ci.yml`、`deploy-pages.yml`） |
| 浏览器 | dev 23 passed / 2 skipped + 生产 preview `MOYU_PWA_TEST=1` 25 passed | `ci.yml` browser-test |
| Android | `pnpm run android:debug`（APK 构建 + 模拟器实测） | `android-apk.yml` / 手动 |
| iOS | `pnpm run ios:debug`（模拟器）+ `ios:release`（无签名设备包） | `ios-build.yml` / `v*` 标签 |
| Desktop | `pnpm run desktop:build`（macOS/Linux/Windows） | `desktop-build.yml` / `v*` 标签 |

## 七、模板库验收清单

- [ ] `pnpm run template:info` 可打印五端矩阵与预设；
- [ ] `templates/library.json` 与 `template.manifest.json` 平台状态、命令、工作流、文档互相一致；
- [ ] `pnpm run template:verify` 全绿（含 iOS/Desktop 专项校验）；
- [ ] 新项目初始化后 `template:verify`、`tsc`、`test`、`build` 全绿；
- [ ] 三份原生工程（Android/iOS/Desktop）在标签发布工作流中可产出无签名/调试产物；
- [ ] 文档索引、提示词闭环、品牌规范、模板手册与 Hub 模板库条目同步。

相关文档：[模板使用手册](./YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md) · [iOS 与桌面端设计规范](./YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md) · [全链路提示词闭环](./YYC3-音乐播放器-全链路提示词闭环/README.md)

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-24 | 初版：模板库三层模型、五端平台矩阵、能力清单、预设与验收清单 | YYC³ Team |
| v1.0.1 | 2026-12-24 | MoYu（沫语）更正；Android APK 品牌命名、图标设计 v2 与能力键 `app-store-42-mitigation` 规范化 | YYC³ Team |
| v1.0.2 | 2026-12-24 | PWA/Apple-Touch 切换 v2 不透明派生图标；新增运行期 Logo 过滤与 Android Release R8/资源裁剪能力 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
