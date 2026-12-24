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
  return readFileSync(p, "utf8")
}
const exists = (rel) => existsSync(join(root, rel))
const sha256 = (rel) =>
  createHash("sha256")
    .update(readFileSync(join(root, rel)))
    .digest("hex")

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
  "scripts/init-template.mjs",
  "scripts/verify-template.mjs",
  "scripts/update-coverage-badge.mjs",
  "docs/README.md",
  "docs/YYC3-团队通用-标规文档/README.md",
  "docs/YYC3-音乐播放器-项目记录-压缩检索与需求总结.md",
  "docs/YYC3-音乐播放器-品牌-全端Logo资产引用规范.md",
  "docs/YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md",
  "docs/YYC3-音乐播放器-运维手册.md",
  "docs/YYC3-音乐播放器-安装包生产-落地手册.md",
  "docs/YYC3-音乐播放器-全链路提示词闭环/README.md",
  ".github/workflows/ci.yml",
  ".github/workflows/deploy-pages.yml",
  ".github/workflows/android-apk.yml",
  "android/app/build.gradle",
  "android/app/src/main/res/values/strings.xml",
  "android/app/src/main/java",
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
    Boolean(pkg?.scripts?.["template:init"]),
  "package.json 含 template:init / template:verify 脚本",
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
check(
  indexHtml.includes(
    "/yyc3-icons/ios/AppIcon.appiconset/Icon-App-60x60@3x.png",
  ),
  "index.html Apple Touch 引用 yyc3-icons/ios 180×180",
)

const vite = read("vite.config.ts")
check(
  vite.includes("yyc3-icons/android/mipmap-xxxhdpi/ic_launcher.png"),
  "PWA manifest 192 any 引用 yyc3-icons/android 源图",
)
check(
  vite.includes("yyc3-icons/android/playstore-icon.png"),
  "PWA manifest 512 any 引用 yyc3-icons/android 源图",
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

if (
  exists("public/pwa-192.png") &&
  exists("public/yyc3-icons/android/mipmap-xxxhdpi/ic_launcher.png")
) {
  check(
    sha256("public/pwa-192.png") ===
      sha256("public/yyc3-icons/android/mipmap-xxxhdpi/ic_launcher.png"),
    "pwa-192.png 与 yyc3-icons/android 192 源图哈希一致",
  )
}
if (
  exists("public/pwa-512.png") &&
  exists("public/yyc3-icons/android/playstore-icon.png")
) {
  check(
    sha256("public/pwa-512.png") ===
      sha256("public/yyc3-icons/android/playstore-icon.png"),
    "pwa-512.png 与 yyc3-icons/android 512 源图哈希一致",
  )
}
for (const density of ["mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"]) {
  const resIcon = `android/app/src/main/res/mipmap-${density}/ic_launcher.png`
  const sourceIcon = `public/yyc3-icons/android/mipmap-${density}/ic_launcher.png`
  if (exists(resIcon) && exists(sourceIcon)) {
    check(
      sha256(resIcon) === sha256(sourceIcon),
      `Android ${density} ic_launcher 与 yyc3-icons 源图一致`,
    )
  } else {
    fail(`Android ${density} 图标或 yyc3-icons 源图缺失`)
  }
  check(
    exists(`android/app/src/main/res/mipmap-${density}/ic_launcher_round.png`),
    `Android ${density} ic_launcher_round.png 存在`,
    `Android ${density} ic_launcher_round.png 缺失`,
  )
}

// ── 5. 部署与工作流关键门禁 ──────────────────────────────────────────────
const ci = read(".github/workflows/ci.yml")
const deploy = read(".github/workflows/deploy-pages.yml")
const androidWf = read(".github/workflows/android-apk.yml")
const checkoutLfs = (text) => {
  const checkouts = (text.match(/actions\/checkout@v4/g) ?? []).length
  const lfs = (text.match(/^\s+lfs:\s*true\s*$/gm) ?? []).length
  return checkouts > 0 && checkouts === lfs
}
check(
  checkoutLfs(ci) && checkoutLfs(deploy) && checkoutLfs(androidWf),
  "全部 workflow 的 actions/checkout 启用 lfs: true（Git LFS 图片不落成指针）",
  "存在未启用 lfs: true 的 actions/checkout — 会导致 LFS 跟踪的 PNG 变成指针文件（线上/APK 图片损坏）",
)
check(
  deploy.includes("89504e47"),
  "deploy-pages.yml 线上健康探测校验 PNG 魔数（拦截 LFS 指针）",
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
])
const secretFiles = []
const scanSecretFiles = (dir) => {
  if (!existsSync(dir)) return
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      if (skipDirs.has(entry)) continue
      if (relative(root, full).startsWith(join("android", "app", "build")))
        continue
      if (relative(root, full).startsWith(join("android", ".gradle"))) continue
      scanSecretFiles(full)
    } else if (
      /\.(jks|keystore)$/.test(entry) ||
      entry === "keystore.properties"
    ) {
      secretFiles.push(relative(root, full))
    }
  }
}
scanSecretFiles(root)
check(
  secretFiles.length === 0,
  "工作区无签名/密钥文件（*.jks / *.keystore / keystore.properties）",
  `发现敏感签名材料：${secretFiles.join("、")}`,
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
  const content = readFileSync(join(root, doc), "utf8")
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
  const content = readFileSync(full, "utf8")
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
