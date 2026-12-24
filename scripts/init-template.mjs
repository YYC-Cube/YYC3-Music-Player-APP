#!/usr/bin/env node
/**
 * YYC³ 多端生产包项目模板仓 — 初始化脚本
 * 用法：
 *   node scripts/init-template.mjs --app-name "新应用" --app-id com.yyc3.newapp \
 *     --package-name yyc3-newapp --domain new.yyc3.cn [--repository YYC3-NewApp] [--dry-run]
 * 或：pnpm run template:init -- --app-name ... --dry-run
 *
 * 仅改写本仓内的项目标识/品牌/域名/包名，不执行 git 或网络操作；--dry-run 仅预览不落盘。
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmdirSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const today = new Date().toISOString().slice(0, 10)

function usage() {
  console.log(`
YYC³ 多端生产包模板初始化

必填参数：
  --app-name <name>        应用显示名（支持中文；不含引号/尖括号/&，≤ 40 字符）
  --app-id <reverse.domain> Android applicationId / namespace（小写反向域名，如 com.yyc3.nebula）
  --package-name <npm-name> package.json name 与 VERSION_ANCHOR.project（如 yyc3-nebula）
  --domain <host>           GitHub Pages 自定义域名（如 nebula.yyc3.cn），写入 public/CNAME 与 workflows

可选参数：
  --repository <repo-name>  仓库名（如 YYC3-Nebula），用于替换 README 中模板仓库名
  --dry-run                 只打印计划变更，不写入任何文件
  -h, --help                显示本帮助

示例：
  node scripts/init-template.mjs \\
    --app-name "星云笔记" \\
    --app-id com.yyc3.nebula \\
    --package-name yyc3-nebula \\
    --domain nebula.yyc3.cn \\
    --repository YYC3-Nebula

初始化后：pnpm install && pnpm run template:verify && pnpm exec tsc --noEmit && pnpm run test
`)
}

function parseArgs(argv) {
  const out = { dryRun: false, help: false }
  const flags = new Set([
    "app-name",
    "app-id",
    "package-name",
    "domain",
    "repository",
  ])
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i]
    if (token === "-h" || token === "--help") {
      out.help = true
      continue
    }
    if (token === "--dry-run") {
      out.dryRun = true
      continue
    }
    if (!token.startsWith("--")) throw new Error(`无法识别的参数：${token}`)
    const body = token.slice(2)
    const eq = body.indexOf("=")
    const key = eq >= 0 ? body.slice(0, eq) : body
    if (!flags.has(key)) throw new Error(`未知选项：--${key}`)
    let value
    if (eq >= 0) value = body.slice(eq + 1)
    else {
      value = argv[i + 1]
      if (value === undefined || value.startsWith("--"))
        throw new Error(`--${key} 缺少参数值`)
      i += 1
    }
    out[key.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = value
  }
  return out
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}
/** 仅替换独立品牌词，保留 useMoYu / MoYuDB 等内部标识符与 IndexedDB 库名 aura */
function standaloneToken(token) {
  return new RegExp(
    `(?<![A-Za-z0-9_$])${escapeRegExp(token)}(?![A-Za-z0-9_$])`,
    "g",
  )
}
function replaceAllLiteral(text, from, to) {
  if (!from || !to || from === to) return text
  return text.split(from).join(to)
}

let args
try {
  args = parseArgs(process.argv.slice(2))
} catch (error) {
  console.error(`\n[template:init] ${error.message}\n`)
  usage()
  process.exit(1)
}
if (args.help) {
  usage()
  process.exit(0)
}

const appName = (args.appName ?? "").trim()
const appId = (args.appId ?? "").trim()
const packageName = (args.packageName ?? "").trim()
const domain = (args.domain ?? "").trim().toLowerCase()
const repository = args.repository ? args.repository.trim() : ""

const errors = []
if (!appName) errors.push("缺少 --app-name")
if (!appId) errors.push("缺少 --app-id")
if (!packageName) errors.push("缺少 --package-name")
if (!domain) errors.push("缺少 --domain")
if (
  appName &&
  (appName.length > 40 || !/^[^\u0000-\u001f"'\\<>&]+$/u.test(appName))
) {
  errors.push(
    "--app-name 非法：长度需 ≤ 40 且不能含控制字符、引号、反斜杠、<、>、&",
  )
}
if (appId && !/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(appId)) {
  errors.push("--app-id 非法：需为小写反向域名（如 com.yyc3.nebula）")
}
if (
  packageName &&
  (packageName.length > 80 ||
    !/^yyc3-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(packageName))
) {
  errors.push(
    "--package-name 非法：需为 yyc3- 前缀 kebab-case 包名（如 yyc3-nebula）",
  )
}
if (
  domain &&
  !/^(?=.{3,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(
    domain,
  )
) {
  errors.push("--domain 非法：需为合法域名（如 nebula.yyc3.cn）")
}
if (repository && !/^[A-Za-z0-9._-]+$/.test(repository))
  errors.push("--repository 非法：仅允许字母/数字/._-")
if (errors.length > 0) {
  console.error(
    `\n[template:init] 参数校验失败：\n  - ${errors.join("\n  - ")}\n`,
  )
  usage()
  process.exit(1)
}

const manifestPath = join(root, "template.manifest.json")
let manifest = null
if (existsSync(manifestPath)) {
  try {
    manifest = JSON.parse(readFileSync(manifestPath, "utf8"))
  } catch (error) {
    console.error(
      `[template:init] template.manifest.json 解析失败：${error.message}`,
    )
    process.exit(1)
  }
}
const oldBrand = {
  name: manifest?.brand?.name ?? "MoYu",
  appId: manifest?.brand?.appId ?? "com.yyc3.music",
  packageName: manifest?.brand?.packageName ?? "yyc3-music-player-app",
  domain: manifest?.brand?.domain ?? "my-music.yyc3.cn",
  repository: manifest?.brand?.repository ?? "YYC3-Music-Player-APP",
}
const oldDomain = manifest?.deployment?.web?.domain ?? oldBrand.domain
const currentVersion = (() => {
  try {
    return (
      JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version ??
      "1.0.0"
    )
  } catch {
    return "1.0.0"
  }
})()
// APK 产物命名前缀：ASCII 品牌名合法则直用，否则回退 packageName 去 yyc3- 前缀
const artifactSlug = (() => {
  const ascii =
    /^[\x20-\x7E]+$/.test(appName) &&
    appName.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "")
  return ascii || packageName.replace(/^yyc3-/, "") || "app"
})()

/** @type {{rel:string,label:string,before:string,after:string}[]} */
const edits = []
const warnings = []
function collect(rel, label, transform) {
  const full = join(root, rel)
  if (!existsSync(full)) {
    warnings.push(`跳过缺失文件：${rel}`)
    return
  }
  const before = readFileSync(full, "utf8")
  let after
  try {
    after = transform(before)
  } catch (error) {
    warnings.push(`处理失败，已跳过 ${rel}：${error.message}`)
    return
  }
  if (after !== before) edits.push({ rel, label, before, after })
}

const rebrandText = (text) =>
  text.replace(standaloneToken(oldBrand.name), () => appName)

// 1) package.json
collect("package.json", "package.json 更新包名/描述", (text) => {
  const pkg = JSON.parse(text)
  pkg.name = packageName
  if (typeof pkg.description === "string")
    pkg.description = rebrandText(pkg.description)
  return `${JSON.stringify(pkg, null, 2)}\n`
})

// 2) Capacitor 配置
collect(
  "capacitor.config.ts",
  "capacitor.config.ts 更新 appId/appName",
  (text) => rebrandText(text).split(oldBrand.appId).join(appId),
)

// 3) Android 工程
collect(
  "android/app/build.gradle",
  "android/app/build.gradle 更新 namespace/applicationId/APK 产物前缀",
  (text) => {
    let next = text.split(oldBrand.appId).join(appId)
    next = next.replace(
      /^(\s*def artifactSlug = ")[^"]*(")/m,
      (_m, a, b) => `${a}${artifactSlug}${b}`,
    )
    return next
  },
)
collect(
  "android/app/src/main/res/values/strings.xml",
  "strings.xml 更新 app_name/package_name/custom_url_scheme",
  (text) => {
    let next = text.split(oldBrand.appId).join(appId)
    next = next.replace(
      /(<string name="app_name">)[^<]*(<\/string>)/,
      (_m, a, b) => `${a}${appName}${b}`,
    )
    next = next.replace(
      /(<string name="title_activity_main">)[^<]*(<\/string>)/,
      (_m, a, b) => `${a}${appName}${b}`,
    )
    return next
  },
)
collect(
  "android/app/src/main/assets/capacitor.config.json",
  "Android capacitor.config.json 同步 appId/appName",
  (text) => {
    try {
      const cfg = JSON.parse(text)
      cfg.appId = appId
      cfg.appName = appName
      return `${JSON.stringify(cfg, null, 2)}\n`
    } catch {
      return text.split(oldBrand.appId).join(appId)
    }
  },
)

// 3.5) iOS 工程（Capacitor 8 SPM）
collect(
  "ios/App/App.xcodeproj/project.pbxproj",
  "iOS project.pbxproj 更新 PRODUCT_BUNDLE_IDENTIFIER",
  (text) => text.split(oldBrand.appId).join(appId),
)
collect(
  "ios/App/App/Info.plist",
  "iOS Info.plist 更新 CFBundleDisplayName / Bundle ID 引用",
  (text) => {
    let next = text.replace(
      /(<key>CFBundleDisplayName<\/key>\s*<string>)[^<]*(<\/string>)/,
      (_m, a, b) => `${a}${appName}${b}`,
    )
    next = next.split(oldBrand.appId).join(appId)
    return next
  },
)

// 3.6) 桌面端工程（Tauri 2）
const cargoName =
  `${packageName.replace(/^@[^/]+\//, "")}-desktop`
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "") || "app-desktop"
collect(
  "src-tauri/tauri.conf.json",
  "tauri.conf.json 更新 productName / identifier / version / 窗口标题",
  (text) => {
    const cfg = JSON.parse(text)
    cfg.productName = appName
    cfg.identifier = appId
    cfg.version = currentVersion
    if (cfg.app?.windows?.length) {
      cfg.app.windows = cfg.app.windows.map((win) => ({
        ...win,
        title: win.title ? rebrandText(String(win.title)) : appName,
      }))
    }
    if (cfg.bundle) {
      for (const key of ["shortDescription", "longDescription"]) {
        if (typeof cfg.bundle[key] === "string")
          cfg.bundle[key] = rebrandText(cfg.bundle[key])
      }
    }
    return `${JSON.stringify(cfg, null, 2)}\n`
  },
)
collect(
  "src-tauri/Cargo.toml",
  "Cargo.toml 更新桌面 crate 包名/描述",
  (text) => {
    let next = text.replace(/^name = "[^"]*"$/m, `name = "${cargoName}"`)
    next = rebrandText(next).replace(
      /^version = "[^"]*"$/m,
      `version = "${currentVersion}"`,
    )
    return next
  },
)
collect("src-tauri/src/main.rs", "桌面 main.rs 注释同步品牌显示名", (text) =>
  rebrandText(text),
)

// 4) 版本锚点
collect(
  "VERSION_ANCHOR.yaml",
  "VERSION_ANCHOR.yaml 更新 project/日期 / 全端标识",
  (text) => {
    let next = text.replace(
      /^(\s*project:\s*).*$/m,
      (_m, a) => `${a}${packageName}`,
    )
    next = next.replace(/^(\s*updated:\s*).*$/m, (_m, a) => `${a}${today}`)
    next = next.split(oldBrand.appId).join(appId)
    return next
  },
)

// 5) 模板清单
collect(
  "template.manifest.json",
  "template.manifest.json 更新品牌字段",
  (text) => {
    const next = JSON.parse(text)
    next.brand = {
      ...next.brand,
      name: appName,
      packageName,
      appId,
      domain,
      repository: repository || oldBrand.repository,
    }
    if (next.deployment?.web) next.deployment.web.domain = domain
    if (next.targets?.android) {
      next.targets.android.output = `android/app/build/outputs/apk/debug/${artifactSlug}-v${currentVersion}-debug.apk`
    }
    next.initialized = {
      fromTemplate: `${next.templateId ?? "yyc3-multiplatform-production-template"}@${next.templateVersion ?? "1.0.0"}`,
      at: today,
    }
    return `${JSON.stringify(next, null, 2)}\n`
  },
)
collect("templates/culture.json", "culture.json 更新产品品牌/释义", (text) => {
  const next = JSON.parse(text)
  if (next.product) {
    next.product.brand = appName
    if (appName !== oldBrand.name) {
      next.product.brandEtymology = `${appName}：由 YYC³ 多端生产包模板库派生（请替换为新品牌释义）`
    }
  }
  return `${JSON.stringify(next, null, 2)}\n`
})

// 6) 部署域名
collect("public/CNAME", "public/CNAME 更新自定义域名", () => `${domain}\n`)
collect(".github/workflows/ci.yml", "ci.yml 更新 CNAME 校验域名", (text) =>
  text.split(oldDomain).join(domain),
)
collect(
  ".github/workflows/deploy-pages.yml",
  "deploy-pages.yml 更新域名与健康探测地址",
  (text) => text.split(oldDomain).join(domain),
)

// 7) Web 构建与源码品牌
collect(
  "vite.config.ts",
  "vite.config.ts 更新站点标题/描述/manifest 品牌名",
  (text) => rebrandText(text),
)
collect("README.md", "README.md 更新品牌/仓库/域名/appId 引用", (text) => {
  let next = rebrandText(text)
  next = next.split(oldDomain).join(domain)
  next = next.split(oldBrand.appId).join(appId)
  if (repository) next = next.split(oldBrand.repository).join(repository)
  return next
})

// src/**/*.{ts,tsx,css}：仅替换独立 MoYu 字样，保留 useMoYu / MoYuDB 等标识符
const walkSource = (dir) => {
  if (!existsSync(dir)) return []
  const out = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) out.push(...walkSource(full))
    else if (/\.(ts|tsx|css)$/.test(entry)) out.push(full)
  }
  return out
}
for (const full of walkSource(join(root, "src"))) {
  const rel = relative(root, full)
  collect(rel, `${rel} 替换品牌显示名`, (text) => rebrandText(text))
}

// android/config.xml? Capacitor 8 无 config.xml；cap sync 会重新生成 assets 配置，已单列处理

// 8) Android MainActivity 包迁移
let movePlan = null
const javaRoot = join(root, "android/app/src/main/java")
function findMainActivity(dir) {
  if (!existsSync(dir)) return null
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      const found = findMainActivity(full)
      if (found) return found
    } else if (entry === "MainActivity.java") return full
  }
  return null
}
const oldMain = findMainActivity(javaRoot)
if (oldMain) {
  const before = readFileSync(oldMain, "utf8")
  const newContent = before.replace(/^package\s+[\w.]+;/m, `package ${appId};`)
  const newMain = join(javaRoot, ...appId.split("."), "MainActivity.java")
  if (resolve(newMain) !== resolve(oldMain) || newContent !== before) {
    movePlan = { from: oldMain, to: newMain, before, after: newContent }
  }
} else {
  warnings.push("未找到 MainActivity.java，跳过 Android Java 包路径迁移")
}

// ── 输出计划 ─────────────────────────────────────────────────────────────
const dryRun = args.dryRun
console.log(
  `\n[template:init] ${dryRun ? "DRY-RUN 预览（不写入文件）" : "开始初始化"} — root = ${root}`,
)
console.log(`  应用显示名 : ${oldBrand.name} → ${appName}`)
console.log(`  Android ID : ${oldBrand.appId} → ${appId}`)
console.log(`  npm 包名   : ${oldBrand.packageName} → ${packageName}`)
console.log(`  Pages 域名 : ${oldDomain} → ${domain}`)
if (repository)
  console.log(`  仓库名     : ${oldBrand.repository} → ${repository}`)
console.log(
  `  计划改写文件：${edits.length} 个${movePlan ? " + MainActivity 包迁移" : ""}\n`,
)
for (const edit of edits) console.log(`  ~ ${edit.rel}（${edit.label}）`)
if (movePlan) {
  console.log(
    `  → ${relative(root, movePlan.from)} → ${relative(root, movePlan.to)}（package ${appId}）`,
  )
}
for (const warning of warnings) console.log(`  ! ${warning}`)

if (edits.length === 0 && !movePlan) {
  console.log(
    "\n[template:init] 没有需要改写的内容（参数可能与当前值相同）。\n",
  )
  process.exit(0)
}

if (dryRun) {
  console.log(
    `\n[template:init] DRY-RUN 完成：共 ${edits.length} 个文件将被修改${movePlan ? "，1 个 Java 文件迁移" : ""}；未写入任何文件。\n`,
  )
  process.exit(0)
}

for (const edit of edits) {
  writeFileSync(join(root, edit.rel), edit.after, "utf8")
}
if (movePlan) {
  mkdirSync(dirname(movePlan.to), { recursive: true })
  writeFileSync(movePlan.to, movePlan.after, "utf8")
  if (resolve(movePlan.to) !== resolve(movePlan.from)) unlinkSync(movePlan.from)
  // 清理旧包路径遗留空目录（停在 javaRoot 内）
  let dir = dirname(movePlan.from)
  while (
    resolve(dir) !== resolve(javaRoot) &&
    resolve(dir).startsWith(resolve(javaRoot))
  ) {
    if (existsSync(dir) && readdirSync(dir).length === 0) {
      rmdirSync(dir)
      dir = dirname(dir)
    } else break
  }
}

console.log(
  `\n[template:init] 完成：已改写 ${edits.length} 个文件${movePlan ? "，迁移 MainActivity" : ""}。`,
)
console.log(`
下一步：
  1. pnpm install
  2. pnpm run template:verify
  3. pnpm exec tsc --noEmit && pnpm run test:coverage && pnpm run build
  4. 按 docs/YYC3-音乐播放器-模板仓-多端生产包模板使用手册.md 完成文档重命名/远程/Secrets/签名配置
`)
