---
file: YYC3-音乐播放器-运维手册.md
title: YYC³ 音乐播放器运维手册 — MoYu 全链路运维操作规程
description: MoYu 音乐播放器运维手册 — 环境基线、开发测试构建回路、安装包生产、版本发布、双远程拓扑、CI 与故障处理
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-24
updated: 2026-12-24
status: active
tags: [manual, operations, release]
category: manual
language: zh-CN
audience: developers,release-managers
complexity: intermediate
---

# YYC³ 音乐播放器运维手册 — MoYu 全链路运维操作规程

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**

---

## 文档说明

| 属性 | 值 |
| ---- | ---- |
| **文档状态** | 生效 |
| **适用工程** | `yyc3-music-player-app`（**MoYu** 本地优先音乐播放器，2026-12-24 品牌由 AURA 切换） |
| **上游标规** | 《YYC³ 团队通用-多端适配》v2.1.0 ·《YYC³ 团队通用-安装生产》v1.0.0 |
| **姊妹文档** | [安装包生产落地手册](YYC3-音乐播放器-安装包生产-落地手册.md) · [设计指导](YYC3-音乐播放器-设计指导/README.md) · [模板仓使用手册](YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md) · [全链路提示词闭环](YYC3-音乐播放器-全链路提示词闭环/README.md) · [FigmaMake 移除归档](YYC3-音乐播放器-FigmaMake-移除归档.md) |
| **读者** | 本仓开发者、发版管理员、值班运维 |

---

## 1. 项目概览

- **产品**：MoYu — 免费、本地优先的音乐播放器（Web/PWA + Android 安装包）；
- **技术栈**：React 19 · Vite 8 · Tailwind CSS v4 · TypeScript 5.7 · pnpm 10 · Capacitor 8（Android）；
- **产品铁律**：无账号、无追踪、无上传；音频/元数据/历史全部留在设备本地；
- **持久化**：IndexedDB（库名 `aura`，历史品牌保留以确保老用户媒体库不丢失）。

## 2. 环境基线

| 项 | 要求 | 备注 |
| -- | ---- | ---- |
| Node.js | 22 LTS（`.mise.toml` 锁定） | |
| pnpm | 10.x（`packageManager` 字段锁定） | |
| JDK | 21+（Android 构建） | Homebrew `openjdk@21` |
| Android SDK | platforms;android-36 + build-tools;36.0.0 | `ANDROID_HOME=/opt/homebrew/share/android-commandlinetools`（本机）；`android/local.properties` 写 `sdk.dir`，不入库 |
| Gradle | 8.14.3 wrapper（`-bin`） | 国内网络预置法见 §9.1 |
| 浏览器测试 | `pnpm exec playwright install chromium` | 一次性 |

## 3. 日常开发回路

```bash
pnpm install          # 依赖安装（frozen-lockfile）
pnpm dev              # Vite dev server（端口取 $PORT，默认 8443）
pnpm test             # Vitest 单测（41 例：含 bridge/platform/模板库契约）
pnpm test:coverage    # 覆盖率 + 阈值门禁（stmts 63 / branch 52 / funcs 56 / lines 65）
node scripts/update-coverage-badge.mjs --check   # 徽章漂移校验（±2% 容差）
pnpm exec tsc --noEmit
pnpm run format:check # oxfmt 格式只读校验（CI / Pages 已接入）
pnpm build            # 生产构建（PWA precache）
pnpm build:lib        # UI 套件库构建 + 类型声明
pnpm template:info    # 模板库五端矩阵/预设/变量
pnpm template:verify  # 模板仓/模板库体检（含 iOS/Desktop/工作流/安全边界/文档链接）
pnpm test:browser     # Playwright（默认 3000 端口，MOYU_TEST_URL 覆盖；MOYU_PWA_TEST=1 跑生产 PWA 门禁）
# 原生端（按需）：pnpm ios:debug / ios:release（macOS+Xcode 26+）；pnpm desktop:debug / desktop:build（Tauri 2）
```

**浏览器测试双轮（Chromium）**：dev 套件 23 passed / 2 skipped（PWA 门禁跳过）；生产构建预览
`PORT=3001 pnpm exec vite preview --host 127.0.0.1 --port 3001 --strictPort` 后
`MOYU_PWA_TEST=1 MOYU_TEST_URL=http://127.0.0.1:3001 pnpm run test:browser` 全量 **25 passed**（含离线 shell/音频重开、manifest 图标）。
测试直接操作 IndexedDB `aura`（`tests/browser/helpers.ts`），不依赖 dev-only `/src/storage.ts` 路径。

**格式化工具**：`oxfmt` 已升级至 **0.84.0**（修复 0.2.0 删除内联对象类型成员分号的缺陷），
配置见 `.oxfmtrc.json`（`semi: false`、`printWidth: 80`，忽略文档/静态资源/CSS/HTML/workflows/锁文件）。
`pnpm run format` 写入，`pnpm run format:check` 只读校验（CI 与 Deploy Pages 均作为门禁）。

> 本地文件导入说明：应用支持文件/文件夹拖拽与文件夹选择器导入；外部链接导入能力已移除（业务代码零外部网络请求，生产 CSP 保持 `connect-src 'self'` 严格同源）。

## 4. 安装包生产（Android）

```bash
pnpm cap:sync         # vite build → cap sync android（纪律：禁止同步过期 dist）
pnpm android:debug    # → android/app/build/outputs/apk/debug/MoYu-v1.0.0-debug.apk（~11MB；品牌命名 {artifactSlug}-v{version}-{buildType}[-unsigned].apk）
pnpm android:release  # 需 android/keystore.properties；缺失时出 unsigned 包（仅本地验证）
```

版本绑定：`VERSION_ANCHOR.yaml` ↔ `android/app/build.gradle`（versionCode = major×10000+minor×100+patch）
↔ `package.json`，三点一致才可发版。签名/密钥纪律、发版流程、验收清单详见
[安装包生产落地手册](YYC3-音乐播放器-安装包生产-落地手册.md)。

## 5. 版本库拓扑与发布

| 远程 | 地址 | 角色 |
| ---- | ---- | ---- |
| `origin` | `http://192.168.3.45:8026/yyc3/YYC3-Music-Player-APP.git` | **Gitea 主源**（本地 NAS，凭据走 osxkeychain） |
| `github` | `git@github.com:YYC-Cube/YYC3-Music-Player-APP.git` | 镜像（承载 GitHub Pages `my-music.yyc3.cn` 与 Actions CI） |

**推送纪律**：`git push origin main && git push github main` 双推，主源为准。
Web 发布 = push github main → `deploy-pages.yml` 自动部署至 GitHub Pages（自定义域名 `my-music.yyc3.cn`，`public/CNAME` 随构建进入 `dist/CNAME`；Pages 设置须为 Source: GitHub Actions + Custom domain: `my-music.yyc3.cn`）。
APK 发布 = 打 `v*` 标签 → `android-apk.yml` 出 debug+release APK 与版本台账（签名走 Secrets）。
iOS/桌面发布 = 打 `v*` 标签 → `ios-build.yml`（macOS：SPM 模拟器 + 无签名设备 `.app`）与 `desktop-build.yml`（macOS/Ubuntu/Windows Tauri bundle）。

## 6. CI 说明

| Workflow | 触发 | 内容 |
| -------- | ---- | ---- |
| `ci.yml` | push/PR main | format:check · tsc · 覆盖率门禁 + 徽章校验 · PWA 构建（含 CNAME 校验）· build:lib · `template:verify` · Playwright（Chromium：dev 3000 + 生产 preview 3001 `MOYU_PWA_TEST=1` 全量 25 例） |
| `deploy-pages.yml` | push main / 手动 | 质量门禁 → 构建 → manifest 驱动校验 CNAME/PWA/品牌 → GitHub Pages 自动部署 → `https://my-music.yyc3.cn` 健康检查 |
| `android-apk.yml` | `v*` 标签 / 手动 | cap sync → debug APK →（配置 Secrets 时）签名 release APK → 产物归档 + 版本台账 |
| `ios-build.yml` | `v*` 标签 / 手动 | macOS runner：`template:verify` → `ios:debug`（模拟器）→ `ios:release`（无签名设备）→ 归档 `App.app` + 版本台账 |
| `desktop-build.yml` | `v*` 标签 / 手动 | matrix `macos-latest` / `ubuntu-22.04` / `windows-latest`：`template:verify` → `desktop:build` → 归档 `src-tauri/target/release/bundle/` |

Secrets 清单（GitHub，仅签名/发布阶段需要）：Android `ANDROID_KEYSTORE_BASE64` / `ANDROID_KEYSTORE_PASSWORD` /
`ANDROID_KEY_ALIAS` / `ANDROID_KEY_PASSWORD`；iOS 证书与 Provisioning Profile（按发布流水线命名）；桌面代码签名/公证凭据（可选）。
全部凭据禁止入库（`.gitignore` 已拦截 `*.jks` / `*.keystore` / `*.p12` / `*.mobileprovision` / `*.ipa`）。

> **Git LFS**：仓库图片/启动图/gradle-wrapper.jar 走 Git LFS。所有 workflow 的 `actions/checkout` 已启用 `lfs: true`；本地构建前确认 `git lfs pull`。若遗漏，`public/` 中 PNG 会变成 130 字节 LFS 指针，线上返回 200 但图片损坏。`template:verify` 与 `deploy-pages.yml` 线上探测（PNG 魔数 `89504e47`）会拦截。

## 7. 数据与品牌兼容（重要）

| 兼容项 | 处理 | 原因 |
| ------ | ---- | ---- |
| IndexedDB 库名 `aura` | **保留不改** | 改名即丢失存量用户媒体库（本地优先承诺） |
| SW 缓存 `aura-shell-*` | 新 SW activate 时清理（`moyu-shell-*` 接替） | 品牌切换不留孤儿缓存 |
| 环境变量 `AURA_TEST_URL`/`AURA_PWA_TEST` | 更名 `MOYU_*`（2026-12-24） | 品牌统一；CI 已同步 |
| BroadcastChannel/CustomEvent | `moyu-library` / `moyu-artwork-changed` | 运行时内部通道，两端同版本一致 |

## 8. 文档地图

| 文档 | 用途 |
| ---- | ---- |
| `docs/README.md` | 文档总索引 |
| `docs/YYC3-团队通用-标规文档/` | 团队标规（多端适配 · 安装生产） |
| `docs/YYC3-音乐播放器-项目记录-压缩检索与需求总结.md` | 记录压缩、需求台账、关键不变量 |
| `docs/YYC3-音乐播放器-全链路提示词闭环/` | 01–08 阶段提示词闭环（DoD/证据包/回灌） |
| `docs/YYC3-音乐播放器-品牌-全端Logo资产引用规范.md` | `yyc3-icons` 全端引用矩阵与证据（含 iOS/桌面图标） |
| `docs/YYC3-音乐播放器-模板库-多端模板矩阵.md` | 模板库五端矩阵、能力、预设、变量与验收（`templates/library.json`） |
| `docs/YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md` | 模板初始化、体检、发布与升级 |
| `docs/YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md` | iOS（Capacitor 8 SPM）与桌面端（Tauri 2）设计/资产/安全/测试 |
| `docs/YYC3-音乐播放器-全端命名指导规范.md` | 全端命名指导、品牌写法双轨、模板库命名与豁免清单 |
| `docs/YYC3-音乐播放器-YYC3文化带入规划.md` | YYC³ 文化带入规划、标语/文案库/分阶段路线/KPI |
| `docs/reports/2026-12-24-全维度扫描覆盖报告.md` | 9 维度扫描覆盖与整改证据 |
| `docs/reports/2026-12-24-生产闭环收尾报告.md` | 5 项残余边界关闭证据（CSP/Android/oxfmt/Template/Mimosa） |
| `docs/reports/2026-12-24-多端生产落地-iOS与桌面端及模板库报告.md` | iOS/Desktop 落地、构建实测、模板库完成度证据 |
| `docs/YYC3-音乐播放器-安装包生产-落地手册.md` | Capacitor 生产线操作规程 |
| `docs/YYC3-音乐播放器-设计指导/` | UI 套件指导（接入/令牌/组件/视觉） |
| `docs/YYC3-音乐播放器-FigmaMake-移除归档.md` | 平台目录移除归档 |
| `docs/logs/`、`docs/reports/` | 历史会话日志与审核报告 |

## 9. 故障处理

### 9.1 Gradle wrapper 下载超时（国内网络）

本机 Java HTTP 客户端连 `services.gradle.org` 超时但 curl 正常。预置法：

```bash
curl -L -o /tmp/gradle-8.14.3-bin.zip https://mirrors.cloud.tencent.com/gradle/gradle-8.14.3-bin.zip
unzip -q /tmp/gradle-8.14.3-bin.zip -d "$HOME/.gradle/wrapper/dists/gradle-8.14.3-bin/<hash>/"
# <hash> = distributionUrl 的 base36(md5)，见 android/gradle/wrapper/gradle-wrapper.properties
```

CI（GitHub runner）网络正常，不受影响。

### 9.2 oxfmt 格式校验失败 / 工具回归

`pnpm run format:check` 红 → 本地执行 `pnpm run format`（oxfmt 0.84 + `.oxfmtrc.json`），
随后跑 `pnpm exec tsc --noEmit` 与 `pnpm run test` 复验并提交格式化差异。
历史 `oxfmt 0.2.0` 删除内联类型分号的 bug 已通过升级 0.84.0 关闭；若怀疑工具回归，
回退 `package.json` / `pnpm-lock.yaml` 的 oxfmt 版本并用 `git diff` 核查。

### 9.3 覆盖率徽章漂移

CI `Coverage badge check` 红 → 本地 `pnpm test:coverage && node scripts/update-coverage-badge.mjs`
同步徽章后提交（README 中英文两区徽章均需一致）。

### 9.4 Gitea 推送

HTTP 传输 + osxkeychain 凭据；凭据失效时用 `gt auth login`（SSH key 模式）重新登记。
SSH 端口 22/8026 均未开放 git 服务，勿走 SSH 远程。

### 9.5 Android 模拟器验证

```bash
# SDK 36 arm64 镜像 + emulator 已装于 $ANDROID_HOME
echo no | $ANDROID_HOME/cmdline-tools/latest/bin/avdmanager create avd -n moyu-test \
  -k "system-images;android-36;google_apis;arm64-v8a" -d pixel_7 --force
$ANDROID_HOME/emulator/emulator -avd moyu-test -no-window -no-audio -gpu swiftshader_indirect
adb wait-for-device && adb shell getprop sys.boot_completed   # 等 1
adb install -r android/app/build/outputs/apk/debug/MoYu-v1.0.0-debug.apk
adb shell am start -n com.yyc3.music/.MainActivity
adb logcat -d | grep -iE "fatal|capacitor"   # 崩溃与桥接调用核验
```

离线冷启动：`adb shell cmd connectivity airplane-mode enable` 后 `am force-stop com.yyc3.music`
再 `am start -W -n com.yyc3.music/.MainActivity`，截图/日志确认首页正常渲染且 0 `FATAL EXCEPTION`；
测完 `cmd connectivity airplane-mode disable` 并 `adb emu kill`。

系统启动屏：Android 12+ 由 `android/app/src/main/res/values/styles.xml` 的 `windowSplashScreenBackground`
（`@color/ic_launcher_background` = `#0C1017`）与 `postSplashScreenTheme` 控制，修改后需重建并用
`adb exec-out screencap -p > /tmp/splash.png` 在启动约 0.5s 抓取核验深色底与 v2 图标。

Release 签名：本地临时验证可将 gitignored `android/keystore.properties` 指向仓库外 keystore，
构建产出 `MoYu-v1.0.0-release.apk` 并用 `apksigner verify --verbose --print-certs` 校验；验证后删除临时密钥与配置，
正式发布仅通过 GitHub Secrets 注入（`ANDROID_KEYSTORE_BASE64` 等）。

Release 优化（R8 + 资源裁剪 + 运行期 Logo 过滤）：`android/app/build.gradle` 的 release 已启用
`minifyEnabled true` / `shrinkResources true` / `proguard-android-optimize.txt`；`scripts/runtime-public.mjs`
在 Vite 构建期只复制运行期正确 Logo（favicon + v2 PWA/Apple-Touch + 站点必需文件），APK 从约 10 MB 降至约 2.3 MB。
R8 构建产出 `android/app/build/outputs/mapping/release/mapping.txt` 用于崩溃堆栈回译；升级后须在模拟器/真机回归
启动、导航、离线与 Capacitor 插件日志（2026-12-24 已在 Android 16 模拟器验证）。

> `pnpm android:debug` 会经 `cap sync` 生成 gitignored 副本 `android/app/src/main/assets/public/`；
> 本地提交前可 `rm -rf android/app/src/main/assets/public` 消除 Mimosa 对生成压缩包的误报（APK 不受影响，`pnpm cap:sync` 可再生）。

### 9.6 iOS 与桌面端本地构建

```bash
# iOS（macOS + Xcode 26+；Capacitor 8 SPM，无需 CocoaPods）
pnpm run ios:sync       # vite build → cap sync ios（生成 ios/App/App/public 与 Package.swift）
pnpm run ios:debug      # 模拟器通用构建 → ios/build/Build/Products/Debug-iphonesimulator/App.app
pnpm run ios:release    # 设备无签名构建 → ios/build/Build/Products/Release-iphoneos/App.app
# 本机已安装 iOS 27.3 Simulator Runtime：xcrun simctl boot "iPhone 18 Pro" && xcrun simctl bootstatus booted -b
# xcrun simctl install booted ios/build/Build/Products/Debug-iphonesimulator/App.app
# xcrun simctl launch booted com.yyc3.music && xcrun simctl io booted screenshot /tmp/moyu-ios.png

# 桌面端（Tauri 2 + Rust 1.77+）
pnpm run desktop:dev    # Vite dev + Tauri 窗口
pnpm run desktop:debug  # 调试 bundle → src-tauri/target/debug/bundle/macos/MoYu.app
pnpm run desktop:build  # 发布 bundle → src-tauri/target/release/bundle/
```

> 生成目录 `ios/App/App/public/`、`ios/build/`、`ios/DerivedData/`、`src-tauri/target/`、`src-tauri/gen/` 均已 gitignore；
> 本地提交前可清理生成副本以避免 Mimosa 扫描噪声（`pnpm ios:sync` / `desktop:debug` 可再生）。

## 10. 度量与值班

- 发版后观察：GitHub Actions 两 workflow 全绿；Pages 站点 `my-music.yyc3.cn` 可达且版本正确；
- 安装包：debug APK 安装启动零崩溃（§9.5 冒烟）；版本台账字段完整；
- 回滚：Web 走 git revert + 双推重部署；APK 走上一 versionCode 重发（禁热更新回退未验证包）。

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-24 | 初版：环境/回路/安装包/拓扑/CI/兼容/故障处理全量规程 | YYC³ Team |
| v1.0.1 | 2026-12-24 | 生产闭环收尾：oxfmt 0.84 + format:check 门禁、移除链接导入说明、Android 离线复测与生成副本清理 | YYC³ Team |
| v1.0.2 | 2026-12-24 | 五端落地：补充 iOS（Capacitor 8 SPM）与桌面端（Tauri 2）构建/测试/CI 运维说明与模板库文档入口 | YYC³ Team |
| v1.0.3 | 2026-12-24 | MoYu（沫语）更正；APK 品牌命名路径与图标/启动图 v2 更新 | YYC³ Team |
| v1.0.4 | 2026-12-24 | 回填 iOS 27.3 Simulator Runtime 安装与模拟器运行/截图命令；Android 深色启动主题与签名验证说明 | YYC³ Team |
| v1.0.5 | 2026-12-24 | 补充 Android Release R8/资源裁剪/运行期 Logo 过滤运维说明与 mapping 回译、回归要点 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
