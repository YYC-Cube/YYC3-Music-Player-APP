---
file: YYC3-音乐播放器-项目记录-压缩检索与需求总结.md
title: YYC³ 音乐播放器 — 项目记录压缩检索与需求总结
description: MoYu 项目全链路记录压缩：需求台账、关键事实与不变量、资产地图、AI 上下文摘要与遗留事项
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-24
updated: 2026-12-24
status: stable
tags: [record, requirements, summary, moyu]
category: project
language: zh-CN
audience: developers,managers,stakeholders
complexity: intermediate
---

# YYC³ 音乐播放器 — 项目记录压缩检索与需求总结

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

## 1. 一句话定位

**MoYu**（原 AURA）— 免费、本地优先的音乐播放器：Web/PWA 基准端 + Android 安装包（Capacitor 8 模式 B）；无账号、无追踪、音频与元数据全部留在设备本地。

## 2. 记录来源（检索范围）

| 来源 | 路径 | 用途 |
| ---- | ---- | ---- |
| 试点会话日志 | `docs/logs/2026-12-18-yyc3-music-player-app-试点审查-会话日志.md` | 2026-12-18 基线/CI/问题清单 |
| 品牌化审核报告 | `docs/reports/2026-12-18-yyc3-music-player-app-国际化与品牌化闭环审核报告.md` | Logo 端点、中文化、i18n |
| 试点总结报告 | `docs/reports/2026-12-18-yyc3-music-player-app-试点总结报告与建议.md` | 模板推广、验证结果 |
| 团队标规 SSOT | `~/YYC-Cube/docs/YYC3-团队通用-标规文档/` | 多端适配、安装生产、文档闭环、命名规范、标头标尾 |
| 团队标规体系（全量） | `/Users/yanyu/YANYUCLOUDCUBE/YYC3-团队通用-标规体系/` | 多环境闭环提示词体系、验收提示词库、开发协同规范 |
| 项目 Hub | `/Users/yanyu/YYC-Cube/YYC3-APP-HUB.html` | 项目全景/模板库/CI-CD 快照（扫描时点数据） |
| 本仓运行手册 | `docs/YYC3-音乐播放器-运维手册.md`、`docs/YYC3-音乐播放器-安装包生产-落地手册.md` | 当前运维与封装操作规程 |

## 3. 需求台账（时间线压缩）

| # | 需求/决策 | 落地结果 | 状态 |
| - | -------- | -------- | ---- |
| 1 | 试点全局审查、基线补齐、CI、双语 README、社区四件套 | 完成；CI 双 job 绿；覆盖率门禁与徽章校验上线 | ✅ |
| 2 | 全链路中文化 + `@yyc3/i18n-core` 接入 | 中文默认 + 语言持久化；`zh-CN` | ✅ |
| 3 | 全端点品牌 Logo（历史阶段） | 现统一至 `public/yyc3-icons/`，全端引用见品牌规范 | ✅ |
| 4 | 安装生产 Phase 1（Capacitor 8 模式 B） | `android/` 壳工程、桥接层、SW 换轨、版本锚点、APK 产线 | ✅ |
| 5 | 文档架构清理 | 删除 `plans/`、`.figma/`、第三方工具状态；`.gitignore` 防复发 | ✅ |
| 6 | AURA→MoYu 全局品牌切换 | 源码/配置/测试/文档/Android/工作流全量；IndexedDB 库名保留 `aura` 兼容 | ✅ |
| 7 | `guidelines/`→`docs/`、运维手册、`.figma/` 归档 | 设计指导集 + 运维手册 + FigmaMake 移除归档 | ✅ |
| 8 | 44 仓文档治理（development 工作区） | 43 仓 `.figma` 清除、28 仓标规指针化、每仓运维手册/设计指导/归档 | ✅ |
| 9 | GitHub Pages 自动部署 + `public/CNAME` + CI 完善 | `deploy-pages.yml`、`my-music.yyc3.cn` 在线 200、CI 修复 | ✅ |
| 10 | Android APK 封装与实测 | debug APK 11MB；模拟器启动/UI/桥接/返回键/离线首启全过 | ✅ |
| 11 | Logo 全维度全端引用校准 | favicon→`yyc3-icons/favicon`、apple-touch→v2 `apple-touch-icon.png`、manifest→v2 `pwa-192/512.png`+`pwa-maskable-512.png`、UI→favicon-48 | ✅ |
| 12 | 全链路阶段提示词闭环文档 | `docs/YYC3-音乐播放器-全链路提示词闭环/`（总纲 + 00–08） | ✅ |
| 13 | 多端生产包项目模板仓 | `TEMPLATE.md`、`template.manifest.json`、`scripts/init-template.mjs`、`scripts/verify-template.mjs`、模板手册 | ✅ |
| 14 | APK 优化演进与 Logo 正确使用 | R8 + `shrinkResources`；运行期 public 白名单过滤；Release APK 10.0 MB→2.3 MB、Web zip 6.0 MB→0.6 MB；PWA/Apple-Touch v2 不透明图标；模拟器与 25 项 PWA 测试通过 | ✅ |

## 4. 关键事实与不变量（不可破坏）

| 项 | 值 |
| -- | -- |
| 产品品牌 | **MoYu（沫语）**（展示层）；标识符 ASCII `YYC3` |
| 包名 / 应用 ID | `yyc3-music-player-app` / `com.yyc3.music` |
| 版本锚点 | `VERSION_ANCHOR.yaml`：web `1.0.0` ↔ Android `1.0.0(10000)` |
| 自定义域名 | `my-music.yyc3.cn`（`public/CNAME` → `dist/CNAME` → 站点 `/CNAME`） |
| 远程拓扑 | `origin` = Gitea 主源（`http://192.168.3.45:8026/yyc3/YYC3-Music-Player-APP.git`）；`github` = GitHub 镜像（Pages/CI） |
| 安装包加载模式 | **模式 B**：`vite build → cap sync → android/` 本地静态打包 |
| 持久化 | IndexedDB 库名 **`aura`**（保留兼容，禁止改名） |
| 安全不变量 | 零上传/零追踪；严格 CSP；备份/主题全量校验；密钥不入库 |
| 工作流 | `ci.yml`（质量门禁 + Chromium 浏览器测试）、`deploy-pages.yml`（Pages + PNG 魔数探测）、`android-apk.yml`（APK，`v*` 标签）；全部 checkout `lfs: true` |
| Git LFS | 图标/启动图/gradle-wrapper.jar 由 Git LFS 跟踪；本地 `git lfs pull`，CI 必须 `lfs: true`（否则线上 PNG 变 130B 指针）；`template:verify` 校验真实内容与 PNG 魔数 |
| 模板仓状态 | Gitea 主源 `template: true`；GitHub 镜像含 LFS 受 GitHub 限制不可设为 Template repository；本仓为五端模板库（`templates/library.json` + `template:info/init/verify`） |
| 端能力边界 | **五端全部 ready**：Web / PWA / Android（Capacitor 8）/ iOS（Capacitor 8 SPM，iOS 15+）/ Desktop（Tauri 2，macOS/Windows/Linux） |

## 5. 压缩检索摘要（可直接注入 AI 会话上下文）

```text
项目：MoYu（YYC3-Music-Player-APP）本地优先音乐播放器，React 19 + Vite 8 + TS 5.7 + Tailwind v4 + PWA + Capacitor 8(Android)。
标识：包 yyc3-music-player-app；appId com.yyc3.music；版本 1.0.0 / Android 1.0.0(10000)（VERSION_ANCHOR.yaml）。
域名：https://my-music.yyc3.cn（public/CNAME；Pages Actions 部署；站点根 /CNAME 200，/public/CNAME 404 属预期）。
远程：origin=Gitea 主源；github=GitHub 镜像；推送双推 origin + github main。
命令：pnpm run format:check · pnpm exec tsc --noEmit · pnpm test · pnpm test:coverage · node scripts/update-coverage-badge.mjs --check · pnpm build · pnpm build:lib · pnpm test:browser · pnpm cap:sync · pnpm android:debug / android:release · pnpm ios:sync / ios:debug / ios:release · pnpm desktop:dev / desktop:debug / desktop:build · pnpm template:info / init / verify。
铁律：本地优先零上传；IndexedDB 库名 aura 不改；CSP 严格；密钥不入库；模式 B 上架；LFS 资源 checkout/构建必须 lfs: true；文档改一次带标头标尾/变更历史；事实以实测为准。
文档：docs/README.md（索引）· 全链路提示词闭环 · 项目记录压缩总结 · 模板库多端矩阵 · iOS/桌面端设计规范 · 品牌全端Logo规范 · 运维手册 · 安装包落地手册 · 模板仓手册。
模板：模板库 templates/library.json（五端 ready）；Gitea 主源 template=true；GitHub 镜像因 LFS 不支持 Template repository；新项目克隆/模板派生后运行 scripts/init-template.mjs。
原生端：iOS = Capacitor 8.7 SPM（iOS 15.0+，无 CocoaPods，xcodebuild 模拟器+无签名设备验证）；Desktop = Tauri 2（复用 dist，core:default 最小权限，无网络/fs/shell 插件，desktop:debug 构建并冒烟）。
```

## 6. 资产地图

| 类别 | 路径 |
| ---- | ---- |
| Web/PWA 入口 | `index.html`、`src/main.tsx`、`src/App.tsx`、`vite.config.ts` |
| 核心域逻辑 | `src/state.tsx`、`src/storage.ts`、`src/playback.ts`、`src/importer.ts`、`src/backup.ts`、`src/security.ts`、`src/recommendations.ts`、`src/statistics.ts` |
| 多端适配 | `src/native/bridge.ts`、`android/`、`capacitor.config.ts` |
| 品牌图资 | `public/yyc3-icons/`（全端源库）、`public/pwa-192.png`、`public/pwa-512.png`、`public/pwa-maskable-512.png`、`public/apple-touch-icon.png`（v2 不透明派生）、`public/thumbnail.png` |
| 构建优化 | `scripts/runtime-public.mjs`（运行期 public 白名单过滤）、`android/app/proguard-rules.pro`、`scripts/generate-brand-icons.py` |
| 工作流 | `.github/workflows/ci.yml`、`deploy-pages.yml`、`android-apk.yml` |
| 模板化/模板库 | `TEMPLATE.md`、`template.manifest.json`、`templates/library.json`、`scripts/template-info.mjs`、`scripts/init-template.mjs`、`scripts/verify-template.mjs` |
| 原生工程（iOS/Desktop） | `ios/`（App.xcodeproj + CapApp-SPM + Assets.xcassets）、`src-tauri/`（Cargo.toml + tauri.conf.json + capabilities + icons） |

## 7. 遗留与边界

- 真机三档机型能力矩阵（Android 10+ / iOS 15+）与系统文件选择器导入/播放需人工验收；
- iOS 本机已通过 Xcode 27.3 模拟器与无签名设备双构建；2026-12-24 安装 `iOS 27.3 (24C64)` Simulator Runtime 后在 `iPhone 18 Pro` 完成模拟器运行截图验收（深色启动屏、首页 UI、SpringBoard v2 图标，无崩溃）；`ios-build.yml` 远端手动构建 success；
- 桌面端 Tauri 2 已在本机 macOS 完成 debug bundle 构建与窗口冒烟（截图确认 UI 渲染）；`desktop-build.yml` 远端 macOS/Ubuntu/Windows 三平台构建 success；macOS 公证 / Windows 代码签名凭据为发布阶段预留；
- 覆盖率为 67.08% stmts（Branch 55.02% / Lines 68.05%），持续提升计划见测试阶段提示词；
- Hub 中本项目条目已按 2026-12-24 状态更新（模版库新增 `YYC3-Template-MultiPlatform`），最新状态以本仓文档与远程为准。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-24 | 初版：基于记录与标规体系压缩检索形成需求总结 | YYC³ Team |
| v1.0.1 | 2026-12-24 | 回填 iOS 模拟器运行验收、远端 iOS/Desktop 三端构建、沫语/APK/图标 v2 与最新覆盖率 | YYC³ Team |
| v1.0.2 | 2026-12-24 | 回填 APK 优化演进（R8/资源裁剪/运行期 Logo 过滤）、PWA/Apple-Touch v2 图标与需求台账第 14 项 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
