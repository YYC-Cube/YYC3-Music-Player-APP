---
file: README.md
title: YYC³ 音乐播放器 — 全链路阶段提示词闭环（索引与使用手册）
description: MoYu 全链路阶段提示词闭环总索引 — 阶段地图、指令头、加载顺序、证据包与 00–08 阶段文档导航
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-24
updated: 2026-12-24
status: stable
tags: [prompt, closed-loop, multi-env, index, moyu]
category: guide
language: zh-CN
audience: developers,managers
complexity: intermediate
---

# YYC³ 音乐播放器 — 全链路阶段提示词闭环（索引与使用手册）

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

## 核心理念

**五高架构**：高可用 | 高性能 | 高安全 | 高扩展 | 高智能
**五标体系**：标准化 | 规范化 | 自动化 | 可视化 | 智能化
**五化转型**：流程化 | 数字化 | 生态化 | 工具化 | 服务化
**五维评估**：时间维 | 空间维 | 属性维 | 事件维 | 关联维

## 一、这是什么

依据《YYC³ 团队通用-标规体系 / YYC3-项目开发-智能协同 / 多环境闭环提示词体系》与《YYC3-项目闭环-验收系统 / 90-验收提示词库》，结合本仓 2026-12-18 起的全部记录（见 [项目记录压缩总结](../YYC3-音乐播放器-项目记录-压缩检索与需求总结.md)）生成的**本项目专用全链路阶段提示词闭环文档**。

- **不是**泛用模板，而是把 YYC³ 提示词范式（指令头 DSL、七要素、六环闭环、LV0–LV5、证据包、裁决回灌）落到 MoYu 仓的**可直接复制运行的阶段提示词**；
- 覆盖 **需求 → 设计 → 开发 → 测试 → 多端封装 → 部署 → 运维 → 验收回灌** 全链路；
- 每个阶段均给出：指令头、事实源、提示词正文、DoD、证据包、失败回退、下游交接。

## 二、阶段地图

| 文档 | 阶段 | CL 环 | 环境 | 目标 LV | 产出 |
| ---- | ---- | ----- | ---- | ------- | ---- |
| [00-总纲-闭环模型与提示词范式](./00-总纲-闭环模型与提示词范式.md) | 总控 | CL1–CL6 | L/P/U/R | — | 指令头、七要素、六环、DoD 总表、红线 |
| [01-阶段-需求检索与验收基准](./01-阶段-需求检索与验收基准.md) | 需求 | CL1 | L | LV2 | 需求台账、验收基准、用例矩阵骨架 |
| [02-阶段-架构设计与品牌资产](./02-阶段-架构设计与品牌资产.md) | 设计 | CL1→CL2 | L | LV2 | ADR、设计切片、全端 Logo 矩阵 |
| [03-阶段-开发实施与本地优先契约](./03-阶段-开发实施与本地优先契约.md) | 开发 | CL2 | L | LV2→LV3 | 代码切片、自验记录 |
| [04-阶段-测试质量与证据包](./04-阶段-测试质量与证据包.md) | 测试 | CL3–CL4 | L/P | LV3 | 命令证据包、覆盖率/浏览器测试记录 |
| [05-阶段-多端封装与安装包生产](./05-阶段-多端封装与安装包生产.md) | 封装 | CL3–CL4 | L/U | LV3 | Web/PWA dist、APK、模拟器实测证据 |
| [06-阶段-部署发布与域名Pages](./06-阶段-部署发布与域名Pages.md) | 部署 | CL4–CL5 | R | LV4 | Pages 部署、CNAME 健康检查、版本台账 |
| [07-阶段-运维监控与应急回滚](./07-阶段-运维监控与应急回滚.md) | 运维 | CL5 | R/D | LV4→LV5 | 巡检、告警阈值、回滚预案 |
| [08-阶段-验收裁决与回灌模板化](./08-阶段-验收裁决与回灌模板化.md) | 验收/演进 | CL5–CL6 | R | LV5 | 裁决、缺陷回灌、模板升级 |

## 三、使用路径

- **新 AI 首次接手**：读本 README → 读 `00` 总纲 → 用 `01` 的需求基准提示词 → 按阶段推进；
- **日常增量开发**：直接取 `03` 提示词，修改指令头中的 `MODE/DEPTH` 与任务段；
- **封包发版**：`04` → `05` → `06` 顺序执行，带证据包停闸；
- **上线/应急**：`06` → `07` 对应回滚/健康检查段。

## 四、指令头 DSL（速查）

```text
[ENV:L|P|U|R|D][MODE:analyze|design|build|verify|release|ops|accept][DEPTH:T0|T1|T2|T3][SKILL:...][GATE:on|off][BUDGET:1|2|3]
```

- **ENV**：L=本地开发，P=预览/联调，U=验收测试，R=生产，D=灾备；
- **MODE**：任务剧本（对应 20-02 六种会话剧本的 MoYu 裁剪版）；
- **DEPTH**：T0 速答 / T1 常规 / T2 深度（默认）/ T3 关键决策（跨端/发布/安全）；
- **GATE**：`on` 时每阶段停闸汇报，等确认再继续；
- **SKILL**：声明本轮主动调用的技能（如 `yyc3-music-production`、`design`、`docs`）；无则 `none`。

## 五、输出四分区（每轮强制）

```text
【内部思考推理】要点化、可核查、不编造
【正式交付内容】按“结论先行 → 依据 → 操作/代码 → 下一步”
【待确认事项】信息缺失/歧义/风险，附默认建议与若默认错的代价
【证据与验证】实际执行命令 + 输出摘要 + 文件路径；未执行如实写“未执行”
```

## 六、共享事实源

本仓基线事实以以下文件为准（提示词中不得写死过期值）：

- `package.json`、`VERSION_ANCHOR.yaml`、`capacitor.config.ts`、`vite.config.ts`
- `android/app/build.gradle`、`android/app/src/main/res/values/strings.xml`
- `docs/README.md`、[项目记录压缩总结](../YYC3-音乐播放器-项目记录-压缩检索与需求总结.md)
- 团队 SSOT：`docs/YYC3-团队通用-标规文档/README.md`（指针存根指向工作区 SSOT）

## 七、阶段完成硬规则

1. 任一阶段宣称完成前，必须给出 CL1–CL5 对应证据（命令 + 输出 + 文件路径）；
2. 未运行 → 如实写“未执行”；失败 → 原样贴出失败输出与退出码；
3. 涉及破坏性操作/密钥/发布/远程推送，必须 `DEPTH:T2+` 方案 + 回滚预案 + 人工确认；
4. 每阶段结束更新本仓 docs 对应文档的变更历史（如有变更）；
5. 任何“本地通过 ≠ 可上线”：必须经过 05–06 的封装与线上验证才可声明 LV4。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-24 | 初版：阶段地图、指令头、输出分区与硬规则 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
