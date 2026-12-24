---
file: YYC3-音乐播放器-内测交付-多端v1.0.0版本与实测指南.md
title: YYC³ 音乐播放器 — 内测交付：多端 v1.0.0 版本产物与实测指南
description: MoYu（沫语）v1.0.0 五端内测产物清单、SHA256、安装步骤、实测清单与签名边界
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-24
updated: 2026-12-24
status: stable
tags: [release, internal-test, artifacts, android, ios, desktop, web, pwa]
category: guide
language: zh-CN
audience: developers,testers,devops
complexity: intermediate
---

# YYC³ 音乐播放器 — 内测交付：多端 v1.0.0 版本产物与实测指南

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

## 一、交付摘要

| 项 | 值 |
| -- | -- |
| 产品品牌 | **MoYu（沫语）**；面向用户唯一显示名 `MoYu` |
| 版本锚点 | `1.0.0` / build（Android `versionCode`、iOS `CFBundleVersion`）`10000` |
| 应用标识 | `com.yyc3.music` / 包名 `yyc3-music-player-app` |
| 域名 | `my-music.yyc3.cn` |
| 源码提交 | `d4c8ccf190a42abae3604e3ca60f180aa51b68aa`（v1.0.0 基线）+ APK 优化演进提交（最新 `main`：R8/资源裁剪/运行期 Logo 资产过滤） |
| 产物目录（仓库外） | `~/YYC-Cube/artifacts/MoYu-v1.0.0/`（默认不入库，含 `README.md`、`SHA256SUMS.txt`、`release-manifest.json`） |
| 优化状态 | **APK 优化演进（2026-12-24）**：Release APK 10.0 MB → **2.3 MB**；Web/PWA zip 6.0 MB → **0.6 MB**；PWA/Apple-Touch 使用 v2 不透明品牌图标；详见[优化报告](./reports/2026-12-24-APK优化演进-R8资源裁剪与Logo资产过滤报告.md) |
| 签名基线 | Android 内测签名（仓库外 keystore，v2 签名）；iOS 模拟器包可用 / 设备包无签名；Desktop macOS ad-hoc 未公证、Windows/Linux 未代码签名 |
| 工程不变量 | 本地优先、零上传、零追踪、严格 CSP；IndexedDB 库名 `aura`；原生桥接仅 `src/native/bridge.ts` |

## 二、产物清单（14 项安装产物 + 1 项分享图标）

| # | 端 | 文件（相对产物目录） | 大小 | 说明 |
| - | -- | -------------------- | ---- | ---- |
| 1 | Web / PWA | `web/MoYu-v1.0.0-web-pwa.zip` | 645,002 B（0.6 MB） | **优化后** `dist/` 静态包：仅含运行期正确 Logo（v2 PWA/Apple-Touch + favicon）与站点必需文件；precache 56 entries |
| 2 | Android Debug | `android/MoYu-v1.0.0-debug.apk` | 11,532,012 B（11.0 MB） | Android Debug 签名（v2 验证通过；不启用 R8 便于调试） |
| 3 | Android Release（内测签名） | `android/MoYu-v1.0.0-release.apk` | **2,390,137 B（2.3 MB）** | **优化后**：R8 + `shrinkResources` + 运行期 Logo 裁剪；内测 keystore v2 签名（`CN=MoYu Internal Test, OU=YYC3, O=YYC3, L=Luoyang, ST=Henan, C=CN`） |
| 4 | iOS 模拟器 | `ios/MoYu-v1.0.0-ios-simulator.zip` | 8,978,048 B（8.6 MB） | Debug 模拟器 `App.app`（arm64，可直接 `simctl install`） |
| 5 | iOS 设备（无签名） | `ios/MoYu-v1.0.0-ios-device-unsigned.zip` | 7,843,477 B（7.5 MB） | Release 设备 `App.app`，需 Xcode 团队重签后安装真机 |
| 6 | iOS 远端归档 | `ios/MoYu-v1.0.0-ios-remote-unsigned-apps.zip` | 16,722,999 B（16 MB） | GitHub Actions run `51572906365` 归档（模拟器 + 设备无签名） |
| 7 | macOS | `desktop/macos/MoYu_1.0.0_aarch64.dmg` | 8,477,716 B（8.1 MB） | Tauri 2 Release 安装镜像（arm64，ad-hoc 签名，未公证） |
| 8 | macOS | `desktop/macos/MoYu-v1.0.0-macos-app.zip` | 8,051,379 B（7.7 MB） | `MoYu.app` 压缩包 |
| 9 | Windows | `desktop/windows/MoYu_1.0.0_x64-setup.exe` | 6,940,133 B（6.6 MB） | NSIS 安装包（未代码签名） |
| 10 | Windows | `desktop/windows/MoYu_1.0.0_x64_en-US.msi` | 7,864,320 B（7.5 MB） | MSI 安装包（未代码签名） |
| 11 | Linux | `desktop/linux/MoYu_1.0.0_amd64.AppImage` | 86,370,808 B（82 MB） | AppImage（x86_64） |
| 12 | Linux | `desktop/linux/MoYu_1.0.0_amd64.deb` | 8,050,812 B（7.7 MB） | Debian/Ubuntu 安装包 |
| 13 | Linux | `desktop/linux/MoYu-1.0.0-1.x86_64.rpm` | 8,056,545 B（7.7 MB） | RPM 安装包 |
| 14 | Linux | `desktop/linux/MoYu_1.0.0_x86_64.tar.gz` | 8,049,857 B（7.7 MB） | 通用压缩包 |
| 15 | 分享图标 | `MoYu-v1.0.0-icon-512.png` | 67,889 B（66 KB） | v2 不透明品牌图标（512×512 RGB，WeChat/IM 分享预览用；APK 文件卡 `?` 图标由接收端扩展名关联决定） |

### 2.1 SHA256 校验

```text
3bc36c5fa9fe1de9682d312779bcf05497fd880b40a692b043d5f402b6ae018d  android/MoYu-v1.0.0-debug.apk
776948fa976bb1dc46e515333392e42fcdfb0d78254ff00d4bd7b87d7b870318  android/MoYu-v1.0.0-release.apk
f6d0183ec25a25af44e10cdb5bd099ebea613fe78879c7325eeb9347740872e7  desktop/linux/MoYu_1.0.0_amd64.AppImage
c470089757bed39a49087216bd71ac61b0fcfb07aef962c9bb688d504b5700c3  desktop/linux/MoYu_1.0.0_amd64.deb
b6975233135e6ec49865b28f6b04ad75d092731f09c4f78ed80058112697b079  desktop/linux/MoYu_1.0.0_x86_64.tar.gz
fb3c639bc91b60a69795e6dd8e914bcf24409478f48e17ce665b09260eeefbd2  desktop/linux/MoYu-1.0.0-1.x86_64.rpm
f2d5ed7809f1ff91427684ffa3e1c7633fb93059a95dc4d3bb310a1199af15e7  desktop/macos/MoYu_1.0.0_aarch64.dmg
71eef82b079e5c0d9c7f4ea4060b65de512a2754d19e8d46ab27996992e2e442  desktop/macos/MoYu-v1.0.0-macos-app.zip
f42a8b31cbada8ad5d84a7b24de8f8cc611f862babe1e6bdccc08e7754c0a1a5  desktop/windows/MoYu_1.0.0_x64_en-US.msi
41607d36badbfe5e767aa7a4b533d35378f17f0fad4702913eb6fd8cffd5173e  desktop/windows/MoYu_1.0.0_x64-setup.exe
9b1740b511146429e72d7a42c2d71457ce273cf76ca4e9c54dc8a437f8d2a00d  ios/MoYu-v1.0.0-ios-device-unsigned.zip
957c25de63150ac1c061a14dda2cf8a45a159fbf890bdc46abff80e3fcfc24e6  ios/MoYu-v1.0.0-ios-remote-unsigned-apps.zip
0d1b9a77181a29fd9dcaf7dc0fcb4fd7513dc099d9e7284b73cceba2f9166b85  ios/MoYu-v1.0.0-ios-simulator.zip
d06ac23dabe2cb4a2b10153b38b3e0dd2b193aef28771d2e97f1da1ce15d6946  MoYu-v1.0.0-icon-512.png
83da5f488b6a323239e9ce5228fc11d82a256f9ef91136822348311622bef856  web/MoYu-v1.0.0-web-pwa.zip
```

核验命令：`cd ~/YYC-Cube/artifacts/MoYu-v1.0.0 && shasum -a 256 -c SHA256SUMS.txt`（交付前 **15/15** 全部 `OK`）。

## 三、封装与验证记录

| 端 | 封装动作 | 验证结果 |
| -- | -------- | -------- |
| Web / PWA | `pnpm run build`（运行期 public 资产过滤）→ 压缩 `dist/` | PASS：dist 7.5 MB → 1.4 MB；CNAME `my-music.yyc3.cn`、PNG 魔数 `89504e47`、precache 56 entries / 1,252.89 KiB；生产 PWA 浏览器测试 **25 passed**；zip 完整性通过 |
| Android | `pnpm run android:debug` + `pnpm run android:release`（Release 启用 R8 + `shrinkResources`；内测 keystore 经 gitignored `android/keystore.properties` 注入） | 双构建 `BUILD SUCCESSFUL`；Release **10.0 MB → 2.3 MB（-77.2%）**；`apksigner verify` v2 通过；`aapt` 校验 label `MoYu`、`com.yyc3.music`、`1.0.0 (10000)`、adaptive launcher icon；Android 16 模拟器升级安装、冷启、媒体库导航、离线冷启、返回键均通过且无崩溃 |
| iOS 模拟器/设备 | `pnpm run ios:debug` + `pnpm run ios:release` → `ditto` 打包 `App.app` | 双构建 `** BUILD SUCCEEDED **`；`Info.plist` 显示名 `MoYu`、Bundle `com.yyc3.music`、版本 `1.0.0 (10000)`；模拟器安装/启动/截图已通过（深色启动屏、首页、SpringBoard v2 图标） |
| macOS 本地 | `pnpm run desktop:build`（Tauri 2 Release） | `MoYu.app` 14.65 MiB、`MoYu_1.0.0_aarch64.dmg` 8.08 MiB；`hdiutil verify` checksum `VALID`；Identifier `moyu_desktop`、Signature `adhoc` |
| 远端 iOS | `gh workflow run ios-build.yml --ref main` | run `51572906365` **success**；下载归档 `ios-unsigned-apps` |
| 远端 Desktop | `gh workflow run desktop-build.yml --ref main` | run `51572912931` **success**：`macos-latest` / `ubuntu-22.04` / `windows-latest` 三 job 全 success；下载 Windows/Linux/macOS 产物 |
| 交付前门禁 | `format:check` / `tsc --noEmit` / `vitest` / `build` / `build:lib` / `template:verify` | 46/46 tests、`template:verify` 193/193 PASS（含 R8/资源裁剪/运行期 Logo 过滤门禁；文档提交后由 CI 复跑） |

源码提交 `d4c8ccf` 的 CI/Pages：`CI` run `51565552197` success、`Deploy Pages` run `51565552161` success，线上 `https://my-music.yyc3.cn/` HTTP 200。

## 四、安装与实测步骤

### 4.1 Web / PWA

```bash
cd ~/YYC-Cube/artifacts/MoYu-v1.0.0
unzip -q web/MoYu-v1.0.0-web-pwa.zip -d /tmp/moyu-web
cd /tmp/moyu-web && python3 -m http.server 8080
# 浏览器打开 http://127.0.0.1:8080
```

- 也可直接访问线上：`https://my-music.yyc3.cn/`；
- 首次打开允许 Service Worker 注册；断网后刷新应回落本地壳/离线页；DevTools Network 应无外部请求。

### 4.2 Android

```bash
cd ~/YYC-Cube/artifacts/MoYu-v1.0.0
adb install -r android/MoYu-v1.0.0-release.apk   # 若装过旧测试签名版本先 adb uninstall com.yyc3.music
adb shell am start -n com.yyc3.music/.MainActivity
```

- 内测签名证书 DN：`CN=MoYu Internal Test, OU=YYC3, O=YYC3, L=Luoyang, ST=Henan, C=CN`；签名验证命令：`apksigner verify --verbose --print-certs android/MoYu-v1.0.0-release.apk`；
- 优化后 Release APK 仅 2.3 MB（R8 + 资源裁剪 + 运行期 Logo 裁剪），Debug 包约 11.5 MB（不启用 R8）；两者签名不同，切换前需卸载；
- 模拟器参考（本机已装 `aura-test`）：`$ANDROID_HOME/emulator/emulator -avd aura-test`；
- 微信电脑版文件卡片对 `.apk` 显示通用 `?` 图标属接收端文件关联行为；安装后启动器图标为 v2 深色光环品牌图标，如需 IM 品牌展示可同时发送 `MoYu-v1.0.0-icon-512.png`。

### 4.3 iOS

```bash
# 模拟器（需 macOS + Xcode 26+ 与 iOS Simulator Runtime）
cd ~/YYC-Cube/artifacts/MoYu-v1.0.0
ditto -x -k ios/MoYu-v1.0.0-ios-simulator.zip /tmp/moyu-ios
xcrun simctl boot "iPhone 18 Pro"
xcrun simctl install booted /tmp/moyu-ios/App.app
xcrun simctl launch booted com.yyc3.music
xcrun simctl io booted screenshot /tmp/moyu-ios.png
```

- 设备包（`MoYu-v1.0.0-ios-device-unsigned.zip`）为无签名 `Release-iphoneos/App.app`：构建机无 Apple 签名身份（`security find-identity -v -p codesigning` 为 0）；
- 真机内测需在 Xcode 打开 `ios/App/App.xcodeproj`，为 App target 选择自己的 Team/Bundle ID 或签名证书后重签安装（或配置 CI Secrets 走 `ios-build.yml` 出签名 IPA）。

### 4.4 macOS / Windows / Linux

```bash
# macOS（ad-hoc 未公证：首次被 Gatekeeper 拦截时右键“打开”）
cd ~/YYC-Cube/artifacts/MoYu-v1.0.0
open desktop/macos/MoYu_1.0.0_aarch64.dmg

# Linux（AppImage / deb / rpm / tar.gz 任选）
chmod +x desktop/linux/MoYu_1.0.0_amd64.AppImage && ./desktop/linux/MoYu_1.0.0_amd64.AppImage
sudo apt install ./desktop/linux/MoYu_1.0.0_amd64.deb
sudo dnf install ./desktop/linux/MoYu-1.0.0-1.x86_64.rpm
```

- Windows 运行 `desktop\windows\MoYu_1.0.0_x64-setup.exe` 或安装 `.msi`；未代码签名，SmartScreen 提示属预期。

## 五、内部实测清单（建议逐项勾选）

| 编号 | 端 | 实测项 | 预期结果 |
| ---- | -- | ------ | -------- |
| W-01 | Web/PWA | 首屏加载与暗色主题 | 渲染正常，无控制台报错；显示“MoYu / 数码版”与五端页脚 |
| W-02 | Web/PWA | 离线与 PWA 安装 | 首访后断网刷新仍可进本地壳/离线页；manifest 图标可安装 |
| W-03 | Web/PWA | 网络与隐私 | DevTools Network 无外部请求；无账号/无上传；数据在 IndexedDB `aura` |
| A-01 | Android | 安装与启动 | `MoYu-v1.0.0-release.apk` 安装成功，冷启动进入首页，无崩溃 |
| A-02 | Android | 启动屏与图标 | 深色 `#0C1017` 启动屏 + v2 光环品牌标；桌面/抽屉 `MoYu` 图标正常（含圆形/主题图标） |
| A-03 | Android | 页面与导航 | 首页/媒体库/播放列表/统计/外观切换正常；系统返回键路由回退符合预期 |
| A-04 | Android | 离线冷启 | 飞行模式 force-stop 后冷启仍可渲染本地静态包 |
| A-05 | Android | 本地导入与播放 | 系统文件选择器导入音频副本、播放/暂停/切歌/进度与元数据正常 |
| I-01 | iOS 模拟器 | 安装与启动 | `App.app` 安装启动成功；深色启动屏、首页与 SpringBoard `MoYu` v2 图标正常 |
| I-02 | iOS 模拟器 | 交互与离线 | 页面导航、返回/手势、离线冷启、本地导入/播放正常 |
| I-03 | iOS 设备 | 重签与真机安装 | 使用测试 Team 重签后真机可安装启动（需 Apple 签名身份） |
| D-01 | macOS | DMG 安装与启动 | 打开 DMG 拖入应用后启动成功；窗口/侧栏/播放坞正常，离线可用 |
| D-02 | macOS | 图标与品牌 | Dock/应用图标为 v2 深色光环品牌标；应用名 `MoYu` |
| D-03 | Windows | exe / msi 安装 | 安装成功、启动正常、WebView2 加载本地页面（未签名提示属预期） |
| D-04 | Linux | AppImage / deb / rpm | 安装或直接运行成功，窗口渲染与离线可用 |
| S-01 | 全端 | 数据与备份 | 备份导出/导入、主题切换、统计与推荐等本地能力正常；无数据外传 |

## 六、回传格式（便于定位问题）

```text
端/平台：Android 16 / iOS 27.3 Simulator / macOS 15 / Windows 11 / Ubuntu 22.04 / Web
产物文件 + SHA256：例如 android/MoYu-v1.0.0-release.apk / 776948fa...
设备或环境：机型 / OS 版本 / 浏览器或模拟器版本
复现步骤：1) … 2) … 3) …
预期结果 / 实际结果：
日志或截图：logcat / 模拟器截图 / DevTools Network 截图
```

## 七、签名与边界说明

- **Android 内测密钥**：位于本机仓库外 `~/YYC-Cube/.yyc3/keys/moyu-internal-test.keystore`（别名 `moyu-internal`，凭据仅保存在同目录未入库凭据文件）；`android/keystore.properties` 构建后已删除、未入库；正式发布必须替换为项目正式 keystore 与 GitHub Secrets，不得将内测密钥用于商店分发；
- **iOS**：模拟器包可直接运行；设备包为无签名产物，需重签；签名 IPA 需 Apple 证书与 Provisioning Profile（Secrets，不入库）；
- **Desktop**：macOS 为 ad-hoc 签名未公证，Windows/Linux 未代码签名；Windows/Linux 包由 GitHub Actions 构建产出，未在本机运行验证，首次内部实测以实际平台反馈为准；
- **优化演进范围**：Web/PWA zip 与 Android APK 已切换为优化产物（运行期 Logo 过滤 / R8）；iOS 与 Desktop 现有安装包保持同版本内测产物（原生图标已为 v2），下次构建会自动继承裁剪后的 `dist`；
- **WeChat 文件卡片图标**：微信电脑版对 `.apk` 不解析 APK 内图标而显示通用 `?`，属接收端扩展名关联行为；文件名已品牌化为 `MoYu-v1.0.0-release.apk`，另附 `MoYu-v1.0.0-icon-512.png` 用于 IM 预览；
- 真机三档机型（Android 10+ / iOS 15+）的导入/播放与系统文件选择器行为需人工验收；
- 本内测包不含任何签名材料、远端服务或分析追踪；如发现缺陷，按第六节格式回传后按门禁修复并重新封包。

## 八、关联文档

- [APK 优化演进：R8、资源裁剪与运行期 Logo 资产过滤报告](./reports/2026-12-24-APK优化演进-R8资源裁剪与Logo资产过滤报告.md)
- [MoYu（沫语）品牌修正与 APK/图标升级报告](./reports/2026-12-24-MoYu沫语品牌修正-APK命名与图标升级报告.md)
- [安装包生产-落地手册](./YYC3-音乐播放器-安装包生产-落地手册.md)
- [运维手册](./YYC3-音乐播放器-运维手册.md)
- [品牌-全端 Logo 资产引用规范](./YYC3-音乐播放器-品牌-全端Logo资产引用规范.md)
- [全端命名指导规范](./YYC3-音乐播放器-全端命名指导规范.md)
- [模板仓-多端生产包模板使用手册](./YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md)
- [文档总索引](./README.md)

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-24 | 初版：MoYu（沫语）v1.0.0 五端内测产物清单、SHA256、安装步骤、实测清单与签名边界 | YYC³ Team |
| v1.0.1 | 2026-12-24 | APK 优化演进：Release 10.0 MB→2.3 MB（R8/资源裁剪/Logo 过滤）、Web zip 6.0 MB→0.6 MB、PWA/Apple-Touch v2 图标与分享图标；同步 SHA256 与实测证据 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
