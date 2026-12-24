#!/usr/bin/env node
/**
 * YYC³ 多端生产包项目模板仓 — 体检脚本
 * 用法：pnpm run template:verify  |  node scripts/verify-template.mjs
 * 只读检查；任何 FAIL 退出码为 1。
 */
import { createHash } from "node:crypto"
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const failures = []
const passed = []
const ok = (msg) => {
  passed.push(msg)
  console.log(`  \x1b[32m✓\x1b[0m ${msg}`)
}
const fail = (msg) => {
  failures.push(msg)
  console.error(`  \x1b[31m✗ ${msg}\x1b[0m`)
}
const check = (cond, okMsg, failMsg) =>
  cond ? ok(okMsg) : fail(failMsg || okMsg)
const read = (rel) => {
  const p = join(root, rel)
  if (!existsSync(p)) {
    fail(`缺少文件：${rel}`)
    return ""
  }
  return readFileSync(p, "utf8").replace(/\r\n/g, "\n")
}
const exists = (rel) => existsSync(join(root, rel))
const sha256 = (rel) =>
  createHash("sha256")
    .update(readFileSync(join(root, rel)))
    .digest("hex")
const lfsPointer = (buf) =>
  buf
    .subarray(0, 44)
    .toString("utf8")
    .startsWith("version https://git-lfs.github.com/spec/v1")
const pngInfo = (rel) => {
  const buf = readFileSync(join(root, rel))
  return {
    isLfsPointer: lfsPointer(buf),
    isPng:
      buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47,
    width: buf.length >= 24 ? buf.readUInt32BE(16) : 0,
    height: buf.length >= 24 ? buf.readUInt32BE(20) : 0,
    colorType: buf.length >= 26 ? buf[25] : -1,
  }
}

console.log(`\n[template:verify] root = ${root}\n`)

// ── 1. 模板清单与核心文件 ────────────────────────────────────────────────
let manifest = null
const manifestRaw = read("template.manifest.json")
if (manifestRaw) {
  try {
    manifest = JSON.parse(manifestRaw)
    ok("template.manifest.json 为合法 JSON")
  } catch (error) {
    fail(`template.manifest.json 解析失败：${error.message}`)
  }
}
const brand = manifest?.brand ?? {}
const domain = manifest?.deployment?.web?.domain ?? brand.domain ?? ""
const appId = brand.appId ?? ""
const appName = brand.name ?? ""
const packageName = brand.packageName ?? ""

const requiredPaths = [
  "TEMPLATE.md",
  "template.manifest.json",
  "README.md",
  "package.json",
  "vite.config.ts",
  "vite.config.lib.ts",
  "capacitor.config.ts",
  "VERSION_ANCHOR.yaml",
  "index.html",
  "public/CNAME",
  "public/offline.html",
  "public/thumbnail.png",
  "templates/library.json",
  "templates/culture.json",
  "scripts/template-info.mjs",
  "scripts/generate-brand-icons.py",
  "scripts/init-template.mjs",
  "scripts/verify-template.mjs",
  "scripts/update-coverage-badge.mjs",
  "docs/README.md",
  "docs/YYC3-团队通用-标规文档/README.md",
  "docs/YYC3-音乐播放器-项目记录-压缩检索与需求总结.md",
  "docs/YYC3-音乐播放器-品牌-全端Logo资产引用规范.md",
  "docs/YYC3-音乐播放器-模板库-多端模板矩阵.md",
  "docs/YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md",
  "docs/YYC3-音乐播放器-全端命名指导规范.md",
  "docs/YYC3-音乐播放器-YYC3文化带入规划.md",
  "docs/YYC3-音乐播放器-多端平台设计规范-iOS与桌面端.md",
  "docs/YYC3-音乐播放器-运维手册.md",
  "docs/YYC3-音乐播放器-安装包生产-落地手册.md",
  "docs/YYC3-音乐播放器-全链路提示词闭环/README.md",
  ".github/workflows/ci.yml",
  ".github/workflows/deploy-pages.yml",
  ".github/workflows/android-apk.yml",
  ".github/workflows/ios-build.yml",
  ".github/workflows/desktop-build.yml",
  "android/app/build.gradle",
  "android/app/src/main/res/values/strings.xml",
  "android/app/src/main/java",
  "ios/App/App.xcodeproj/project.pbxproj",
  "ios/App/App/Info.plist",
  "ios/App/App/AppDelegate.swift",
  "ios/App/App/SceneDelegate.swift",
  "ios/App/App/Base.lproj/LaunchScreen.storyboard",
  "ios/App/CapApp-SPM/Package.swift",
  "ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png",
  "ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732.png",
  "ios/debug.xcconfig",
  "src-tauri/Cargo.toml",
  "src-tauri/tauri.conf.json",
  "src-tauri/build.rs",
  "src-tauri/src/main.rs",
  "src-tauri/capabilities/default.json",
  "src-tauri/icons/32x32.png",
  "src-tauri/icons/128x128.png",
  "src-tauri/icons/128x128@2x.png",
  "src-tauri/icons/icon.icns",
  "src-tauri/icons/icon.ico",
  "src/native/bridge.ts",
]
for (const rel of requiredPaths)
  check(exists(rel), `模板文件存在：${rel}`, `模板文件缺失：${rel}`)

const promptDir = "docs/YYC3-音乐播放器-全链路提示词闭环"
const promptFiles = [
  "00-总纲-闭环模型与提示词范式.md",
  "01-阶段-需求检索与验收基准.md",
  "02-阶段-架构设计与品牌资产.md",
  "03-阶段-开发实施与本地优先契约.md",
  "04-阶段-测试质量与证据包.md",
  "05-阶段-多端封装与安装包生产.md",
  "06-阶段-部署发布与域名Pages.md",
  "07-阶段-运维监控与应急回滚.md",
  "08-阶段-验收裁决与回灌模板化.md",
]
const missingPrompts = promptFiles.filter((f) => !exists(`${promptDir}/${f}`))
check(
  missingPrompts.length === 0,
  `提示词闭环阶段文档齐全（${promptFiles.length} 篇）`,
  `提示词闭环缺少：${missingPrompts.join("、")}`,
)
check(
  !exists(".figma"),
  "已移除 .figma 平台目录",
  "仍存在 .figma 目录（应移入 docs 归档）",
)

// ── 2. 版本锚点一致性 ────────────────────────────────────────────────────
const pkgRaw = read("package.json")
let pkg = null
try {
  pkg = JSON.parse(pkgRaw)
} catch {
  fail("package.json 解析失败")
}
const anchor = read("VERSION_ANCHOR.yaml")
const pkgVersion = pkg?.version ?? ""
const anchorWeb =
  anchor
    .match(/web:\s*([\s\S]*?)(?:\nandroid:|$)/)?.[1]
    ?.match(/version:\s*([0-9]+\.[0-9]+\.[0-9]+)/)?.[1] ?? ""
const anchorAndroidBlock =
  anchor.match(/android:\s*([\s\S]*?)(?:\nios:|$)/)?.[1] ?? ""
const anchorVersionName =
  anchorAndroidBlock.match(/versionName:\s*([0-9]+\.[0-9]+\.[0-9]+)/)?.[1] ?? ""
const anchorVersionCode = Number(
  anchorAndroidBlock.match(/versionCode:\s*(\d+)/)?.[1] ?? 0,
)
const gradle = read("android/app/build.gradle")
const gradleVersionName =
  gradle.match(/versionName\s+["']([^"']+)["']/)?.[1] ?? ""
const gradleVersionCode = Number(gradle.match(/versionCode\s+(\d+)/)?.[1] ?? 0)

check(Boolean(pkgVersion), `package.json version = ${pkgVersion || "缺失"}`)
check(
  pkgVersion && pkgVersion === anchorWeb,
  `Web 版本一致：package.json ${pkgVersion} = VERSION_ANCHOR.web ${anchorWeb || "?"}`,
)
check(
  anchorWeb && anchorWeb === anchorVersionName,
  `Android versionName 一致：${anchorWeb} = ${anchorVersionName || "?"}`,
)
const [maj = 0, min = 0, patch = 0] = (pkgVersion || "0.0.0")
  .split(".")
  .map(Number)
const expectedCode = maj * 10000 + min * 100 + patch
check(
  anchorVersionCode === expectedCode,
  `Android versionCode = ${anchorVersionCode}（公式 ${maj}*10000+${min}*100+${patch}）`,
  `Android versionCode=${anchorVersionCode} 与公式 ${expectedCode} 不一致`,
)
check(
  gradleVersionName === pkgVersion,
  `build.gradle versionName = ${gradleVersionName}`,
)
check(
  gradleVersionCode === anchorVersionCode,
  `build.gradle versionCode = ${gradleVersionCode}`,
)
check(
  Boolean(pkg?.scripts?.["template:verify"]) &&
    Boolean(pkg?.scripts?.["template:init"]) &&
    Boolean(pkg?.scripts?.["template:info"]),
  "package.json 含 template:info / template:init / template:verify 脚本",
)
const anchorIosBlock =
  anchor.match(/ios:\s*([\s\S]*?)(?:\ndesktop:|$)/)?.[1] ?? ""
const anchorDesktopBlock = anchor.match(/desktop:\s*([\s\S]*?)$/)?.[1] ?? ""
const anchorIosVersion =
  anchorIosBlock.match(/versionName:\s*([0-9]+\.[0-9]+\.[0-9]+)/)?.[1] ?? ""
const anchorIosBuild = Number(anchorIosBlock.match(/build:\s*(\d+)/)?.[1] ?? 0)
const anchorIosBundleId = anchorIosBlock.match(/bundleId:\s*(\S+)/)?.[1] ?? ""
const anchorDesktopVersion =
  anchorDesktopBlock.match(/versionName:\s*([0-9]+\.[0-9]+\.[0-9]+)/)?.[1] ?? ""
const anchorDesktopBuild = Number(
  anchorDesktopBlock.match(/build:\s*(\d+)/)?.[1] ?? 0,
)
const anchorDesktopId =
  anchorDesktopBlock.match(/identifier:\s*(\S+)/)?.[1] ?? ""
check(
  /status:\s*active/.test(anchorIosBlock) &&
    anchorIosVersion === pkgVersion &&
    anchorIosBuild === anchorVersionCode &&
    anchorIosBundleId === appId,
  `iOS 版本锚点一致：${anchorIosBundleId} / ${anchorIosVersion} (${anchorIosBuild})`,
  `VERSION_ANCHOR.ios 不一致：bundleId=${anchorIosBundleId || "?"} versionName=${anchorIosVersion || "?"} build=${anchorIosBuild || "?"}`,
)
check(
  /status:\s*active/.test(anchorDesktopBlock) &&
    anchorDesktopVersion === pkgVersion &&
    anchorDesktopBuild === anchorVersionCode &&
    anchorDesktopId === appId,
  `Desktop 版本锚点一致：${anchorDesktopId} / ${anchorDesktopVersion} (${anchorDesktopBuild})`,
  `VERSION_ANCHOR.desktop 不一致：identifier=${anchorDesktopId || "?"} versionName=${anchorDesktopVersion || "?"} build=${anchorDesktopBuild || "?"}`,
)
const oxfmtSpec = pkg?.devDependencies?.oxfmt ?? ""
check(
  Boolean(pkg?.scripts?.["format:check"]) &&
    exists(".oxfmtrc.json") &&
    /^\^?0\.(?!2\.)\d+/.test(oxfmtSpec),
  "oxfmt 已升级至修复版（非 0.2.x 分号 bug 版本）+ .oxfmtrc.json + format:check 脚本",
  `oxfmt 配置 / 版本异常：spec=${oxfmtSpec || "缺失"}，需 >= 0.84 且提供 format:check`,
)

const libVite = read("vite.config.lib.ts")
const typesConfig = read("tsconfig.types.json")
check(
  libVite.includes('outDir: "dist-lib"') &&
    typesConfig.includes('"outDir": "dist-lib"'),
  "库构建产物输出到独立目录 dist-lib（不覆盖应用 dist）",
  "build:lib 必须输出到 dist-lib，避免覆盖应用生产包 dist/（Pages / APK 静态包）",
)
check(
  /^dist-lib\/$/m.test(read(".gitignore")),
  ".gitignore 忽略 dist-lib/ 构建产物",
)
check(
  libVite.includes("publicDir: false"),
  "库构建不复制 public/ 站点资产（publicDir: false）",
  "vite.config.lib.ts 应设置 publicDir: false，避免站点资产混入库产物",
)

// ── 3. 品牌/包标识一致性 ─────────────────────────────────────────────────
const capacitor = read("capacitor.config.ts")
const stringsXml = read("android/app/src/main/res/values/strings.xml")
const anchorProject = anchor.match(/project:\s*(\S+)/)?.[1] ?? ""
const gradleNamespace =
  gradle.match(/namespace\s*=?\s*["']([^"']+)["']/)?.[1] ?? ""
const gradleAppId = gradle.match(/applicationId\s+["']([^"']+)["']/)?.[1] ?? ""
const cname = read("public/CNAME").trim()

check(
  Boolean(appName) && Boolean(appId) && Boolean(packageName) && Boolean(domain),
  "template.manifest.json 品牌字段完整",
)
check(
  pkg?.name === packageName,
  `package.json name = ${pkg?.name}（manifest: ${packageName}）`,
)
check(
  anchorProject === packageName,
  `VERSION_ANCHOR.project = ${anchorProject}（manifest: ${packageName}）`,
)
check(
  capacitor.includes(`appId: "${appId}"`),
  `capacitor.config.ts appId = ${appId}`,
)
check(
  capacitor.includes(`appName: "${appName}"`),
  `capacitor.config.ts appName = ${appName}`,
)
check(
  gradleNamespace === appId && gradleAppId === appId,
  `build.gradle namespace/applicationId = ${appId}`,
)
check(cname === domain, `public/CNAME = ${cname}（manifest: ${domain}）`)
check(
  manifest?.deployment?.web?.domain === brand.domain,
  "manifest.brand.domain 与 deployment.web.domain 一致",
)
check(
  stringsXml.includes(`<string name="app_name">${appName}</string>`),
  `strings.xml app_name = ${appName}`,
)
check(
  stringsXml.includes(`<string name="package_name">${appId}</string>`),
  `strings.xml package_name = ${appId}`,
)

const javaRoot = join(root, "android/app/src/main/java")
let mainActivity = null
const walkJava = (dir) => {
  if (!existsSync(dir)) return
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) walkJava(full)
    else if (entry === "MainActivity.java") mainActivity = full
  }
}
walkJava(javaRoot)
if (mainActivity) {
  const javaSrc = readFileSync(mainActivity, "utf8")
  check(
    javaSrc.includes(`package ${appId};`),
    `MainActivity package = ${appId}`,
  )
  const expectedPath = join(javaRoot, ...appId.split("."), "MainActivity.java")
  check(
    resolve(mainActivity) === resolve(expectedPath),
    `MainActivity 路径匹配包名：${relative(root, expectedPath)}`,
  )
} else {
  fail("未找到 android/app/src/main/java/**/MainActivity.java")
}

// ── 3.5 iOS 工程（Capacitor 8 · SPM） ─────────────────────────────────────
const iosPbx = read("ios/App/App.xcodeproj/project.pbxproj")
const iosPlist = read("ios/App/App/Info.plist")
const iosStoryboard = read("ios/App/App/Base.lproj/LaunchScreen.storyboard")
const iosPackageSwift = read("ios/App/CapApp-SPM/Package.swift")
check(
  iosPbx.includes(`PRODUCT_BUNDLE_IDENTIFIER = ${appId};`) &&
    iosPbx.includes(`MARKETING_VERSION = ${pkgVersion};`) &&
    iosPbx.includes(`CURRENT_PROJECT_VERSION = ${anchorVersionCode};`) &&
    iosPbx.includes("IPHONEOS_DEPLOYMENT_TARGET = 15.0;"),
  `iOS 工程标识/版本一致：${appId} / ${pkgVersion} (${anchorVersionCode}) / iOS 15.0`,
  "iOS project.pbxproj 与版本锚点/品牌不一致",
)
check(
  iosPlist.includes("<key>CFBundleDisplayName</key>") &&
    iosPlist.includes(`<string>${appName}</string>`) &&
    iosPlist.includes("<key>ITSAppUsesNonExemptEncryption</key>") &&
    iosPlist.includes("<string>zh_CN</string>"),
  `iOS Info.plist 显示名 = ${appName}（zh_CN + 出口合规声明）`,
)
check(
  /ios:\s*\{/.test(capacitor) && !/server\s*:\s*\{[^}]*url\s*:/.test(capacitor),
  "Capacitor iOS 配置存在且保持模式 B（无远程 server.url）",
  "capacitor.config.ts 缺少 ios 配置或违规配置了远程 server.url",
)
check(
  iosPackageSwift.includes("capacitor-swift-pm.git") &&
    iosPackageSwift.includes("CapacitorApp") &&
    iosPackageSwift.includes("CapacitorSplashScreen") &&
    iosPackageSwift.includes("CapacitorStatusBar"),
  "iOS SPM Package.swift 引用 Capacitor SwiftPM 与三插件（无 CocoaPods 依赖）",
  "iOS Package.swift 缺少 Capacitor SwiftPM 或插件依赖",
)
const iosIconInfo = pngInfo(
  "ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png",
)
check(
  iosIconInfo.isPng &&
    !iosIconInfo.isLfsPointer &&
    iosIconInfo.width === 1024 &&
    iosIconInfo.height === 1024 &&
    iosIconInfo.colorType === 2,
  "iOS AppIcon 1024×1024 不透明 RGB（App Store 无 alpha 要求）",
  `iOS AppIcon 规格异常：png=${iosIconInfo.isPng} lfs=${iosIconInfo.isLfsPointer} ${iosIconInfo.width}x${iosIconInfo.height} colorType=${iosIconInfo.colorType}`,
)
for (const name of [
  "splash-2732x2732.png",
  "splash-2732x2732-1.png",
  "splash-2732x2732-2.png",
]) {
  const splashInfo = pngInfo(
    `ios/App/App/Assets.xcassets/Splash.imageset/${name}`,
  )
  check(
    splashInfo.isPng &&
      !splashInfo.isLfsPointer &&
      splashInfo.width === 2732 &&
      splashInfo.height === 2732 &&
      splashInfo.colorType === 2,
    `iOS 启动图 2732×2732 不透明 RGB：${name}`,
    `iOS 启动图规格异常：${name}`,
  )
}
check(
  iosStoryboard.includes('image="Splash"') &&
    iosStoryboard.includes('red="0.047" green="0.063" blue="0.090"'),
  "iOS LaunchScreen 使用品牌 Splash 与 #0c1017 深色首帧",
)

// ── 3.6 桌面端工程（Tauri 2） ─────────────────────────────────────────────
let tauri = null
const tauriRaw = read("src-tauri/tauri.conf.json")
if (tauriRaw) {
  try {
    tauri = JSON.parse(tauriRaw)
  } catch (error) {
    fail(`src-tauri/tauri.conf.json 解析失败：${error.message}`)
  }
}
let capability = null
const capabilityRaw = read("src-tauri/capabilities/default.json")
if (capabilityRaw) {
  try {
    capability = JSON.parse(capabilityRaw)
  } catch (error) {
    fail(`src-tauri/capabilities/default.json 解析失败：${error.message}`)
  }
}
const cargo = read("src-tauri/Cargo.toml")
const desktopWindow = tauri?.app?.windows?.find((w) => w.label === "main")
check(
  tauri?.productName === appName &&
    tauri?.version === pkgVersion &&
    tauri?.identifier === appId,
  `Tauri 产品名/版本/标识一致：${tauri?.productName} / ${tauri?.version} / ${tauri?.identifier}`,
  "src-tauri/tauri.conf.json 与品牌/版本锚点不一致",
)
check(
  tauri?.build?.frontendDist === "../dist" &&
    String(tauri?.build?.beforeBuildCommand ?? "").includes("pnpm build") &&
    Boolean(desktopWindow) &&
    desktopWindow.title.includes(appName) &&
    desktopWindow.minWidth >= 960 &&
    desktopWindow.minHeight >= 640,
  `Tauri 复用 dist（模式 B）+ 窗口约束 ${desktopWindow?.minWidth}x${desktopWindow?.minHeight} 起`,
  "Tauri 构建配置或主窗口约束不符合规范",
)
check(
  String(tauri?.app?.security?.csp ?? "").includes("default-src 'self'") &&
    String(tauri?.app?.security?.csp ?? "").includes("script-src 'self'") &&
    String(tauri?.app?.security?.csp ?? "").includes(
      "connect-src 'self' ipc: http://ipc.localhost",
    ) &&
    !String(tauri?.app?.security?.csp ?? "").includes("connect-src *"),
  "Tauri CSP 严格同源（仅增加 IPC 协议；无通配 connect-src）",
  "Tauri CSP 不符合严格同源基线",
)
check(
  Array.isArray(capability?.permissions) &&
    capability.permissions.length === 1 &&
    capability.permissions[0] === "core:default" &&
    JSON.stringify(capability?.windows) === JSON.stringify(["main"]),
  "Tauri capabilities 最小权限：仅 core:default + main 窗口",
  "Tauri capabilities 含多余权限或窗口声明",
)
check(
  /^version = "[^"]+"$/m.test(cargo) &&
    cargo.includes(`version = "${pkgVersion}"`) &&
    cargo.includes("tauri-build") &&
    cargo.includes("tauri =") &&
    /^name = "[a-z0-9-]+"$/m.test(cargo) &&
    !/tauri-plugin-(?:http|fs|shell|process)/.test(cargo),
  "Tauri Cargo.toml 版本一致 + 无网络/文件系统/shell 原生插件",
  "src-tauri/Cargo.toml 版本或依赖不合规",
)
const desktopIconChecks = [
  ["src-tauri/icons/32x32.png", "png"],
  ["src-tauri/icons/128x128.png", "png"],
  ["src-tauri/icons/128x128@2x.png", "png"],
  ["src-tauri/icons/icon.icns", "icns"],
  ["src-tauri/icons/icon.ico", "ico"],
]
for (const [rel, kind] of desktopIconChecks) {
  if (!exists(rel)) {
    fail(`桌面图标缺失：${rel}`)
    continue
  }
  const buf = readFileSync(join(root, rel))
  const valid =
    !lfsPointer(buf) &&
    (kind === "png"
      ? buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47
      : kind === "icns"
        ? buf.subarray(0, 4).toString("ascii") === "icns"
        : buf.subarray(0, 4).toString("hex") === "00000100")
  check(valid, `桌面图标有效：${rel}`, `桌面图标无效或为 LFS 指针：${rel}`)
}
check(
  (tauri?.bundle?.icon ?? []).every((rel) => exists(`src-tauri/${rel}`)),
  "Tauri bundle.icon 清单文件全部存在",
)
const bridgeSource = read("src/native/bridge.ts")
check(
  bridgeSource.includes("__TAURI_INTERNALS__") &&
    bridgeSource.includes("isDesktopApp") &&
    bridgeSource.includes("isEmbeddedShell") &&
    read("src/pwa.ts").includes("isEmbeddedShell"),
  "原生桥接层包含 Tauri 桌面探测（desktop）且桌面端跳过 SW",
  "src/native/bridge.ts / src/pwa.ts 缺少桌面端探测或 SW 跳过逻辑",
)

// ── 4. 全端 Logo 引用与资源一致性 ─────────────────────────────────────────
const indexHtml = read("index.html")
check(
  indexHtml.includes("/yyc3-icons/favicon/favicon.ico"),
  "index.html 引用 favicon.ico（yyc3-icons/favicon）",
)
check(
  indexHtml.includes("/yyc3-icons/favicon/favicon-32x32.png"),
  "index.html 引用 favicon-32x32.png",
)
check(
  indexHtml.includes("/yyc3-icons/favicon/favicon-16x16.png"),
  "index.html 引用 favicon-16x16.png",
)
const appleTouchIcon = pngInfo("public/apple-touch-icon.png")
check(
  indexHtml.includes("/apple-touch-icon.png") &&
    appleTouchIcon.isPng &&
    !appleTouchIcon.isLfsPointer &&
    appleTouchIcon.width === 180 &&
    appleTouchIcon.height === 180 &&
    appleTouchIcon.colorType === 2,
  "index.html Apple Touch 引用 v2 不透明 apple-touch-icon.png（180×180 RGB）",
  "index.html Apple Touch 未引用 v2 不透明 apple-touch-icon.png（180×180 RGB）",
)

const vite = read("vite.config.ts")
check(
  vite.includes('src: "pwa-192.png"'),
  "PWA manifest 192 any 引用 v2 pwa-192.png",
)
check(
  vite.includes('src: "pwa-512.png"'),
  "PWA manifest 512 any 引用 v2 pwa-512.png",
)
check(
  vite.includes("pwa-maskable-512.png"),
  "PWA manifest maskable 引用 pwa-maskable-512.png",
)
check(
  vite.includes(`name: "${appName}`) ||
    vite.includes(`${appName} — 本地音乐播放器`),
  `vite.config.ts manifest 含品牌名 ${appName}`,
)

const navigation = read("src/components/Navigation.tsx")
check(
  navigation.includes("/yyc3-icons/favicon/favicon-48x48.png"),
  "Navigation 品牌标引用 yyc3-icons/favicon 48×48",
)

const iconFiles = [
  "public/yyc3-icons/favicon/favicon.ico",
  "public/yyc3-icons/favicon/favicon-16x16.png",
  "public/yyc3-icons/favicon/favicon-32x32.png",
  "public/yyc3-icons/favicon/favicon-48x48.png",
  "public/yyc3-icons/favicon/favicon-96x96.png",
  "public/yyc3-icons/ios/AppIcon.appiconset/Icon-App-60x60@3x.png",
  "public/yyc3-icons/android/mipmap-xxxhdpi/ic_launcher.png",
  "public/yyc3-icons/android/playstore-icon.png",
  "public/pwa-192.png",
  "public/pwa-512.png",
  "public/pwa-maskable-512.png",
]
for (const rel of iconFiles) {
  const full = join(root, rel)
  if (!existsSync(full) || statSync(full).size === 0) {
    fail(`Logo 资产缺失或为空：${rel}`)
    continue
  }
  const buf = readFileSync(full)
  const isLfsPointer = buf
    .subarray(0, 44)
    .toString("utf8")
    .startsWith("version https://git-lfs.github.com/spec/v1")
  check(
    !isLfsPointer,
    `Logo 资产为真实内容（非 Git LFS 指针）：${rel}`,
    `Logo 资产是 Git LFS 指针 — checkout 必须启用 lfs: true 或执行 git lfs pull：${rel}`,
  )
  if (rel.endsWith(".png")) {
    const pngMagic =
      buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47
    check(
      pngMagic,
      `PNG 魔数有效：${rel}`,
      `PNG 魔数无效（疑似 LFS 指针）：${rel}`,
    )
  }
}

const pwaLogoSpecs = [
  ["public/pwa-192.png", 192],
  ["public/pwa-512.png", 512],
  ["public/pwa-maskable-512.png", 512],
  ["public/apple-touch-icon.png", 180],
]
const pwaLogoIssues = pwaLogoSpecs
  .map(([rel, size]) => ({ rel, size, info: pngInfo(rel) }))
  .filter(
    ({ info, size }) =>
      !info.isPng ||
      info.isLfsPointer ||
      info.width !== size ||
      info.height !== size ||
      info.colorType !== 2,
  )
  .map(({ rel }) => rel)
check(
  pwaLogoIssues.length === 0,
  "运行期 PWA/Apple-Touch Logo 为 v2 不透明 RGB PNG（192 / 512 / maskable 512 / 180）",
  `运行期 PWA/Apple-Touch Logo 规格异常：${pwaLogoIssues.join("、")}`,
)
const androidLegacySizes = {
  mdpi: 48,
  hdpi: 72,
  xhdpi: 96,
  xxhdpi: 144,
  xxxhdpi: 192,
}
const androidAdaptiveSizes = {
  mdpi: 108,
  hdpi: 162,
  xhdpi: 216,
  xxhdpi: 324,
  xxxhdpi: 432,
}
for (const density of Object.keys(androidLegacySizes)) {
  const base = `android/app/src/main/res/mipmap-${density}`
  const legacySize = androidLegacySizes[density]
  const adaptiveSize = androidAdaptiveSizes[density]
  const legacyIcon = pngInfo(`${base}/ic_launcher.png`)
  const roundIcon = pngInfo(`${base}/ic_launcher_round.png`)
  const foregroundIcon = pngInfo(`${base}/ic_launcher_foreground.png`)
  const monochromeIcon = pngInfo(`${base}/ic_launcher_monochrome.png`)
  const issues = []
  if (
    !legacyIcon.isPng ||
    legacyIcon.isLfsPointer ||
    legacyIcon.width !== legacySize ||
    legacyIcon.height !== legacySize ||
    legacyIcon.colorType !== 2
  )
    issues.push("legacy 图标应为不透明 RGB 正方形")
  if (
    !roundIcon.isPng ||
    roundIcon.isLfsPointer ||
    roundIcon.width !== legacySize ||
    roundIcon.colorType !== 6
  )
    issues.push("round 图标应为 RGBA 圆形")
  if (
    !foregroundIcon.isPng ||
    foregroundIcon.isLfsPointer ||
    foregroundIcon.width !== adaptiveSize ||
    foregroundIcon.height !== adaptiveSize ||
    foregroundIcon.colorType !== 6
  )
    issues.push(`adaptive foreground 应为 ${adaptiveSize}px RGBA（安全区）`)
  if (
    !monochromeIcon.isPng ||
    monochromeIcon.isLfsPointer ||
    monochromeIcon.width !== adaptiveSize ||
    monochromeIcon.height !== adaptiveSize ||
    monochromeIcon.colorType !== 6
  )
    issues.push(`monochrome 应为 ${adaptiveSize}px RGBA`)
  check(
    issues.length === 0,
    `Android ${density} 品牌图标四层就绪（legacy ${legacySize}px / round / adaptive ${adaptiveSize}px / monochrome）`,
    `Android ${density} 图标规格异常：${issues.join("；")}`,
  )
}
const adaptiveV26 = read(
  "android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml",
)
const adaptiveV33 = read(
  "android/app/src/main/res/mipmap-anydpi-v33/ic_launcher.xml",
)
const adaptiveRoundV33 = read(
  "android/app/src/main/res/mipmap-anydpi-v33/ic_launcher_round.xml",
)
const launchStyles = read("android/app/src/main/res/values/styles.xml")
check(
  adaptiveV26.includes("@color/ic_launcher_background") &&
    adaptiveV26.includes("@mipmap/ic_launcher_foreground") &&
    adaptiveV33.includes(
      '<monochrome android:drawable="@mipmap/ic_launcher_monochrome"/>',
    ) &&
    adaptiveRoundV33.includes(
      '<monochrome android:drawable="@mipmap/ic_launcher_monochrome"/>',
    ) &&
    read("android/app/src/main/res/values/ic_launcher_background.xml").includes(
      "#0C1017",
    ) &&
    launchStyles.includes("windowSplashScreenBackground") &&
    launchStyles.includes("@color/ic_launcher_background") &&
    launchStyles.includes("postSplashScreenTheme") &&
    launchStyles.includes("@drawable/splash"),
  "Android adaptive icon（v26 foreground + v33 monochrome）与 #0C1017 深色启动主题配置完整",
  "Android adaptive icon XML / monochrome / 背景色 / 深色启动主题配置缺失",
)
const splashFiles = []
const collectSplashes = (dir) => {
  if (!existsSync(dir)) return
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) collectSplashes(full)
    else if (entry === "splash.png") splashFiles.push(relative(root, full))
  }
}
collectSplashes(join(root, "android/app/src/main/res"))
const splashIssues = splashFiles
  .map((rel) => ({ rel, info: pngInfo(rel) }))
  .filter(
    ({ info }) =>
      !info.isPng || info.isLfsPointer || info.colorType !== 2 || !info.width,
  )
  .map(({ rel }) => rel)
check(
  splashFiles.length >= 11 && splashIssues.length === 0,
  `Android 品牌启动图全部就绪（${splashFiles.length} 个不透明 PNG，替换默认模板图）`,
  `Android splash 异常：数量=${splashFiles.length} 异常=${splashIssues.join("、")}`,
)
const gradleSlug = gradle.match(/def artifactSlug = "([^"]+)"/)?.[1] ?? ""
check(
  /^[A-Za-z0-9._-]+$/.test(gradleSlug) &&
    gradle.includes("applicationVariants.all") &&
    gradle.includes(
      "${artifactSlug}-v${variant.versionName}-${variant.buildType.name}${unsignedSuffix}.apk",
    ) &&
    gradle.includes("-unsigned") &&
    manifest?.targets?.android?.output ===
      `android/app/build/outputs/apk/debug/${gradleSlug}-v${pkgVersion}-debug.apk` &&
    JSON.parse(read("templates/library.json")).platforms?.android?.artifact ===
      "android/app/build/outputs/apk/debug/{artifactSlug}-v{versionName}-debug.apk",
  `Android APK 品牌命名：${gradleSlug}-v${pkgVersion}-{debug|release}[-unsigned].apk（与 manifest/library 一致）`,
  `Android APK 命名配置不一致：slug=${gradleSlug || "?"} output=${manifest?.targets?.android?.output || "?"}`,
)
check(
  read(".github/workflows/android-apk.yml").includes("MoYu-debug-apk") &&
    read(".github/workflows/android-apk.yml").includes("MoYu-release-apk"),
  "android-apk.yml artifact 命名与产品品牌一致（MoYu-debug-apk / MoYu-release-apk）",
  "android-apk.yml artifact 名称未同步品牌命名",
)
const runtimePublicScript = exists("scripts/runtime-public.mjs")
  ? read("scripts/runtime-public.mjs")
  : ""
check(
  gradle.includes("minifyEnabled true") &&
    gradle.includes("shrinkResources true") &&
    gradle.includes("proguard-android-optimize.txt") &&
    read("android/app/proguard-rules.pro").includes(
      "extends com.getcapacitor.Plugin",
    ) &&
    read("vite.config.ts").includes("prepareRuntimePublic") &&
    read("vite.config.ts").includes("assertRuntimeDist") &&
    runtimePublicScript.includes("apple-touch-icon.png") &&
    runtimePublicScript.includes("FORBIDDEN_BUNDLE_PATHS") &&
    runtimePublicScript.includes("RUNTIME_ICON_DIRS"),
  "Android Release 启用 R8 + shrinkResources，且构建期仅打包运行期正确 Logo 资产",
  "Android Release 优化（R8/shrinkResources/ProGuard）或运行期 Logo 资产过滤配置缺失",
)

// ── 5. 部署与工作流关键门禁 ──────────────────────────────────────────────
const ci = read(".github/workflows/ci.yml")
const deploy = read(".github/workflows/deploy-pages.yml")
const androidWf = read(".github/workflows/android-apk.yml")
const iosWf = read(".github/workflows/ios-build.yml")
const desktopWf = read(".github/workflows/desktop-build.yml")
const checkoutLfs = (text) => {
  const checkouts = (text.match(/actions\/checkout@v4/g) ?? []).length
  const lfs = (text.match(/^\s+lfs:\s*true\s*$/gm) ?? []).length
  return checkouts > 0 && checkouts === lfs
}
check(
  checkoutLfs(ci) &&
    checkoutLfs(deploy) &&
    checkoutLfs(androidWf) &&
    checkoutLfs(iosWf) &&
    checkoutLfs(desktopWf),
  "全部 workflow 的 actions/checkout 启用 lfs: true（Git LFS 图片不落成指针）",
  "存在未启用 lfs: true 的 actions/checkout — 会导致 LFS 跟踪的 PNG 变成指针文件（线上/APK 图片损坏）",
)
check(
  deploy.includes("89504e47") &&
    deploy.includes('probe_png "/pwa-512.png"') &&
    deploy.includes('probe_png "/apple-touch-icon.png"') &&
    !deploy.includes("/yyc3-icons/android/playstore-icon.png"),
  "deploy-pages.yml 线上健康探测校验运行期 v2 Logo 与 PNG 魔数（拦截 LFS 指针）",
)
check(
  ci.includes("pnpm run template:verify"),
  "ci.yml 接入 template:verify 门禁",
)
check(
  ci.includes("pnpm run format:check") &&
    deploy.includes("pnpm run format:check"),
  "CI 与 Pages 工作流接入 oxfmt format:check 门禁",
  "ci.yml / deploy-pages.yml 缺少 pnpm run format:check 格式门禁",
)
check(
  ci.includes('MOYU_PWA_TEST: "1"') &&
    ci.includes("vite preview --host 127.0.0.1 --port 3001"),
  "ci.yml 含生产构建 PWA 浏览器测试（MOYU_PWA_TEST=1 + vite preview）",
  "ci.yml 缺少生产构建 PWA 浏览器测试步骤（offline-pwa 用例会被跳过）",
)
check(
  ci.includes("pnpm run test:coverage") &&
    ci.includes("update-coverage-badge.mjs --check"),
  "ci.yml 含覆盖率与徽章校验",
)
check(
  ci.includes("dist/CNAME") && ci.includes(domain),
  `ci.yml 校验 CNAME 域名 ${domain}`,
)
check(
  deploy.includes("actions/configure-pages") &&
    deploy.includes("actions/upload-pages-artifact") &&
    deploy.includes("actions/deploy-pages"),
  "deploy-pages.yml 使用官方 Pages Action 流程",
)
check(
  deploy.includes(domain) && deploy.includes("dist/CNAME"),
  `deploy-pages.yml 绑定域名 ${domain} 并校验 CNAME`,
)
check(
  deploy.includes("template.manifest.json") &&
    deploy.includes("EXPECTED_DOMAIN") &&
    deploy.includes("EXPECTED_BRAND"),
  "deploy-pages.yml 品牌/域名由 template.manifest.json 驱动（模板初始化后免手工改 workflow）",
  "deploy-pages.yml 应通过 template.manifest.json 读取品牌名与域名（而非硬编码）",
)
check(
  androidWf.includes("assembleDebug") && androidWf.includes("assembleRelease"),
  "android-apk.yml 构建 debug + release APK",
)
check(
  /^permissions:\s*\n\s+contents:\s*read\s*$/m.test(androidWf) &&
    /timeout-minutes:/.test(androidWf),
  "android-apk.yml 具备最小权限 permissions（contents: read）与 timeout-minutes 保护",
  "android-apk.yml 缺少顶层 permissions: contents: read 或 timeout-minutes 保护",
)
check(
  androidWf.includes("ANDROID_KEYSTORE_BASE64"),
  "android-apk.yml 签名凭据来自 Secrets（经 job env）",
)
check(
  !/^\s*if:.*secrets\./m.test(androidWf),
  "android-apk.yml 未在 if 条件中直接引用 secrets 上下文",
  "android-apk.yml 在 if 条件中直接使用了 secrets（Actions 不支持）",
)
check(
  iosWf.includes("pnpm run ios:debug") &&
    iosWf.includes("pnpm run ios:release") &&
    iosWf.includes("macos-latest") &&
    /^permissions:\s*\n\s+contents:\s*read\s*$/m.test(iosWf) &&
    /timeout-minutes:/.test(iosWf) &&
    iosWf.includes('tags: ["v*"]') &&
    !/^\s*if:.*secrets\./m.test(iosWf),
  "ios-build.yml 构建模拟器 + 无签名设备包，macOS runner + 最小权限 + 超时 + 标签触发",
  "ios-build.yml 缺少构建步骤/权限/超时/标签门禁",
)
check(
  desktopWf.includes("pnpm run desktop:build") &&
    desktopWf.includes("macos-latest") &&
    desktopWf.includes("ubuntu-22.04") &&
    desktopWf.includes("windows-latest") &&
    /^permissions:\s*\n\s+contents:\s*read\s*$/m.test(desktopWf) &&
    /timeout-minutes:/.test(desktopWf) &&
    desktopWf.includes('tags: ["v*"]') &&
    !/^\s*if:.*secrets\./m.test(desktopWf),
  "desktop-build.yml 覆盖 macOS/Ubuntu/Windows 三平台 Tauri bundle + 最小权限 + 超时 + 标签触发",
  "desktop-build.yml 缺少三平台矩阵/权限/超时/标签门禁",
)

// ── 5.5 模板库目录（templates/library.json） ─────────────────────────────
let library = null
const libraryRaw = read("templates/library.json")
if (libraryRaw) {
  try {
    library = JSON.parse(libraryRaw)
  } catch (error) {
    fail(`templates/library.json 解析失败：${error.message}`)
  }
}
const libraryPlatforms = Object.keys(library?.platforms ?? {})
check(
  manifest?.templateLibrary === "templates/library.json" &&
    library?.schemaVersion === 1 &&
    library?.canonicalTemplate?.manifest === "template.manifest.json",
  "模板库目录与 template.manifest.json 互相引用有效",
  "模板库目录缺失/版本不符/canonicalTemplate 未指向 template.manifest.json",
)
check(
  JSON.stringify(libraryPlatforms.sort()) ===
    JSON.stringify(["android", "desktop", "ios", "pwa", "web"]) &&
    libraryPlatforms.every(
      (key) =>
        library.platforms[key].status === "ready" &&
        manifest?.targets?.[key]?.status === "ready",
    ),
  "模板库五端（web/pwa/android/ios/desktop）全部 ready 且与 manifest target 一致",
  "模板库平台清单或状态与 template.manifest.json 不一致",
)
const libraryWorkflowIssues = libraryPlatforms.filter(
  (key) =>
    !library.platforms[key].workflow ||
    !exists(library.platforms[key].workflow) ||
    library.platforms[key].workflow !== manifest?.targets?.[key]?.workflow,
)
check(
  libraryWorkflowIssues.length === 0,
  "模板库各平台 workflow 路径存在且与 manifest 一致",
  `模板库平台 workflow 不一致：${libraryWorkflowIssues.join("、")}`,
)
const libraryDocPaths = Object.values(library?.docs ?? {})
check(
  libraryDocPaths.length > 0 &&
    libraryDocPaths.every((rel) => exists(rel)) &&
    [
      "templateLibrary",
      "templateManual",
      "platformDesign",
      "namingGuide",
      "culturePlan",
      "promptSystem",
    ].every((key) => libraryDocPaths.includes(manifest?.docs?.[key])),
  "模板库文档索引全部可达并与 manifest.docs 对齐",
  "模板库 docs 路径缺失或与 manifest.docs 不一致",
)
check(
  JSON.stringify(library?.presets?.["full-multiplatform"]?.platforms) ===
    JSON.stringify(["web", "pwa", "android", "ios", "desktop"]) &&
    Array.isArray(library?.variables) &&
    library.variables.length >= 5 &&
    library?.commands?.info === "pnpm run template:info" &&
    Boolean(pkg?.scripts?.["template:info"]),
  "模板库预设/变量/命令完整（full-multiplatform + 5 参数 + template:info）",
  "模板库预设、初始化变量或命令声明不完整",
)

// ── 5.6 命名规范与文化要素门禁 ────────────────────────────────────────────
const kebabCase = (value) =>
  typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
let culture = null
const cultureRaw = read("templates/culture.json")
if (cultureRaw) {
  try {
    culture = JSON.parse(cultureRaw)
  } catch (error) {
    fail(`templates/culture.json 解析失败：${error.message}`)
  }
}
check(
  manifest?.cultureKit === "templates/culture.json" &&
    library?.cultureKit === "templates/culture.json" &&
    culture?.schemaVersion === 1,
  "文化要素包 templates/culture.json 就绪并被 manifest/library 引用",
  "templates/culture.json 缺失或未在 manifest/library 中登记",
)
check(
  culture?.brand?.main === "YYC³" &&
    culture?.brand?.ascii === "YYC3" &&
    String(culture?.brand?.legal ?? "").includes("YanYuCloudCube™") &&
    culture?.brand?.team === "YYC³ Team" &&
    culture?.brand?.email === "admin@0379.email",
  "文化包品牌写法符合标规（YYC³ 正文 / YYC3 ASCII / YanYuCloudCube™ / YYC³ Team）",
  "文化包品牌字段与《标头标尾》/《命名规范》不一致",
)
check(
  culture?.slogans?.zh1 === "言启象限 | 语枢未来" &&
    culture?.slogans?.en1 ===
      "Words Initiate Quadrants, Language Serves as Core for Future" &&
    culture?.slogans?.zh2 === "万象归元于云枢 | 深栈智启新纪元" &&
    culture?.slogans?.en2 ===
      "All things converge in cloud pivot; Deep stacks ignite a new era of intelligence",
  "文化包中英文标语与《标头标尾》完全一致",
  "文化包标语与《标头标尾》不一致",
)
check(
  ["fiveHigh", "fiveStandard", "fiveTransformation", "fiveDimension"].every(
    (key) =>
      Array.isArray(culture?.coreMechanisms?.[key]) &&
      culture.coreMechanisms[key].length === 5,
  ),
  "文化包五高/五标/五化/五维机制各 5 项齐全",
  "文化包核心机制缺失或数量不为 5",
)
check(
  culture?.product?.brand === appName &&
    culture?.product?.engineeringNamespace === "yyc3" &&
    Boolean(culture?.product?.tagline),
  `文化包产品品牌/口号与 manifest 品牌一致（${appName} / yyc3）`,
  "文化包 product 字段与 manifest 品牌或工程命名空间不一致",
)
check(
  (appName !== "MoYu" ||
    String(culture?.product?.brandEtymology ?? "").includes("沫语")) &&
    !String(culture?.product?.brandEtymology ?? "").includes("墨语") &&
    !read("docs/YYC3-音乐播放器-全端命名指导规范.md").includes("墨语") &&
    !read("docs/YYC3-音乐播放器-YYC3文化带入规划.md").includes("墨语"),
  "品牌中文名统一为“MoYu（沫语）”（文化包/命名规范/文化规划无“墨语”残留）",
  "品牌中文名仍残留“墨语”或未统一为“MoYu（沫语）”",
)
check(
  culture?.docs?.namingGuide === manifest?.docs?.namingGuide &&
    culture?.docs?.culturePlan === manifest?.docs?.culturePlan &&
    Object.values(culture?.docs ?? {}).every((rel) => exists(rel)),
  "文化包命名/文化文档索引与 manifest.docs 对齐且文件存在",
  "文化包 docs 索引与 manifest.docs 不一致或文档缺失",
)
check(
  /^yyc3-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(packageName) &&
    /^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)+$/.test(appId) &&
    /^(?=.{3,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(
      domain,
    ),
  `命名规范校验：package ${packageName}（yyc3-*）· appId ${appId}（反向域名）· domain ${domain}`,
  `命名不合规：packageName=${packageName || "?"}，appId=${appId || "?"}，domain=${domain || "?"}`,
)
check(
  kebabCase(manifest?.templateId) &&
    kebabCase(library?.libraryId) &&
    kebabCase(library?.canonicalTemplate?.templateId) &&
    Object.keys(library?.platforms ?? {}).every(kebabCase) &&
    Object.values(library?.platforms ?? {}).every((p) => kebabCase(p.id)) &&
    Object.keys(library?.presets ?? {}).every(kebabCase) &&
    Object.values(library?.platforms ?? {}).every(
      (p) =>
        Array.isArray(p.capabilities) &&
        p.capabilities.length > 0 &&
        p.capabilities.every(kebabCase),
    ) &&
    (library?.variables ?? []).every((v) => /^--[a-z][a-z0-9-]*$/.test(v.cli)),
  "模板库 ID / 平台键与 ID / 预设键 / 能力键 / 变量 CLI 全量 kebab-case",
  "模板库存在非 kebab-case 标识或非法变量 CLI",
)
const workflowFiles = readdirSync(join(root, ".github/workflows")).filter((f) =>
  /\.ya?ml$/.test(f),
)
check(
  workflowFiles.length >= 5 &&
    workflowFiles.every((f) => /^[a-z0-9]+(?:-[a-z0-9]+)*\.ya?ml$/.test(f)),
  `工作流文件名 kebab-case（${workflowFiles.length} 个）`,
  `存在非法工作流文件名：${workflowFiles.filter((f) => !/^[a-z0-9]+(?:-[a-z0-9]+)*\.ya?ml$/.test(f)).join("、")}`,
)
const componentFiles = readdirSync(join(root, "src/components")).filter((f) =>
  f.endsWith(".tsx"),
)
const badComponents = componentFiles.filter(
  (f) => f !== "ui.tsx" && !/^[A-Z][A-Za-z0-9]*\.tsx$/.test(f),
)
const hookFiles = readdirSync(join(root, "src/components")).filter((f) =>
  /^use.*\.ts$/.test(f),
)
const scriptFiles = readdirSync(join(root, "scripts")).filter((f) =>
  /\.(mjs|sh)$/.test(f),
)
check(
  badComponents.length === 0 &&
    hookFiles.every((f) => /^use[A-Z][A-Za-z0-9]*\.ts$/.test(f)) &&
    scriptFiles.every((f) => /^[a-z0-9]+(?:-[a-z0-9]+)*\.(mjs|sh)$/.test(f)),
  "源码命名规范：组件 PascalCase / Hook useXxx.ts / 脚本 kebab-case（ui.tsx 已登记豁免）",
  `源码命名异常：${badComponents.join("、") || "hook/script naming"}`,
)
check(
  (cargo.match(/^name = "([^"]+)"$/m)?.[1] ?? "") === "moyu-desktop" ||
    /^yyc3-[a-z0-9-]+-desktop$/.test(
      cargo.match(/^name = "([^"]+)"$/m)?.[1] ?? "",
    ),
  "桌面 crate 命名遵循 yyc3-*-desktop（当前 moyu-desktop 已登记豁免）",
  "桌面 crate 名称不符合命名规范且未登记豁免",
)

// ── 6. 工程不变量与安全边界 ───────────────────────────────────────────────
const storage = read("src/storage.ts")
check(/openDB<[^>]*>\("aura"/.test(storage), "IndexedDB 库名保持兼容值 aura")
check(
  /default-src 'self'/.test(vite) &&
    /script-src 'self'/.test(vite) &&
    /connect-src 'self'/.test(vite),
  "生产 CSP 严格同源（default-src / script-src / connect-src 'self'）",
)
check(
  !/googletagmanager|googleAnalyticsId|\bgtag\s*\(/i.test(vite) &&
    !/googletagmanager/i.test(read("index.html")),
  "构建配置与入口无外部统计/追踪脚本（零追踪不变量）",
  "发现外部统计/追踪脚本残留（违背本地优先零追踪不变量）",
)

const srcFiles = []
const walkSrc = (dir) => {
  if (!existsSync(dir)) return
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) walkSrc(full)
    else if (/\.(ts|tsx|js|jsx)$/.test(entry)) srcFiles.push(full)
  }
}
walkSrc(join(root, "src"))
const directCapacitor = srcFiles
  .filter((f) => !f.endsWith(join("src", "native", "bridge.ts")))
  .filter((f) =>
    /(?:from\s+|import\(\s*)["']@capacitor\//.test(readFileSync(f, "utf8")),
  )
  .map((f) => relative(root, f))
check(
  directCapacitor.length === 0,
  "Capacitor API 仅由 src/native/bridge.ts 引用",
  `发现业务代码直接引用 @capacitor/*：${directCapacitor.join("、")}`,
)

const businessNetworkApis = srcFiles
  .filter((f) => !f.endsWith(join("src", "sw.js")))
  .filter((f) =>
    /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\s*\(/.test(
      readFileSync(f, "utf8"),
    ),
  )
  .map((f) => relative(root, f))
check(
  businessNetworkApis.length === 0,
  "业务代码零外部网络请求（严格 CSP connect-src 'self'；仅 src/sw.js 允许同源缓存 fetch）",
  `发现业务代码网络请求（违背本地优先/严格 CSP）：${businessNetworkApis.join("、")}`,
)
const browserTestFiles = []
const walkBrowserTests = (dir) => {
  if (!existsSync(dir)) return
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) walkBrowserTests(full)
    else if (/\.(ts|tsx|js)$/.test(entry)) browserTestFiles.push(full)
  }
}
walkBrowserTests(join(root, "tests/browser"))
const devOnlyTestRefs = browserTestFiles
  .filter((f) => readFileSync(f, "utf8").includes("/src/storage.ts"))
  .map((f) => relative(root, f))
check(
  devOnlyTestRefs.length === 0,
  "浏览器测试不依赖 dev-only 源路径（可同时运行于 dev 与生产 dist 预览）",
  `发现浏览器测试引用 /src/storage.ts（生产构建不可用）：${devOnlyTestRefs.join("、")}`,
)

const gitignore = read(".gitignore")
check(
  /keystore\.properties/.test(gitignore) &&
    /\*\.jks/.test(gitignore) &&
    /\*\.keystore/.test(gitignore),
  ".gitignore 拦截签名凭据（keystore.properties / *.jks / *.keystore）",
)

const skipDirs = new Set([
  ".git",
  "node_modules",
  "dist",
  "dist-lib",
  "coverage",
  "playwright-report",
  "test-results",
  ".mimosa",
  ".v2c",
  ".video_agent",
  "target",
  "DerivedData",
])
const skipPathPrefixes = [
  join("android", "app", "build"),
  join("android", ".gradle"),
  join("ios", "build"),
  join("ios", "App", "App", "public"),
  join("ios", "capacitor-cordova-ios-plugins"),
  join("src-tauri", "target"),
  join("src-tauri", "gen"),
]
const secretFiles = []
const scanSecretFiles = (dir) => {
  if (!existsSync(dir)) return
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      if (skipDirs.has(entry)) continue
      const relDir = relative(root, full)
      if (
        skipPathPrefixes.some(
          (prefix) => relDir === prefix || relDir.startsWith(prefix + "/"),
        )
      )
        continue
      scanSecretFiles(full)
    } else if (
      /\.(jks|keystore|p12|mobileprovision|ipa)$/.test(entry) ||
      entry === "keystore.properties"
    ) {
      secretFiles.push(relative(root, full))
    }
  }
}
scanSecretFiles(root)
check(
  secretFiles.length === 0,
  "工作区无签名/密钥文件（*.jks / *.keystore / *.p12 / *.mobileprovision / *.ipa / keystore.properties）",
  `发现敏感签名材料：${secretFiles.join("、")}`,
)
check(
  /ios\/build\//.test(gitignore) &&
    /src-tauri\/target\//.test(gitignore) &&
    /\*\.p12/.test(gitignore) &&
    /\*\.mobileprovision/.test(gitignore),
  ".gitignore 拦截 iOS/桌面构建产物与 Apple 签名材料",
  ".gitignore 缺少 iOS/桌面构建目录或 Apple 签名材料规则",
)

// ── 7. 文档链接完整性（新增文档集） ───────────────────────────────────────
const linkDocs = [
  "TEMPLATE.md",
  "README.md",
  "docs/README.md",
  "docs/YYC3-音乐播放器-项目记录-压缩检索与需求总结.md",
  "docs/YYC3-音乐播放器-品牌-全端Logo资产引用规范.md",
  "docs/YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md",
  `${promptDir}/README.md`,
  ...promptFiles.map((f) => `${promptDir}/${f}`),
]
const brokenLinks = []
for (const doc of linkDocs) {
  if (!exists(doc)) continue
  const content = readFileSync(join(root, doc), "utf8").replace(/\r\n/g, "\n")
  const dir = dirname(join(root, doc))
  for (const match of content.matchAll(
    /\]\((\.{1,2}\/[^)\s]+?\.md)(?:#[^)]*)?\)/g,
  )) {
    const target = resolve(dir, decodeURIComponent(match[1]))
    if (!existsSync(target)) brokenLinks.push(`${doc} → ${match[1]}`)
  }
}
check(
  brokenLinks.length === 0,
  `文档相对链接可达（检查 ${linkDocs.length} 篇）`,
  `发现失效文档链接：\n      - ${brokenLinks.join("\n      - ")}`,
)

// ── 8. 全量 docs 规范（frontmatter / 品牌标尾 / 变更历史 / 相对链接） ─────────
const requiredDocKeys = [
  "file",
  "title",
  "description",
  "author",
  "version",
  "created",
  "updated",
  "status",
  "tags",
  "category",
  "language",
  "audience",
  "complexity",
]
const allDocs = []
const walkDocs = (dir) => {
  if (!existsSync(dir)) return
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) walkDocs(full)
    else if (entry.endsWith(".md")) allDocs.push(full)
  }
}
walkDocs(join(root, "docs"))
const docIssues = []
for (const full of allDocs) {
  const rel = relative(root, full)
  const docName = rel.split(/[\\/]/).pop() ?? ""
  if (docName.includes("YYC³")) {
    docIssues.push(`${rel}：文件名不得包含上标 YYC³（应使用 ASCII YYC3）`)
  } else if (
    docName !== "README.md" &&
    !/^(?:YYC3-|\d{2}-|\d{4}-\d{2}-\d{2}-|yyc3-[a-z0-9-]+-)/.test(docName)
  ) {
    docIssues.push(
      `${rel}：文档命名不符合 YYC3- / 序号 / 日期 / 小写项目名前缀规范`,
    )
  }
  const content = readFileSync(full, "utf8").replace(/\r\n/g, "\n")
  const fm = content.match(/^---\n([\s\S]*?)\n---\n/)
  if (!fm) docIssues.push(`${rel}：缺少 frontmatter`)
  else {
    const keys = [...fm[1].matchAll(/^([A-Za-z0-9_-]+):/gm)].map((m) => m[1])
    const missing = requiredDocKeys.filter((k) => !keys.includes(k))
    if (missing.length)
      docIssues.push(`${rel}：frontmatter 缺字段 ${missing.join(",")}`)
  }
  if (
    !content.includes("YYC³") ||
    !content.includes("admin@0379.email") ||
    !/<p align="center">[\s\S]*<\/p>\s*$/.test(content.trim())
  ) {
    docIssues.push(`${rel}：缺少 YYC³ 品牌标尾`)
  }
  if (!/变更历史|Change Log|Changelog/i.test(content))
    docIssues.push(`${rel}：缺少变更历史`)
  for (const m of content.matchAll(
    /\]\((\.{1,2}\/[^)\s]+?\.md)(?:#[^)]*)?\)/g,
  )) {
    const target = resolve(dirname(full), decodeURIComponent(m[1]))
    if (!existsSync(target)) docIssues.push(`${rel}：失效链接 ${m[1]}`)
  }
}
check(
  allDocs.length > 0 && docIssues.length === 0,
  `全量 docs 规范通过（${allDocs.length} 篇：frontmatter / 品牌标尾 / 变更历史 / 相对链接）`,
  `docs 规范问题（${docIssues.length} 项）：\n      - ${docIssues.join("\n      - ")}`,
)

// ── 汇总 ─────────────────────────────────────────────────────────────────
const total = passed.length + failures.length
if (failures.length > 0) {
  console.error(
    `\n[template:verify] FAIL — ${passed.length}/${total} 项通过，${failures.length} 项失败\n`,
  )
  process.exit(1)
}
console.log(`\n[template:verify] PASS — ${passed.length}/${total} 项全部通过\n`)
