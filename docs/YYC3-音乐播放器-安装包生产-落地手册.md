---
file: YYC3-音乐播放器-安装包生产-落地手册.md
title: YYC³ 音乐播放器（MoYu）安装包生产落地手册 — Capacitor 模式 B 工程映射
description: MoYu 音乐播放器安装包生产落地手册 — Capacitor 8 模式 B 工程接入、桥接层、构建签名分发与版本锚点操作规程
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-24
updated: 2026-12-24
status: active
tags: [manual, capacitor, packaging, android]
category: manual
language: zh-CN
audience: developers,release-managers
complexity: intermediate
---

# YYC³ 音乐播放器（MoYu）安装包生产落地手册 — Capacitor 模式 B 工程映射

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**

---

## 文档说明

| 属性 | 值 |
| ---- | ---- |
| **文档状态** | 生效（Phase 1 已落地） |
| **上游标规** | 《YYC³ 团队通用-安装生产》v1.0.0（2026-12-23）、《YYC³ 团队通用-多端适配》v2.1.0 |
| **适用工程** | `yyc3-music-player-app`（MoYu 本地优先音乐播放器） |
| **读者** | 本仓开发者、发版管理员 |

本手册是团队标规在本仓的**工程级映射**：标规条款为准，本手册回答「在本仓怎么做」。标规与实现冲突时，先修实现再修手册。

---

## 1. 架构映射（标规 §3 → 本仓单应用形态）

标规按 Monorepo（`apps/` + `packages/`）描述；本仓为**单应用仓库**（Figma Make 工程），映射关系如下，职责不缩水：

| 标规组件 | 本仓落点 |
| ------- | -------- |
| `apps/app-capacitor/` 壳工程 | 仓库根 `android/` + `ios/`（Capacitor 8 SPM）＋ `src-tauri/`（Tauri 2 桌面壳）＋ [`capacitor.config.ts`](../capacitor.config.ts) |
| `packages/shared-native-bridge` | `src/native/bridge.ts`（接口单一事实源；本仓无多端消费方，单文件承担） |
| `apps/mobile` 构建产物源 | 根 `dist/`（`webDir: "dist"`） |
| `shared-theme` 安全区扩展 | `src/index.css` `--safe-area-*` 四向变量（非安装包端回退 0px） |
| `shared-utils` 平台检测 | `src/native/bridge.ts` `getNativePlatform()`（特性探测，禁 UA 判断） |
| `VERSION_ANCHOR.yaml` | 仓库根 [`VERSION_ANCHOR.yaml`](../VERSION_ANCHOR.yaml) |

**已落地的桥接能力**（Phase 1 最小必要插件矩阵）：

| 能力 | 插件 | 桥接接口 | Web 端行为 |
| ---- | ---- | -------- | ---------- |
| 返回键 → 路由回退 | `@capacitor/app` | `initNativeShell({ canGoBack })` | no-op |
| 启动画面隐藏 | `@capacitor/splash-screen` | `initNativeShell()` 内部调用 | no-op |
| 状态栏图标随主题 | `@capacitor/status-bar` | `syncNativeChrome(theme)` | no-op |

纪律执行情况：业务层（`src/` 除 `native/bridge.ts`）零处直接 import Capacitor API（验收清单 §13.2 ✅）；桥接调用统一经 `guarded()` 超时 + 异常兜底（§5.5 R4 ✅）。

## 2. 工具链基线（标规 §5.2）

| 项 | 基线 | 本仓现状 |
| -- | ---- | -------- |
| Capacitor | 8.x（8.7.2，不追 9.x） | ✅ `package.json` |
| Node.js | ≥ 22 LTS（.mise.toml 锁 22） | ✅ |
| JDK | 21+（Homebrew openjdk@21） | ✅ |
| Android SDK | 35/36（platforms;android-36 + build-tools;36.0.0） | ✅ `/opt/homebrew/share/android-commandlinetools` |
| Gradle | 8.14.3 wrapper（`-bin` 发行版） | ✅ |
| 本地 SDK 注入 | `android/local.properties` 的 `sdk.dir`（不入库） | ✅ |

**国内网络注意**：`services.gradle.org` 直连不稳定时，手动预置 wrapper 发行版：

```bash
# 从镜像下载并解压到 wrapper 缓存（目录名 = distributionUrl 的 base36(md5)）
curl -L -o /tmp/gradle-8.14.3-bin.zip https://mirrors.cloud.tencent.com/gradle/gradle-8.14.3-bin.zip
unzip -q /tmp/gradle-8.14.3-bin.zip -d "$HOME/.gradle/wrapper/dists/gradle-8.14.3-bin/<hash>/"
# <hash> 由 android/ 下执行 ./gradlew 报错路径可见，或用 node 按 base36(md5(url)) 计算
```

CI（GitHub Actions runner，海外网络）不受此影响。

## 3. 日常开发回路（标规 §5.3 纪律 R1）

```bash
# 改前端代码 → 重新构建 → 同步进原生工程（禁止同步过期 dist）
pnpm cap:sync

# 打 Debug APK（内部联调）
pnpm android:debug
# 产物：android/app/build/outputs/apk/debug/MoYu-v1.0.0-debug.apk（品牌命名：{artifactSlug}-v{version}-{buildType}[-unsigned].apk）

# 打 Release APK（需 keystore.properties，见 §4；缺失时出 unsigned 包，仅限本地验证）
pnpm android:release
```

`cap sync` 会重写 `android/app/src/main/assets/public/`——该目录为构建产物，**手工改动会被覆盖**；原生工程改动（`android/` 其余部分）走正常 Git 评审（标规 §5.3 R2）。

## 4. 签名与密钥管控（标规 §8.1）

1. 生成发布密钥（一次，集中管控 + 异地备份，指纹记入发版台账）：

```bash
keytool -genkeypair -v -keystore yyc3-music-release.jks -alias yyc3-music \
  -keyalg RSA -keysize 4096 -validity 10000
```

2. 本地签名：创建 `android/keystore.properties`（已 `.gitignore` 拦截，禁止入库）：

```properties
storeFile=/绝对路径/yyc3-music-release.jks
storePassword=***
keyAlias=yyc3-music
keyPassword=***
```

3. CI 签名：GitHub Secrets 配置 `ANDROID_KEYSTORE_BASE64`（jks base64）、`ANDROID_KEYSTORE_PASSWORD`、`ANDROID_KEY_ALIAS`、`ANDROID_KEY_PASSWORD`；打 `v*` 标签自动构建签名 Release APK。

## 5. 版本管理与发版（标规 §5.8）

**版本库拓扑**（2026-12-24 起）：`origin` = **Gitea 主源**（`http://192.168.3.45:8026/yyc3/YYC3-Music-Player-APP.git`，本地 NAS）；`github` = 镜像（`git@github.com:YYC-Cube/YYC3-Music-Player-APP.git`，承载 GitHub Pages `my-music.yyc3.cn` 与 CI）。推送纪律：`git push origin main && git push github main` 双推，主源为准。

发版流程（任何一步缺失即中止）：

1. 更新 `package.json` `version` 与 `VERSION_ANCHOR.yaml`（web ↔ android 一一对应）；
2. 同步 `android/app/build.gradle`：`versionName` = 语义化版本，`versionCode` = `major*10000 + minor*100 + patch`；
3. 提交并发版：`git tag vX.Y.Z && git push --tags` → CI 产出 APK + 版本台账（commit hash / versionCode / SHA256）；
4. 台账归档：CI Step Summary 为准，正式渠道分发记录补充分发渠道与回滚方案。

## 6. Phase 2/3 待办（标规 §12 路线图）

| 项 | 标规依据 | 说明 |
| -- | -------- | ---- |
| 原生音乐导入（`@capacitor/filesystem` 持久目录） | §5.6 / §6.5 | 当前 WebView 内 `<input type=file>` 可用，但清除 App 数据即清空；Phase 2 落 Documents 目录副本 |
| 返回键优先关闭弹层 | §5.7 | 当前映射路由回退；弹层打开时应先关弹层（对齐 Escape 行为） |
| 网络检测联动（`@capacitor/network`） | §5.6 | 联动离线提示与补传 |
| 推送（FCM/APNs，经 NativeBridge.registerPush） | §5.6 | 需服务端；同意前置（§7.1 R3） |
| 热更新评估（`@capgo/capacitor-updater`） | §5.8 / §11 | 仅国内渠道；GP 渠道禁用 |
| iOS 端（Xcode 26+，4.2 规避三板斧） | §8.2 / §12 Phase 3 | **已落地**：`ios/App/App.xcodeproj`（Capacitor 8.7 SPM，iOS 15.0+，无 CocoaPods）；`pnpm ios:debug` / `ios:release` 在 Xcode 27.3 模拟器+无签名设备双构建通过；签名 IPA 需 Apple 证书 + Provisioning Profile（仅 Secrets）；模拟器 Runtime 运行验收待安装 Runtime/真机 |
| 桌面端（Tauri 2） | §4.6 多端适配 | **已落地**：`src-tauri/`（复用 `dist`，`core:default` 最小权限，无网络/fs/shell 插件，严格 CSP+IPC）；`pnpm desktop:debug/build`；CI `desktop-build.yml` 三平台矩阵 |
| 埋点回流（原生崩溃 + 版本台账入库） | §7 | 对接 PostgreSQL 监控体系（经网关，禁直连） |

## 7. 验收对照（标规 §13.2 Phase 1 项）

- [x] 壳工程无业务代码（`android/` 仅模板配置 + 签名块；业务全在 `src/`）
- [x] 业务层零处直接 import Capacitor API（仅 `src/native/bridge.ts` 可见）
- [x] 采用模式 B（本地静态打包）；未配置任何远程 URL 加载
- [x] SW 注册在安装包端跳过，离线兜底换轨为本地静态包（§6.1 R3）
- [x] 签名凭据零入库（`.gitignore` 拦截 jks/keystore.properties；CI 走 Secrets）
- [x] 版本锚点绑定（`VERSION_ANCHOR.yaml` ↔ `build.gradle` ↔ `package.json`）
- [x] 模拟器运行时验证通过（2026-12-24，Pixel 7 / API 36 arm64）：安装启动零崩溃、中文界面全量渲染、返回键路由回退与根节点退出均正确、三个原生插件调用打穿原生侧（App/SplashScreen/StatusBar，logcat 实证）
- [x] iOS 构建验证通过（2026-12-24，Xcode 27.3）：Capacitor 8 SPM 模拟器 Debug 与无签名设备 Release 双 `BUILD SUCCEEDED`；AppIcon 1024 不透明 RGB、Splash 2732、Info.plist 品牌/版本/zh_CN 核验
- [x] 桌面端构建/冒烟通过（2026-12-24，Tauri 2.13.1）：`desktop:debug` 产出 `MoYu.app` 31.89 MiB，启动渲染桌面 UI 截图通过；CSP/capability/无网络插件核验
- [x] APK 品牌命名升级（2026-12-24）：debug `MoYu-v1.0.0-debug.apk`（11M）/ release 无签名 `MoYu-v1.0.0-release-unsigned.apk`（10M）；Gradle `artifactSlug` + CI artifact `MoYu-*-apk` 一致
- [x] 图标设计 v2（2026-12-24，MoYu（沫语））：Android 四层图标（legacy/round/adaptive foreground/monochrome）+ 11 张深色启动图（替换默认蓝色模板图）；iOS/Desktop 图标同步声波光环视觉
- [x] APK 优化演进（2026-12-24）：Release 启用 R8 + `shrinkResources` + ProGuard（mapping 归档）；`scripts/runtime-public.mjs` 运行期 Logo 白名单过滤；内测签名 Release APK 10.0 MB → **2.3 MB**；PWA/Apple-Touch 切换 v2 不透明图标；Android 16 模拟器升级安装/冷启/导航/离线/返回键与 25 项生产 PWA 测试通过
- [ ] §6.1 能力矩阵真机逐项验证（Android 10+ / iOS 15+ ≥ 3 档机型）→ Phase 2
- [ ] 断网首启核心功能真机验证 → Phase 2（构建产物断网加载已具备，见 CI）

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-24 | 初版：Phase 1 落地映射（Capacitor 8 模式 B、桥接层、SW 换轨、版本锚点、CI、签名纪律） | YYC³ Team |
| v1.0.1 | 2026-12-24 | iOS（Capacitor 8 SPM）与桌面端（Tauri 2）落地状态、验收勾选与证据回填 | YYC³ Team |
| v1.0.2 | 2026-12-24 | MoYu（沫语）更正；APK 品牌命名与图标设计 v2（Android 四层图标/启动图）回填 | YYC³ Team |
| v1.0.3 | 2026-12-24 | APK 优化演进：R8/资源裁剪、运行期 Logo 白名单、PWA/Apple-Touch v2 图标与实测回填 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
