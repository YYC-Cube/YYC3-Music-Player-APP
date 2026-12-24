---
file: YYC3-音乐播放器-FigmaMake-移除归档.md
title: YYC³ 音乐播放器 — .figma/make 移除归档
description: Figma Make 平台目录移除归档 — 关键不可缺内容（站点配置/脚本职责）的保全记录与去向
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-24
updated: 2026-12-24
status: archived
tags: [archive, figma-make]
category: archive
language: zh-CN
audience: developers,release-managers
complexity: basic
---

# YYC³ 音乐播放器 — `.figma/make` 移除归档

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_

## 移除说明

2026-12-24 按指令移除 `.figma/make/`（Figma Make 平台集成目录）。该目录承载平台侧的
安装/部署/语言服务脚本与站点元数据；移除后本项目脱离 Figma Make 平台工作流，
开发与发布全部走本地工具链 + CI（GitHub Actions）+ 双远程（Gitea 主源 / GitHub 镜像）。

## 关键不可缺内容与去向

### 1. 站点外壳配置（`site.json`）→ 已内联 `vite.config.ts`

```json
{
  "title": "MoYu — 你的个人声音空间",
  "description": "MoYu 是一款免费、本地优先的音乐播放器。导入一次歌曲，即可创建播放列表、切换精美主题、观看实时波形并查看收听统计。无需账号、无跟踪，你的音乐永不离开设备。",
  "language": "zh-CN",
  "robots": { "index": false },
  "accessibility": { "addBypassLinks": false, "ignoreReducedMotion": false },
  "icons": { "icon": "" },
  "openGraph": { "image": "/thumbnail.png" }
}
```

> 原文件 title/description 为 AURA 品牌，2026-12-24 品牌切换为 MoYu 后内联；
> `vite.config.ts` 的 `figmaSiteConfiguration` 插件读取该常量注入 HTML 外壳
> （title/description/OG/robots/favicon 与 noindex 中间件）。

### 2. 平台脚本职责（移除前实录）

| 文件 | 内容 | 移除后替代 |
| ---- | ---- | ---------- |
| `install` | `pnpm install --prefer-offline --frozen-lockfile` | 本地/CI 直接执行同命令 |
| `dev` | `pnpm run dev --force`（重启时重建依赖图） | `pnpm dev`（本地 Vite，8443 端口由环境注入） |
| `deploy` | `pnpm run build && figma make deploy --build-dir dist` | GitHub Actions：push main → Pages（CNAME `my-music.yyc3.cn`） |
| `deploy-preview` | development 模式构建 + 平台预览部署 | 本地 `pnpm build --mode development` 产 sourcemap 包 |
| `format` | `pnpm run format -- "$@"` | `pnpm format`（oxfmt；注意其内联类型分隔符 bug，见运维手册） |
| `langserver` | `vtsls --stdio`（平台内置 LSP） | 编辑器自带 TS 语言服务 |
| `analyze-routes` | `figma-analyze routes` | 无平台依赖，废弃 |
| `dev.json` | 平台重启监听：`installOn: [package.json, pnpm-lock.yaml]`，`restartOn: []` | Vite 自身 HMR 已覆盖应用源码重启语义 |
| `kit.json` | `{"metadata": {}, "fonts": []}`（空 Kit 声明） | 无内容，无需迁移 |
| `kit-seed-version` | `make-kit-overlay-v1`（平台模板版本标记） | 无内容，随目录移除 |
| `npm-package-publishing-v1` | `platform-orchestrated`（发布模式标记） | 套件发布改走 `pnpm build:lib` + 人工 npm 流程 |

### 3. 与构建的耦合解除

`vite.config.ts` 原以 `import siteConfiguration from "./.figma/make/site.json"` 引用该目录
（唯一直接依赖）。移除前已改为内联常量，构建链零依赖 `.figma/`。
`vite.config.ts` 中的 Figma Make 辅助插件（错误浮层重放、HMR 边界回退、Kit 预览路由）
不依赖该目录，保留服务于本地 dev server。

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-24 | 初版：目录移除 + 关键内容归档（站点配置内联 vite.config.ts） | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
