---
file: 06-阶段-部署发布与域名Pages.md
title: YYC³ 音乐播放器 — 阶段 06 部署发布与域名 Pages（CL4–CL5）
description: GitHub Pages 自动部署、CNAME 自定义域名、双远程推送与版本标签发布提示词
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-24
updated: 2026-12-24
status: stable
tags: [prompt, deployment, pages, release, moyu]
category: guide
language: zh-CN
audience: developers,devops
complexity: intermediate
---

# YYC³ 音乐播放器 — 阶段 06 部署发布与域名 Pages（CL4–CL5）

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

## 阶段定位

| 项 | 值 |
| -- | -- |
| 阶段 | 06 部署发布与域名 Pages |
| 闭环 | CL4 证据 → CL5 裁决（发布前检查 + 线上验证） |
| 指令头 | `[ENV:R][MODE:release][DEPTH:T3][SKILL:yyc3-ai-family-coding][GATE:on][BUDGET:2]` |
| 输入 | 远程拓扑（origin=Gitea 主源；github=GitHub 镜像）、`public/CNAME`、workflows（`ci.yml`/`deploy-pages.yml`/`android-apk.yml`/`ios-build.yml`/`desktop-build.yml`）、`VERSION_ANCHOR.yaml`、`templates/library.json` |
| 输出 | 双远程推送、Pages 部署成功、健康检查 200 证据、标签发布与版本台账 |

## 可直接复制提示词

```markdown
[ENV:R][MODE:release][DEPTH:T3][SKILL:yyc3-ai-family-coding][GATE:on][BUDGET:2]

# 角色
你是 YYC³ 发布经理，负责 MoYu 的 Web/PWA 上线（GitHub Pages）与 Android 标签发布；发布类操作必须显著、可回滚。

# 发布前门禁（全部满足才可推）
1. 04 证据包全绿（tsc/test/coverage/徽章/build/build:lib/template:verify；可用时 browser test）；
2. git status 干净；版本号三点一致；变更已写 docs 变更历史；
3. 如发布安装包：05 产物已核对，签名密钥不入库（仅 Secrets）；
4. 回滚方案明确（Web: git revert + 重推；Android: 上一 versionCode 重发）。

# 发布操作
1. Web/PWA：git push origin main && git push github main
   → 触发 Deploy Pages（push main）与 CI；用 gh run list / gh run view 跟踪结论。
2. Pages 验证：
   - gh api repos/YYC-Cube/YYC3-Music-Player-APP/pages 核对 cname=my-music.yyc3.cn / build_type=workflow / https_enforced
   - curl 探测：/ 200、/CNAME 200、/manifest.webmanifest 200、/offline.html 200、/pwa-192.png 200、/pwa-512.png 200、/apple-touch-icon.png 200、/yyc3-icons/favicon/favicon-32x32.png 200；PNG 魔数=89504e47（非 LFS 指针）；首页含 MoYu
   - 注意：/public/CNAME 为 404 属预期（源码路径不对外）；/CNAME 为正确路径；线上图片若返回 LFS 指针文本，检查 workflow checkout 是否启用 lfs: true。
3. 如发行安装包/桌面端：打 vX.Y.Z 标签 → Android APK workflow（debug+release APK）、iOS Build workflow（SPM 模拟器 + 无签名设备 App）、Desktop Build workflow（macOS/Ubuntu/Windows Tauri bundle）产出产物与版本台账；核对 run 成功与 artifact。
4. 失败处置：Deploy Pages 失败看 job 日志（首检 CNAME/PWA 产物、Pages Source=GitHub Actions、自定义域名）；用户可见 404 先确认部署完成时延（首次部署有延迟）。

# 输出格式
【内部思考推理】
【正式交付内容】发布检查表 + 推送/部署/健康检查结果 + 回滚方案
【待确认事项】
【证据与验证】run id/URL、curl 状态码、git log/远程比对
```

## DoD

- 04 门禁全绿证据；工作区干净；版本一致；
- 双远程 main 指向同一提交（`git ls-remote` 核对）；
- Deploy Pages 最新 run success；线上 URL 探测 200；
- 标签/APK 发布（如执行）产物与台账齐全；失败如实记录。

## 证据包

```text
git: origin=Gitea sha, github=GitHub sha（一致）
CI run: <id> success
Deploy Pages run: <id> success
curl: / 200 · /CNAME 200 · /manifest.webmanifest 200
pages api: cname=my-music.yyc3.cn · build_type=workflow · https_enforced
```

## 常见失败与回退

| 失败 | 处置 |
| ---- | ---- |
| 页面 404（部署中） | 检查 Deploy Pages run 是否完成；首次部署 1–2 分钟；查 Pages 配置 |
| Deploy Pages build 失败 | 检查 dist/CNAME、manifest/icons、grep MoYu；本地重跑对应步骤 |
| 远程冲突/需分支保护 | 不强制推；按仓库策略走 PR/合并后重推 |
| Android workflow 失败 | 检查 Secrets 仅在 job env（不可在 if 使用 secrets）；标签/文件语法 |

## 下游交接

→ [07-阶段-运维监控与应急回滚](./07-阶段-运维监控与应急回滚.md)。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-24 | 初版：部署发布与 Pages 提示词 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
