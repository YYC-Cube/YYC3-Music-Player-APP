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

> 派生资产（非源，由 `yyc3-icons` 按规范生成）：
> - `public/pwa-192.png` ≡ `public/yyc3-icons/android/mipmap-xxxhdpi/ic_launcher.png`（192×192，md5 一致 `8397b3ee…`）
> - `public/pwa-512.png` ≡ `public/yyc3-icons/android/playstore-icon.png`（512×512，md5 一致 `41657837…`）
> - `public/pwa-maskable-512.png`：`ios/Icon-App-1024x1024@1x` 缩至 300px 居中 + 不透明底 `#0c1017`（安全区合规）

## 2. 全端引用矩阵（当前已校准）

| 端 / 端点 | 引用位置 | 引用路径 | 规格 | 状态 |
| --------- | -------- | -------- | ---- | ---- |
| Web favicon (ico) | `index.html` | `/yyc3-icons/favicon/favicon.ico` | 16/32/48 多规格 | ✅ |
| Web favicon 32 | `index.html` | `/yyc3-icons/favicon/favicon-32x32.png` | 32×32 | ✅ |
| Web favicon 16 | `index.html` | `/yyc3-icons/favicon/favicon-16x16.png` | 16×16 | ✅ |
| iOS 主屏 apple-touch | `index.html` | `/yyc3-icons/ios/AppIcon.appiconset/Icon-App-60x60@3x.png` | 180×180 | ✅ |
| PWA manifest any 192 | `vite.config.ts` manifest | `yyc3-icons/android/mipmap-xxxhdpi/ic_launcher.png` | 192×192 | ✅ |
| PWA manifest any 512 | `vite.config.ts` manifest | `yyc3-icons/android/playstore-icon.png` | 512×512 | ✅ |
| PWA manifest maskable | `vite.config.ts` manifest | `pwa-maskable-512.png`（yyc3-icons 派生） | 512×512 安全区 | ✅ |
| 应用内导航品牌标（rail/全宽） | `src/components/Navigation.tsx` | `/yyc3-icons/favicon/favicon-48x48.png` | 48（CSS 22/24） | ✅ |
| Android 原生启动器图标 | `android/app/src/main/res/mipmap-*/ic_launcher*.png` | 由 `public/yyc3-icons/android/mipmap-*/` 同步 | ldpi–xxxhdpi | ✅ 5 档哈希一致 |
| Android 商店图标 | `public/yyc3-icons/android/playstore-icon.png` | 512×512 | 上架素材 | ✅ |
| 分享/OG 图 | `vite.config.ts` siteConfiguration + `public/thumbnail.png` | `/thumbnail.png` | 1200×630 | ✅ |
| README 顶图/音乐中图 | `README.md` | `public/yyc3-family.png`（1800×450）、`public/yyc3-dong-music.png`（1804×452） | 原尺寸 | ✅ |
| iOS App 图标 | `ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png` | 由 `ios/Icon-App-1024x1024@1x` 合成（`#0c1017` 不透明底） | 1024×1024 RGB 无 alpha | ✅ 已生成（App Store 合规） |
| iOS 启动图 | `ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732*.png` | 深色画布 + 居中品牌标 | 2732×2732 RGB | ✅ 3 档 |
| 桌面端图标（macOS/Windows/Linux） | `src-tauri/icons/` | 由 `ios/Icon-App-1024x1024@1x` 经 `tauri icon` 生成 | 32/64/128/128@2x PNG + `icon.icns` + `icon.ico` + Square* | ✅ 已生成 |
| tvOS / watchOS | 预留 | `public/yyc3-icons/{tvos,watchos}/` | 全套 | 📦 扩展预留 |

## 3. 校验证据与命令

```bash
# 图标哈希对应（实测）
md5 -q public/pwa-192.png    # 8397b3ee1b81dbbfad62fad46a068027  = android/mipmap-xxxhdpi/ic_launcher.png
md5 -q public/pwa-512.png    # 4165783749d41f52bb25c250fb379ebb  = android/playstore-icon.png
# Android res 与 yyc3-icons 5 档哈希一致（mdpi/hdpi/xhdpi/xxhdpi/xxxhdpi）
# 构建产物核验
pnpm build
grep -o 'href="/yyc3-icons/[^"]*"' dist/index.html
cat dist/manifest.webmanifest
# 自动化守护（模板仓校验）
pnpm run template:verify
```

## 4. 纪律

- **禁止**引用 `yyc3-icons` 之外的旧 logo、`favicon.svg`、外链图片或历史品牌图资；
- **按平台选目录**：Web favicon→`favicon/`，iOS→`ios/`，Android→`android/`，Windows→`windows/`，macOS→`macos/`；不得跨平台混用（旧实现曾用 windows 图当 favicon、android 图当 Web 品牌标，已纠正）；
- maskable 必须不透明底 + 安全区（由 `yyc3-icons` 派生，禁止直接拿透明方图充当）；
- CSP `img-src 'self' blob: data:` 下只允许同源/内联资源，新增图标不得引入外链；
- 替换图标后必须运行 `pnpm run template:verify` 与 `pnpm build` 复核产物；
- Android 图标变更时，同步 `public/yyc3-icons/android/` 与 `android/app/src/main/res/mipmap-*/` 两处并验证哈希；
- iOS 图标必须保持 1024×1024 不透明 RGB（App Store 不允许 alpha），启动图 2732×2732；桌面图标由 1024 源图经 `pnpm exec tauri icon ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png --output src-tauri/icons` 重生。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-24 | 初版：全端 Logo 引用矩阵校准与审计证据 | YYC³ Team |
| v1.0.1 | 2026-12-24 | 补齐 iOS AppIcon/启动图与桌面端 `src-tauri/icons` 引用矩阵 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
