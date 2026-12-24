---
file: YYC3-音乐播放器-品牌-全端Logo资产引用规范.md
title: YYC³ 音乐播放器 — 全维度全端 Logo 资产引用规范
description: yyc3-icons 品牌资产在 Web/iOS/PWA/Android/桌面预留端的全端点引用矩阵、校验方法与纪律
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-24
updated: 2026-12-24
status: stable
tags: [brand, logo, icons, multi-platform]
category: design
language: zh-CN
audience: developers,designers
complexity: intermediate
---

# YYC³ 音乐播放器 — 全维度全端 Logo 资产引用规范

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

## 1. 资产源（唯一事实源）

本仓品牌图标唯一来源：[`public/yyc3-icons/`](../public/yyc3-icons/)（言语云 YanYu Cloud Logo，YYC³ 家族统一图资集）。

| 平台目录 | 内容 | 说明 |
| -------- | ---- | ---- |
| `favicon/` | `favicon-16x16.png`、`favicon-32x32.png`、`favicon-48x48.png`、`favicon-96x96.png`、`favicon.ico`（内嵌 16/32/48 三档） | **Web 浏览器唯一 favicon 源** |
| `ios/AppIcon.appiconset/` | 20×20 → 1024×1024 全套 + `Contents.json` | iOS 主屏 / AppIcon 源 |
| `android/mipmap-*/` | ldpi/mdpi/hdpi/xhdpi/xxhdpi/xxxhdpi `ic_launcher.png` + `playstore-icon.png`（512×512） | Android 启动器 / Play 商店源 |
| `windows/windows/` | `icon-16.png` … `icon-128.png` 等 | Windows 应用包/桌面图标源 |
| `macos/AppIcon.iconset/` | 16×16 @1x@2x → 512×512@2x | macOS 应用包/桌面图标源 |
| `tvos/`、`watchos/` | AppIcon / TopShelf / watch 全套 | tvOS / watchOS 预留 |

> 派生资产（非源，由 `scripts/generate-brand-icons.py` 按 v2 视觉生成，不再与源图逐字节相等）：
> - `public/pwa-192.png`：192×192 不透明 RGB（`#0C1017` 深色画布 + `#78E3FF` 声波光环 + 居中品牌标）
> - `public/pwa-512.png`：512×512 不透明 RGB（同 v2 视觉，替代透明白标源图，避免浅底不可见）
> - `public/pwa-maskable-512.png`：512×512 不透明 RGB 安全区（Logo 比例 0.46，maskable 合规）
> - `public/apple-touch-icon.png`：180×180 不透明 RGB（iOS 主屏 v2 图标）

## 2. 全端引用矩阵（当前已校准）

| 端 / 端点 | 引用位置 | 引用路径 | 规格 | 状态 |
| --------- | -------- | -------- | ---- | ---- |
| Web favicon (ico) | `index.html` | `/yyc3-icons/favicon/favicon.ico` | 16/32/48 多规格 | ✅ |
| Web favicon 32 | `index.html` | `/yyc3-icons/favicon/favicon-32x32.png` | 32×32 | ✅ |
| Web favicon 16 | `index.html` | `/yyc3-icons/favicon/favicon-16x16.png` | 16×16 | ✅ |
| iOS 主屏 apple-touch | `index.html` | `/apple-touch-icon.png` | 180×180，v2 不透明 RGB | ✅ |
| PWA manifest any 192 | `vite.config.ts` manifest | `pwa-192.png` | 192×192，v2 不透明 RGB | ✅ |
| PWA manifest any 512 | `vite.config.ts` manifest | `pwa-512.png` | 512×512，v2 不透明 RGB | ✅ |
| PWA manifest maskable | `vite.config.ts` manifest | `pwa-maskable-512.png`（v2 安全区） | 512×512 不透明 RGB | ✅ |
| 应用内导航品牌标（rail/全宽） | `src/components/Navigation.tsx` | `/yyc3-icons/favicon/favicon-48x48.png` | 48（CSS 22/24） | ✅ |
| 运行期 Logo 资产白名单 | `scripts/runtime-public.mjs` + `vite.config.ts publicDir` | 构建期仅复制 favicon + v2 PWA/Apple-Touch + 站点必需文件至临时 public；跨平台源库仅保留仓库 | dist 1.4 MB / APK assets 1.26 MB | ✅ 已过滤 |
| Android 原生启动器图标（四层 v2） | `android/app/src/main/res/mipmap-*/ic_launcher.png`（legacy 不透明 RGB）、`ic_launcher_round.png`、`ic_launcher_foreground.png`（adaptive 108dp 安全区）、`ic_launcher_monochrome.png` + `mipmap-anydpi-v26/v33` XML | 由 `ios/Icon-App-1024x1024@1x` 品牌标派生：`#0C1017` 深色画布 + `#78E3FF` 声波光环 + 居中品牌标（沫语“声波之沫”视觉）；背景色 `#0C1017` | 48–192 legacy / 108–432 adaptive | ✅ 规格与真实 PNG 校验通过（不再与源图逐字节相等） |
| Android 品牌启动图 | `android/app/src/main/res/drawable*/splash.png`（11 个尺寸） | 全部替换默认蓝色 Capacitor 启动图 | 保持原尺寸、不透明 RGB | ✅ 11/11 派生深色启动图 |
| Android 12+ 系统启动屏主题 | `android/app/src/main/res/values/styles.xml` | `windowSplashScreenBackground=@color/ic_launcher_background`（`#0C1017`）+ `postSplashScreenTheme=@style/AppTheme.NoActionBar` | 与深色启动图一致，避免系统默认浅底 | ✅ 模拟器截图验收通过 |
| Android 商店图标 | `public/yyc3-icons/android/playstore-icon.png` | 512×512 | 上架素材 | ✅ |
| 分享/OG 图 | `vite.config.ts` siteConfiguration + `public/thumbnail.png` | `/thumbnail.png` | 1200×630 | ✅ |
| README 顶图/音乐中图 | `README.md` | `public/yyc3-family.png`（1800×450）、`public/yyc3-dong-music.png`（1804×452） | 原尺寸；仅文档展示，不进入 `dist`/安装包 | ✅ |
| iOS App 图标（v2） | `ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png` | 由 `ios/Icon-App-1024x1024@1x` 派生：`#0C1017` 深色画布 + 声波光环 + 居中品牌标（与 Android legacy 同视觉） | 1024×1024 RGB 无 alpha | ✅ 已生成（App Store 合规） |
| iOS 启动图（v2） | `ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732*.png` | 深色画布 + 声波光环 + 居中品牌标 | 2732×2732 RGB | ✅ 3 档 |
| 桌面端图标（macOS/Windows/Linux，v2） | `src-tauri/icons/` | 由 v2 iOS AppIcon 经 `tauri icon` 生成（已移除多余移动端子目录） | 32/64/128/128@2x PNG + `icon.icns` + `icon.ico` + Square* | ✅ 已生成 |
| tvOS / watchOS | 预留 | `public/yyc3-icons/{tvos,watchos}/` | 全套 | 📦 扩展预留（仅源库留存，不打入运行包） |
| 分享预览图标 | 产物目录 `MoYu-v1.0.0-icon-512.png` | 由 v2 `pwa-512.png` 提供 | 512×512 不透明 RGB | ✅ 供 IM 分享预览（WeChat 文件卡 `?` 属接收端扩展名关联） |

## 3. 校验证据与命令

```bash
# 运行期 v2 图标规格核验（不透明 RGB；非源图哈希）
sips -g pixelWidth -g pixelHeight -g hasAlpha public/pwa-192.png public/pwa-512.png public/pwa-maskable-512.png public/apple-touch-icon.png
# Android / iOS 派生图标规格核验（v2：不透明/透明 + 安全区）
sips -g pixelWidth -g pixelHeight -g hasAlpha android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png          # 192 RGB
sips -g pixelWidth -g pixelHeight -g hasAlpha android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_foreground.png  # 432 RGBA
sips -g pixelWidth -g pixelHeight -g hasAlpha android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_monochrome.png  # 432 RGBA
sips -g pixelWidth -g pixelHeight -g hasAlpha ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png    # 1024 RGB
# 重新派生（需 Pillow；iOS/Android 图标与启动图 + Web/PWA/Apple-Touch v2；Tauri 图标用 tauri icon）
python3 scripts/generate-brand-icons.py
pnpm exec tauri icon ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png --output src-tauri/icons
# 构建产物核验（运行期只保留正确 Logo，无跨平台源库/展示图）
pnpm build
find dist -type f \( -name "*.png" -o -name "*.ico" \) | sort
grep -o 'href="/yyc3-icons/[^"]*"' dist/index.html
cat dist/manifest.webmanifest
# 自动化守护（模板仓校验，含 Android 四层图标/11 张启动图/APK 命名/运行期 Logo 过滤）
pnpm run template:verify
```

## 4. 纪律

- **禁止**引用 `yyc3-icons` 之外的旧 logo、`favicon.svg`、外链图片或历史品牌图资；
- **按平台选目录**：Web favicon→`favicon/`，iOS→`ios/`，Android→`android/`，Windows→`windows/`，macOS→`macos/`；不得跨平台混用（旧实现曾用 windows 图当 favicon、android 图当 Web 品牌标，已纠正）；
- maskable 必须不透明底 + 安全区（由 `yyc3-icons` 派生，禁止直接拿透明方图充当）；
- CSP `img-src 'self' blob: data:` 下只允许同源/内联资源，新增图标不得引入外链；
- 替换图标后必须运行 `pnpm run template:verify` 与 `pnpm build` 复核产物；
- Android 图标变更时由 `python3 scripts/generate-brand-icons.py` 从 `yyc3-icons/ios` 1024 源图重派（PWA/Apple-Touch v2 派生图标与源图不逐字节相等，`template:verify` 改为校验不透明 RGB 规格与引用路径）；
- iOS 图标必须保持 1024×1024 不透明 RGB（App Store 不允许 alpha），启动图 2732×2732；桌面图标由 1024 源图经 `pnpm exec tauri icon ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png --output src-tauri/icons` 重生；
- Android 图标为四层派生（legacy 不透明 RGB / round RGBA / adaptive foreground 安全区 RGBA / monochrome RGBA）+ 11 张深色启动图 + `values/styles.xml` 深色系统启动主题，统一由 `python3 scripts/generate-brand-icons.py` 从 `yyc3-icons/ios` 1024 源图生成；修改源图后须重生 Android/iOS/Desktop/Web 四端资产并跑 `pnpm run template:verify`；
- **运行期 Logo 白名单**：`public/yyc3-icons/` 全端源库保留于仓库，但 Vite 构建经 `scripts/runtime-public.mjs` 仅复制运行期正确 Logo（favicon + v2 PWA/Apple-Touch + 站点必需文件）；禁止把跨平台源库（tvos/watchos/macos/windows/ios 全量/android 全量）或 README 展示图重新带入 `dist`/APK；`template:verify` 与构建期 `assertRuntimeDist` 双重门禁。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-24 | 初版：全端 Logo 引用矩阵校准与审计证据 | YYC³ Team |
| v1.0.1 | 2026-12-24 | 补齐 iOS AppIcon/启动图与桌面端 `src-tauri/icons` 引用矩阵 | YYC³ Team |
| v1.0.2 | 2026-12-24 | 图标设计 v2 升级：Android 四层图标 + 11 张启动图 + iOS/Desktop 声波光环视觉；证据与重生命令更新 | YYC³ Team |
| v1.0.3 | 2026-12-24 | 补充 Android 12+ 系统启动屏深色主题（`windowSplashScreenBackground`）与模拟器验收；修正 Android 派生图标哈希纪律 | YYC³ Team |
| v1.0.4 | 2026-12-24 | PWA/Apple-Touch 切换 v2 不透明品牌图标；新增运行期 Logo 资产白名单（dist/APK 仅正确 Logo）与分享预览图标；同步门禁/命令 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
