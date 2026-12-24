---
file: YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md
title: YYC³ 音乐播放器 — 多端平台设计规范（iOS 与桌面端）
description: iOS（Capacitor 8 SPM）与桌面端（Tauri 2）设计、资产、构建、安全与测试规范
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-24
updated: 2026-12-24
status: stable
tags: [design, ios, desktop, tauri, capacitor, spm, security, testing]
category: guide
language: zh-CN
audience: developers,designers,devops
complexity: intermediate
---

# YYC³ 音乐播放器 — 多端平台设计规范（iOS 与桌面端）

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

## 一、共同设计原则

1. **一套源码五端复用**：业务代码只维护 `src/`；iOS 与桌面端均加载 `vite build` 的 `dist/`（模式 B 本地静态包），禁止为端侧复制业务逻辑或配置远程 `server.url`。
2. **本地优先不变量**：零上传、零追踪；IndexedDB 库名保持 `aura`；`src/native/bridge.ts` 为唯一原生能力入口；业务代码零外部网络请求；生产 CSP 维持严格同源（桌面端仅额外允许 Tauri IPC 协议）。
3. **品牌唯一源**：所有图标/启动图从 `public/yyc3-icons/` 派生，按平台目录取源（iOS→`ios/`，桌面→`ios/`/`macos/` 1024 源图派生）。
4. **版本锚点唯一源**：`VERSION_ANCHOR.yaml` 统一绑定 `web.version` ↔ Android `versionName/versionCode` ↔ iOS `bundleId/versionName/build` ↔ Desktop `identifier/versionName/build`。
5. **可验证交付**：每个端都必须有构建命令、CI 工作流、模板体检项与证据输出；未验证/未签名状态如实标注。

## 二、iOS 平台设计（Capacitor 8 · SPM）

### 2.1 架构与配置

| 项 | 设计 |
| -- | ---- |
| 容器 | Capacitor 8.7 iOS，**Swift Package Manager**（`ios/App/CapApp-SPM/Package.swift`，无需 CocoaPods） |
| 部署目标 | iOS 15.0+（Capacitor 8 基线），`IPHONEOS_DEPLOYMENT_TARGET = 15.0` |
| 页面引擎 | WKWebView，加载 `ios/App/App/public`（`cap sync ios` 从 `dist/` 复制） |
| Bundle ID | `com.yyc3.music`（`PRODUCT_BUNDLE_IDENTIFIER`，由 `init-template.mjs` 参数化） |
| 显示名 | `Info.plist` `CFBundleDisplayName = MoYu`，`CFBundleDevelopmentRegion = zh_CN`，本地化 `zh_CN/en` |
| 版本 | `MARKETING_VERSION = 1.0.0`、`CURRENT_PROJECT_VERSION = 10000`（与 `VERSION_ANCHOR.ios` 一致） |
| 配置项 | `capacitor.config.ts` `ios: { scheme: "App", backgroundColor: "#0c1017", contentInset: "never", zoomEnabled: false }` |
| 插件 | `@capacitor/app`（返回/状态）、`@capacitor/splash-screen`、`@capacitor/status-bar`（均支持 SPM） |
| SW 跳过 | `isEmbeddedShell()` 为真时不注册 Service Worker（离线由本地静态包承担） |
| 原生桥 | `initNativeShell` 绑定 Capacitor App 返回事件与 SplashScreen；`syncNativeChrome` 随明暗主题切换状态栏样式 |

### 2.2 品牌资产

| 资产 | 路径 | 规格 |
| ---- | ---- | ---- |
| App 图标源 | `public/yyc3-icons/ios/AppIcon.appiconset/Icon-App-1024x1024@1x.png` | 1024×1024 RGBA 透明底品牌标 |
| iOS 应用图标（v2） | `ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png` | **1024×1024 不透明 RGB**（`#0C1017` 画布 + `#78E3FF` 声波光环 + 居中品牌标，满足 App Store 无 alpha 要求） |
| 启动图 | `ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732*.png` | 2732×2732 不透明 RGB：`#0c1017` 深色画布 + 居中品牌标（1200px） |
| LaunchScreen | `ios/App/App/Base.lproj/LaunchScreen.storyboard` | 背景 `#0c1017`、`Splash` imageset，深色首帧避免白闪 |
| Info.plist | `ios/App/App/Info.plist` | `ITSAppUsesNonExemptEncryption=false`（无自定义加密，简化出口合规）；`UIRequiredDeviceCapabilities` 等沿用 Capacitor 模板 |

### 2.3 安全与审核（App Store 4.2 规避）

- **模式 B 本地静态包**：Web 资源随 App 打包，离线可用，非纯网页套壳；
- **原生桥接能力**：返回键路由回退、启动屏、状态栏主题同步、主屏/启动图/图标完整原生资源；
- **零外部网络请求**：CSP 保留 `connect-src 'self'`，iOS 端不依赖远程 H5；无追踪/统计 SDK；
- **隐私最小化**：无账号、无上传；本地数据在 WKWebView 的 IndexedDB（库名 `aura`）内；
- **签名纪律**：Apple 开发/发布证书与 Provisioning Profile 仅存 GitHub Secrets（如 `IOS_CERTIFICATE_P12_BASE64`、`IOS_CERTIFICATE_PASSWORD`、`IOS_PROVISIONING_PROFILE_BASE64`、`IOS_TEAM_ID` 等，命名由发版流水线约定），禁止入库；`.gitignore` 已拦截 `*.ipa` / `*.p12` / `*.mobileprovision`。

### 2.4 命令与验证

```bash
pnpm run ios:sync      # vite build → cap sync ios（SPM Package.swift 自动更新）
pnpm run ios:debug     # xcodebuild Simulator（generic/platform=iOS Simulator，无签名，ios/build）
pnpm run ios:release   # xcodebuild device（generic/platform=iOS，CODE_SIGNING_ALLOWED=NO，无签名产物）
```

CI：`.github/workflows/ios-build.yml`（`v*` 标签 / 手动触发；macOS runner；checkout `lfs: true`；运行 `template:verify` + 双构建并归档未签名 `.app` 与版本台账）。

说明：本机 Xcode 27.3 已验证模拟器与设备双构建 `BUILD SUCCEEDED`；2026-12-24 通过 `xcodebuild -downloadPlatform iOS` 安装 `iOS 27.3 (24C64)` Simulator Runtime（8.99 GB 下载，磁盘镜像 8.3G），在 `iPhone 18 Pro` 模拟器完成 `simctl install/launch` 运行验收：深色启动屏（v2 光环品牌标）、首页 UI、SpringBoard 应用图标均渲染正常，无崩溃。

## 三、桌面端设计（Tauri 2）

### 3.1 架构与配置

| 项 | 设计 |
| -- | ---- |
| 框架 | Tauri 2（Rust + 系统 WebView：macOS WKWebView / Windows WebView2 / Linux WebKitGTK 4.1） |
| 工程目录 | `src-tauri/`（`Cargo.toml`、`tauri.conf.json`、`capabilities/default.json`、`build.rs`、`src/main.rs`、`icons/`） |
| 前端复用 | `frontendDist: "../dist"`；`beforeBuildCommand: "pnpm build"`；`beforeDevCommand: "pnpm dev"`；`devUrl: "http://localhost:8443"` |
| 产品标识 | `productName: "MoYu"`、`version: "1.0.0"`、`identifier: "com.yyc3.music"`（与 `VERSION_ANCHOR.desktop` 一致） |
| 窗口设计 | 默认 1280×860、最小 960×640、可缩放/居中/系统装饰；标题 `MoYu`；`label: "main"` |
| 权限模型 | `capabilities/default.json` 仅 `core:default`；**不引入** fs/http/shell/process 等原生插件与权限 |
| CSP | `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' blob: data:; media-src 'self' blob:; connect-src 'self' ipc: http://ipc.localhost; object-src 'none'; base-uri 'self'; form-action 'self'`（相比 Web 仅增加 Tauri IPC 协议，脚本/媒体/图片仍同源） |
| 运行时探测 | `src/native/bridge.ts` 探测 `__TAURI_INTERNALS__` / `__TAURI__` → `NativePlatform = "desktop"`；`isNativeApp()` 返回 false（不加载 Capacitor 插件），`isEmbeddedShell()` 为真（跳过 Service Worker）；`initNativeShell` / `syncNativeChrome` 为 no-op |
| 本地存储 | 同一份 IndexedDB `aura`（WebView 数据目录随应用标识隔离）；零上传、零外部网络请求 |
| 图标 | `src-tauri/icons/`：`32x32.png`、`128x128.png`、`128x128@2x.png`、`icon.icns`、`icon.ico`（由 1024 品牌源图经 `tauri icon` 生成） |

### 3.2 构建与分发设计

```bash
pnpm run desktop:dev    # 开发调试（Vite dev + Tauri 窗口）
pnpm run desktop:debug  # 调试构建（--debug --bundles app，快速冒烟）
pnpm run desktop:build  # 发布构建（macOS .app/.dmg；Linux .deb/.rpm/.AppImage；Windows .msi/.exe）
```

| 平台 | 产物（`src-tauri/target/release/bundle/`） | 前置依赖 |
| ---- | ------------------------------------------ | -------- |
| macOS | `.app` + `.dmg` | Xcode Command Line Tools、Rust |
| Windows | `.msi` / NSIS `.exe` | Rust、WebView2（Win10/11 内置）、WiX/NSIS 自动下载 |
| Linux | `.deb` / `.rpm` / `.AppImage` | `libwebkit2gtk-4.1-dev`、`libappindicator3-dev`、`librsvg2-dev`、`patchelf` |

CI：`.github/workflows/desktop-build.yml`（`v*` / 手动；matrix `macos-latest`、`ubuntu-22.04`、`windows-latest`；checkout `lfs: true`；`template:verify` → `desktop:build` → 归档 bundle）。

发布签名（模板预留指引）：macOS 需 Developer ID Application 证书 + `notarytool` 公证；Windows 需 EV/OV 代码签名证书；签名凭据统一存 CI Secrets（如 `APPLE_CERTIFICATE`、`APPLE_ID`、`APPLE_TEAM_ID`、`WINDOWS_CERTIFICATE`），禁止入库。

### 3.3 桌面交互设计要点

- 采用 Web 端 lg/xl 桌面布局（侧栏 + 双列网格 + 底部播放坞），最小窗口 960×640 下保证侧栏、搜索、播放控制可用；
- 键盘/快捷键沿用 Web 端播放控制（空格/方向键等，由应用内快捷键处理），系统级菜单使用 Tauri 默认窗口菜单（复制/粘贴/最小化/退出）；
- 离线：静态 dist 本地加载，无网络依赖；`dist/sw.js` 保留但不注册，避免自定义协议下 SW 失败；
- 升级策略：模板未启用远端 updater（本地优先/零外部请求）；如需自动更新，必须新增签名校验 + 显式发布通道，不得降低默认安全基线。

## 四、测试策略与证据矩阵

| 测试层 | 范围 | 执行方式 | 本地证据（2026-12-24） |
| ---- | ---- | -------- | --------------------- |
| 模板库静态体检 | 五端配置/版本锚点/图标/SDK/CSP/工作流/文档 | `pnpm run template:verify` | **193/193 PASS**（2026-12-24 含命名/文化/四层图标/深色启动主题） |
| 单元/契约测试 | 原生桥接（Android/iOS/Desktop 探测与 no-op）、模板库矩阵、iOS/Desktop 配置与图标 | `pnpm run test` | Vitest 覆盖新增用例 |
| Web 浏览器测试 | UI/离线/PWA/多端适配 | dev + 生产 preview `MOYU_PWA_TEST=1` | 23 passed / 25 passed |
| iOS 构建测试 | SPM 依赖解析 + 模拟器 Debug + 设备 Release（无签名） | `pnpm run ios:debug` + `ios:release` | `BUILD SUCCEEDED` ×2（Xcode 27.3） |
| iOS 模拟器运行 | iOS 27.3 Simulator Runtime + iPhone 18 Pro 安装/启动/截图 | `xcrun simctl install/launch/io screenshot` | 深色启动屏 + 首页 UI + SpringBoard v2 图标，无崩溃 |
| Desktop 构建测试 | Rust/Tauri 编译 + `.app` bundle | `pnpm run desktop:debug` | `MoYu.app` 31.88 MiB 构建成功 |
| CI 远端 | workflow 语法/门禁/标签/手动构建 | GitHub Actions | iOS run `51563280471` success；Desktop run `51563287219` 三平台 success |

## 五、模板库协同

- `templates/library.json` 登记 iOS/Desktop 平台能力、产物、命令、图标源与门禁；
- `scripts/init-template.mjs` 同步替换 iOS `project.pbxproj` Bundle ID、`Info.plist` 显示名、`src-tauri/tauri.conf.json` 产品名/标识/窗口标题、`Cargo.toml` 包名与描述；
- `scripts/verify-template.mjs` 校验 iOS/Desktop 工程存在、版本一致、图标真实且无 alpha、CSP/权限最小化、工作流 `lfs: true` 与权限/超时；
- 下游项目扩展/升级见[模板使用手册](./YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md)。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-24 | 初版：iOS（Capacitor 8 SPM）与桌面端（Tauri 2）设计、资产、安全、构建与测试规范 | YYC³ Team |
| v1.0.1 | 2026-12-24 | 回填 iOS 27.3 Simulator Runtime 安装与 iPhone 18 Pro 运行截图验收、iOS/Desktop 远端手动构建 success、模板体检 193/193 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
