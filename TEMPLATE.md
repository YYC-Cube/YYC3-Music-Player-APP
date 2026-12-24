---
file: TEMPLATE.md
title: YYC³ 多端生产包项目模板仓 — 使用说明
description: 基于 MoYu 生产级工程沉淀的可复用多端模板仓（Web/PWA/Android + CI/CD + 提示词闭环）
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-24
updated: 2026-12-24
status: stable
tags: [template, multi-platform, production, capacitor, pwa, yyc3]
category: guide
language: zh-CN
audience: developers,devops,managers
complexity: intermediate
---

# YYC³ 多端生产包项目模板仓 — 使用说明

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

本仓既是 **MoYu（沫语）本地音乐播放器** 的生产仓库，也是 YYC³ 的 **多端生产包项目模板库（Template Library）**：
从同一套 React + Vite 源码一次产出 **Web / PWA / Android APK / iOS App / Desktop（macOS/Windows/Linux）**，
并内置模板库目录、质量门禁、GitHub Pages 自动部署、全端标签发布、全链路阶段提示词闭环与模板体检脚本。

- 模板库目录（机器可读）：[`templates/library.json`](./templates/library.json)（`pnpm run template:info` 查看矩阵）
- 机器可读模板清单：[`template.manifest.json`](./template.manifest.json)
- 模板库矩阵文档：[`docs/YYC3-音乐播放器-模板库-多端模板矩阵.md`](./docs/YYC3-音乐播放器-模板库-多端模板矩阵.md)
- 深度使用手册：[`docs/YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md`](./docs/YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md)
- iOS/桌面端设计规范：[`docs/YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md`](./docs/YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md)
- 全端命名指导规范：[`docs/YYC3-音乐播放器-全端命名指导规范.md`](./docs/YYC3-音乐播放器-全端命名指导规范.md)
- YYC³ 文化带入规划：[`docs/YYC3-音乐播放器-YYC3文化带入规划.md`](./docs/YYC3-音乐播放器-YYC3文化带入规划.md) + 文化要素包 [`templates/culture.json`](./templates/culture.json)
- 文档总索引：[`docs/README.md`](./docs/README.md)

## 1. 模板包含什么

| 能力 | 载体 | 状态 |
| ---- | ---- | ---- |
| Web 构建 | `pnpm run build` → `dist/`（严格 CSP、单页应用） | ✅ 现成可用 |
| PWA | `vite-plugin-pwa` injectManifest（`src/sw.js`）、离线壳 `public/offline.html` | ✅ 现成可用 |
| Android 安装包 | Capacitor 8 模式 B（本地静态包）、`src/native/bridge.ts` 单一原生桥 | ✅ 现成可用（minSdk 24 / targetSdk 36） |
| iOS 安装包 | Capacitor 8.7 + Swift Package Manager（无 CocoaPods），iOS 15.0+，模式 B | ✅ 现成可用（Xcode 26+ 模拟器/无签名设备构建） |
| 桌面端 | Tauri 2（Rust，macOS/Windows/Linux，复用 `dist`，最小 `core:default` 权限） | ✅ 现成可用（`desktop:debug` 已构建并冒烟） |
| CI/CD | `ci.yml`、`deploy-pages.yml`、`android-apk.yml`、`ios-build.yml`、`desktop-build.yml` | ✅ 现成可用 |
| 版本锚点 | `VERSION_ANCHOR.yaml`（Web ↔ Android ↔ iOS ↔ Desktop 四处版本/构建号绑定） | ✅ 现成可用 |
| 品牌资产 | `public/yyc3-icons/` 全端 Logo 源 + iOS 1024 图标/2732 启动图 + 桌面 Tauri 图标集 | ✅ 现成可用 |
| 模板库目录 | `templates/library.json`（平台矩阵/能力/预设/变量/门禁）+ `templates/culture.json`（品牌/标语/文化边界）+ `template:info` | ✅ 现成可用 |
| 命名与文化 | 全端命名指导规范 + YYC³ 文化带入规划 + 自动化命名/文化门禁 | ✅ 现成可用 |
| 提示词闭环 | `docs/YYC3-音乐播放器-全链路提示词闭环/`（总纲 + 00–08 阶段） | ✅ 现成可用 |
| 模板工具 | `scripts/init-template.mjs`、`scripts/verify-template.mjs`、`scripts/template-info.mjs`、`.oxfmtrc.json` | ✅ 现成可用 |
| 格式门禁 | `oxfmt 0.84` + `pnpm run format:check`（CI/Pages 已接入） | ✅ 现成可用 |

## 2. 从模板创建新项目

### 方式 A：使用本仓模板初始化（推荐，本地已有克隆）

```bash
# 1) 克隆模板仓（或使用 GitHub「Use this template」创建新仓库后克隆）
git clone <template-repo-url> my-new-app
cd my-new-app
rm -rf .git && git init -b main

# 2) 初始化项目标识与品牌（支持 --dry-run 预览）
node scripts/init-template.mjs \
  --app-name "星云笔记" \
  --app-id com.yyc3.nebula \
  --package-name yyc3-nebula \
  --domain nebula.yyc3.cn \
  --repository YYC3-Nebula
```

等价写法：`pnpm run template:init -- --app-name ... --app-id ... --package-name ... --domain ...`。

`init-template.mjs` 会参数化改写：

- 包名与描述：`package.json`、`VERSION_ANCHOR.yaml`、`template.manifest.json`；
- 应用名与包标识：`capacitor.config.ts`、`android/app/build.gradle`（含 APK `artifactSlug`）、`android/app/src/main/res/values/strings.xml`、
  `android/app/src/main/java/<package>/MainActivity.java`（含目录迁移）、`ios/App/App.xcodeproj/project.pbxproj`（Bundle ID）、
  `ios/App/App/Info.plist`（`CFBundleDisplayName`）、`src-tauri/tauri.conf.json`（`productName`/`identifier`/窗口标题）、`src-tauri/Cargo.toml`（crate 包名/描述）；
- 域名与部署：`public/CNAME`、`.github/workflows/ci.yml`、`.github/workflows/deploy-pages.yml`；
- 模板清单与文化包：`template.manifest.json` 的 `brand.*` 与 `targets.android.output`、`templates/culture.json` 的 `product.brand`（派生项目同步替换品牌释义占位）；
- 源码品牌词：`src/**/*.{ts,tsx,css}`、`vite.config.ts`、`README.md` 中独立的 `MoYu` 字样（保留 `useMoYu`、`MoYuDB` 等内部标识符与 IndexedDB 库名 `aura`）。

初始化后必须完成：

1. 按需求替换应用功能、文案与视觉（设计令牌 / 主题见 `docs/YYC3-音乐播放器-设计指导/`）；
2. 将 `docs/` 中历史项目记录按新项目改名或归档，保留模板方法论文档；
3. 配置新仓库远程（Gitea 主源 + GitHub 镜像）、GitHub Pages（Source=GitHub Actions、Custom domain=新域名）；
4. 配置签名 Secrets（仅发布签名包时需要）：Android `ANDROID_KEYSTORE_BASE64` / `ANDROID_KEYSTORE_PASSWORD` / `ANDROID_KEY_ALIAS` / `ANDROID_KEY_PASSWORD`；iOS 证书/描述文件（按发布流水线命名，禁止入库）；桌面代码签名/公证凭据（可选，禁止入库）；
5. 运行验收门禁：

```bash
pnpm install
pnpm run format:check
pnpm run template:info
pnpm run template:verify
pnpm exec tsc --noEmit
pnpm run test:coverage
pnpm run build
pnpm run build:lib
```

### 方式 B：平台模板仓库派生

- **Gitea 主源已启用模板仓库**（`yyc3/YYC3-Music-Player-APP`，`template: true`）：在 Gitea 仓库页使用「从模版创建」或克隆派生新仓，再执行 `node scripts/init-template.mjs ...` 与验收命令。
- **GitHub 镜像**（`YYC-Cube/YYC3-Music-Player-APP`）：仓库包含 Git LFS 对象（图标/启动图等），GitHub 不支持含 LFS 内容的模板仓库（API 返回 422 `template LFS content is not supported`），因此未开启 GitHub Template repository；可直接克隆本仓后按方式 A 初始化，或通过 Gitea 主源模板生成。

## 3. 多端生产包构建矩阵

| 端 | 命令 | 产物 | 说明 |
| ---- | ---- | ---- | ---- |
| Web / PWA | `pnpm run build` | `dist/`（含 `CNAME`、`manifest.webmanifest`、`sw.js`、`offline.html`） | 静态托管即可，Pages 自动部署 |
| 库模式 | `pnpm run build:lib` | `dist-lib/` + 类型声明 | 公共 UI 套件导出 |
| Android Debug APK | `pnpm run android:debug` | `android/app/build/outputs/apk/debug/MoYu-v1.0.0-debug.apk` | 需 JDK 21 + Android SDK 36；品牌命名 `{artifactSlug}-v{version}-{buildType}[-unsigned].apk` |
| Android Release APK | `pnpm run android:release` | `android/app/build/outputs/apk/release/MoYu-v1.0.0-release-unsigned.apk`（签名后 `MoYu-v1.0.0-release.apk`） | 未配置签名时自动追加 `-unsigned`，签名凭据严禁入库 |
| 模拟器/真机联调 | `pnpm cap:sync` 后 `adb install -r ...` | — | 模式 B 本地静态包，断网首启可用 |
| iOS 同步 | `pnpm run ios:sync` | `ios/App/App/public` + `ios/App/CapApp-SPM/Package.swift` | `vite build → cap sync ios`（SPM） |
| iOS Debug（模拟器） | `pnpm run ios:debug` | `ios/build/Build/Products/Debug-iphonesimulator/App.app` | 需 macOS + Xcode 26+；无签名 |
| iOS Release（设备） | `pnpm run ios:release` | `ios/build/Build/Products/Release-iphoneos/App.app` | 无签名设备包；正式 IPA 需 Apple 证书 Secrets |
| 桌面 Debug | `pnpm run desktop:debug` | `src-tauri/target/debug/bundle/macos/MoYu.app` | Tauri 2 + Rust；快速冒烟 |
| 桌面构建 | `pnpm run desktop:build` | `src-tauri/target/release/bundle/` | macOS .app/.dmg；Linux .deb/.rpm/.AppImage；Windows .msi/.exe |

标签发布：推送 `v*` 标签触发 [`.github/workflows/android-apk.yml`](./.github/workflows/android-apk.yml)（debug/release APK）、
[`.github/workflows/ios-build.yml`](./.github/workflows/ios-build.yml)（模拟器 + 无签名设备 `.app`）、
[`.github/workflows/desktop-build.yml`](./.github/workflows/desktop-build.yml)（macOS/Ubuntu/Windows Tauri bundle）。

## 4. 质量门禁与 CI

| 工作流 | 触发 | 核心动作 |
| ---- | ---- | ---- |
| [`ci.yml`](./.github/workflows/ci.yml) | push/PR `main`、手动 | format:check → tsc → test:coverage → 覆盖率徽章校验 → build → CNAME 校验 → build:lib → **template:verify** → 产物 artifact；Playwright Chromium 浏览器测试（dev 3000 + 生产 preview 3001 `MOYU_PWA_TEST=1` 全量 25 例） |
| [`deploy-pages.yml`](./.github/workflows/deploy-pages.yml) | push `main`、手动 | 质量门禁 → 构建 → CNAME/PWA 产物校验 → configure-pages → upload-pages-artifact → deploy-pages → 线上健康探测 |
| [`android-apk.yml`](./.github/workflows/android-apk.yml) | `v*` 标签、手动 | 构建 debug/release APK，签名凭据仅从 GitHub Secrets 注入 job `env`（不可写入 `if:` 条件） |
| [`ios-build.yml`](./.github/workflows/ios-build.yml) | `v*` 标签、手动 | macOS runner：Capacitor iOS SPM 模拟器 Debug + 无签名设备 Release 构建，归档 `.app` 与版本台账 |
| [`desktop-build.yml`](./.github/workflows/desktop-build.yml) | `v*` 标签、手动 | macOS/Ubuntu-22.04/Windows Tauri 2 矩阵构建，归档各平台 bundle |

本地模板体检与模板库信息：

```bash
pnpm run template:info    # 查看模板库五端矩阵 / 预设 / 变量（--json 机读）
pnpm run template:verify  # 模板库 + 五端工程 + 资产 + 工作流 + 文档全量体检
```

校验内容覆盖：模板库目录一致性（五端 ready / 预设 / 变量 / 文档索引）、模板文件完备性、四端版本锚点一致性、
Logo 全端引用与 Android/iOS/Desktop/Web 资源真实性与规格（v2 不透明 PWA/Apple-Touch 图标、iOS 1024 不透明图标 + 2732 启动图 + icns/ico 魔数、Android 四层图标 + 深色启动主题）、CNAME/域名一致性、
工作流关键门禁（LFS、最小权限、超时、无 secrets-in-if、Pages 探测运行期 v2 Logo 与 PNG 魔数）、本地优先不变量（IndexedDB `aura`、Capacitor 仅桥接层、桌面端零网络插件）、
Android Release 优化门禁（R8 + `shrinkResources` + ProGuard + 运行期 Logo 白名单过滤）、敏感签名材料零入库（keystore/jks/p12/mobileprovision/ipa）。

## 5. 必须保持的工程不变量

- **本地优先/零上传**：用户数据仅存本机 IndexedDB；IndexedDB 数据库名固定 `aura`（改名会丢失既有用户数据）；
- **严格 CSP**：仅同源资源，`connect-src 'self'`，不引入外链追踪/统计；
- **安装包模式 B**：上架/分发安装包使用本地静态打包，禁止切换远程 URL 加载；
- **原生桥接边界**：业务代码禁止直接 import `@capacitor/*`，仅 `src/native/bridge.ts` 可使用；
- **Logo 唯一源与正确使用**：全端图标从 `public/yyc3-icons/` 源库派生（v2 不透明 PWA/Apple-Touch、Android 四层图标/启动图、iOS/Desktop 图标），不得从外部 URL 引用；仓库保留全端源库，运行期经 `scripts/runtime-public.mjs` 白名单仅打包本端正确 Logo（禁止跨平台源库/README 图进入 dist/APK）；
- **Git LFS 完整拉取**：图标/启动图/gradle wrapper jar 等由 Git LFS 跟踪，所有 workflow 的 `actions/checkout` 必须启用 `lfs: true`（并执行 `git lfs pull`），否则 PNG 会变成 130 字节 LFS 指针文件；`template:verify` 与 Pages 线上探测均会拦截；
- **签名凭据零入库**：`*.jks`、`*.keystore`、`android/keystore.properties` 已被 `.gitignore` 拦截，仅走 Secrets 或本地未跟踪文件；
- **前后端版本绑定**：发版前同步 `package.json`、`VERSION_ANCHOR.yaml`、`android/app/build.gradle`。

## 6. 文档闭环

- 全链路阶段提示词（01 需求 → 02 架构 → 03 开发 → 04 测试 → 05 封装 → 06 发布 → 07 运维 → 08 验收回灌）：
  [`docs/YYC3-音乐播放器-全链路提示词闭环/README.md`](./docs/YYC3-音乐播放器-全链路提示词闭环/README.md)
- 项目记录压缩与需求总结：[`docs/YYC3-音乐播放器-项目记录-压缩检索与需求总结.md`](./docs/YYC3-音乐播放器-项目记录-压缩检索与需求总结.md)
- 全端 Logo 引用规范：[`docs/YYC3-音乐播放器-品牌-全端Logo资产引用规范.md`](./docs/YYC3-音乐播放器-品牌-全端Logo资产引用规范.md)
- 运维手册：[`docs/YYC3-音乐播放器-运维手册.md`](./docs/YYC3-音乐播放器-运维手册.md)
- 安装包生产落地手册：[`docs/YYC3-音乐播放器-安装包生产-落地手册.md`](./docs/YYC3-音乐播放器-安装包生产-落地手册.md)

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
