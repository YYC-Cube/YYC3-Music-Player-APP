/** 模板库与 iOS/桌面端契约测试 — 配置、版本锚点、品牌资产、权限与工作流门禁。 */
import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

const root = process.cwd()
const read = (rel: string) =>
  readFileSync(resolve(root, rel), "utf8").replace(/\r\n/g, "\n")
const readJson = <T = unknown>(rel: string): T => JSON.parse(read(rel)) as T
const pngInfo = (rel: string) => {
  const buf = readFileSync(resolve(root, rel))
  const signature = buf.subarray(0, 8).toString("hex")
  return {
    signature,
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    colorType: buf[25],
  }
}

type Manifest = {
  brand: { name: string; packageName: string; appId: string; domain: string }
  templateLibrary: string
  cultureKit: string
  targets: Record<
    string,
    { status: string; workflow?: string; output?: string }
  >
  docs: Record<string, string>
  scripts: Record<string, unknown>
}
type Library = {
  schemaVersion: number
  platforms: Record<
    string,
    {
      status: string
      buildCommand?: string
      workflow?: string
      capabilities: string[]
    }
  >
  presets: Record<string, { platforms: string[] }>
  docs: Record<string, string>
  commands: Record<string, string>
  variables: Array<{ cli: string; required: boolean }>
}

const manifest = readJson<Manifest>("template.manifest.json")
const library = readJson<Library>("templates/library.json")
const pkg = readJson<{
  version: string
  scripts: Record<string, string>
  devDependencies: Record<string, string>
}>("package.json")

describe("模板库目录（templates/library.json）", () => {
  it("声明五端 ready 且与 template.manifest.json 一致", () => {
    expect(library.schemaVersion).toBe(1)
    expect(manifest.templateLibrary).toBe("templates/library.json")
    expect(manifest.cultureKit).toBe("templates/culture.json")
    const platforms = Object.keys(library.platforms).sort()
    expect(platforms).toEqual(["android", "desktop", "ios", "pwa", "web"])
    for (const key of platforms) {
      const platform = library.platforms[key]
      expect(platform.status).toBe("ready")
      expect(manifest.targets[key]?.status).toBe("ready")
      expect(platform.capabilities.length).toBeGreaterThan(0)
      expect(platform.workflow).toBe(manifest.targets[key]?.workflow)
      expect(existsSync(resolve(root, platform.workflow!))).toBe(true)
    }
  })

  it("预设、变量、命令与文档索引完整可解析", () => {
    expect(Object.keys(library.presets)).toContain("full-multiplatform")
    expect(library.presets["full-multiplatform"].platforms).toEqual([
      "web",
      "pwa",
      "android",
      "ios",
      "desktop",
    ])
    expect(pkg.scripts["template:info"]).toBe("node scripts/template-info.mjs")
    expect(pkg.scripts["template:init"]).toBe("node scripts/init-template.mjs")
    expect(pkg.scripts["template:verify"]).toBe(
      "node scripts/verify-template.mjs",
    )
    const libraryDocPaths = Object.values(library.docs)
    for (const rel of libraryDocPaths) {
      expect(existsSync(resolve(root, rel)), rel).toBe(true)
    }
    for (const key of [
      "templateLibrary",
      "templateManual",
      "platformDesign",
      "namingGuide",
      "culturePlan",
      "promptSystem",
      "logoSpec",
      "opsManual",
      "installerManual",
    ]) {
      expect(libraryDocPaths).toContain(manifest.docs[key])
    }
  })
})

describe("命名规范与文化包", () => {
  const culture = readJson<{
    brand: {
      main: string
      ascii: string
      legal: string
      team: string
      email: string
    }
    slogans: { zh1: string; en1: string; zh2: string; en2: string }
    coreMechanisms: Record<string, string[]>
    product: {
      brand: string
      brandEtymology: string
      tagline: string
      engineeringNamespace: string
    }
    docs: { namingGuide: string; culturePlan: string }
  }>("templates/culture.json")

  it("文化包品牌/标语/机制与团队标规一致", () => {
    expect(culture.brand.main).toBe("YYC³")
    expect(culture.brand.ascii).toBe("YYC3")
    expect(culture.brand.legal).toContain("YanYuCloudCube™")
    expect(culture.brand.team).toBe("YYC³ Team")
    expect(culture.brand.email).toBe("admin@0379.email")
    expect(culture.slogans).toEqual({
      zh1: "言启象限 | 语枢未来",
      en1: "Words Initiate Quadrants, Language Serves as Core for Future",
      zh2: "万象归元于云枢 | 深栈智启新纪元",
      en2: "All things converge in cloud pivot; Deep stacks ignite a new era of intelligence",
    })
    for (const key of [
      "fiveHigh",
      "fiveStandard",
      "fiveTransformation",
      "fiveDimension",
    ]) {
      expect(culture.coreMechanisms[key]).toHaveLength(5)
    }
    expect(culture.product.brand).toBe(manifest.brand.name)
    expect(culture.product.brandEtymology).toContain("沫语")
    expect(culture.product.brandEtymology).not.toContain("墨语")
    expect(culture.product.engineeringNamespace).toBe("yyc3")
    expect(culture.product.tagline).toBeTruthy()
    for (const rel of Object.values(culture.docs)) {
      expect(existsSync(resolve(root, rel)), rel).toBe(true)
      expect(read(rel)).not.toContain("墨语")
    }
  })

  it("命名规范文档与豁免标识保持一致", () => {
    const namingDoc = read(culture.docs.namingGuide)
    expect(namingDoc).toContain("YYC³")
    expect(namingDoc).toContain("YYC3")
    expect(namingDoc).toContain("aura")
    expect(namingDoc).toContain("useMoYu")
    expect(namingDoc).toContain(manifest.brand.appId)
    expect(manifest.brand.packageName).toMatch(/^yyc3-[a-z0-9-]+$/)
    expect(manifest.brand.appId).toMatch(
      /^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)+$/,
    )
  })
})

describe("iOS 原生工程（Capacitor 8 · SPM）", () => {
  const anchor = read("VERSION_ANCHOR.yaml")
  const iosBlock = anchor.match(/ios:\s*([\s\S]*?)(?:\ndesktop:|$)/)?.[1] ?? ""
  const build = Number(iosBlock.match(/build:\s*(\d+)/)?.[1] ?? 0)
  const pbx = read("ios/App/App.xcodeproj/project.pbxproj")
  const plist = read("ios/App/App/Info.plist")
  const config = read("capacitor.config.ts")

  it("版本锚点、Bundle ID、显示名与工程配置一致", () => {
    expect(iosBlock).toContain(`bundleId: ${manifest.brand.appId}`)
    expect(iosBlock).toContain(`versionName: ${pkg.version}`)
    expect(build).toBeGreaterThan(0)
    expect(pbx).toContain(
      `PRODUCT_BUNDLE_IDENTIFIER = ${manifest.brand.appId};`,
    )
    expect(pbx).toContain(`MARKETING_VERSION = ${pkg.version};`)
    expect(pbx).toContain(`CURRENT_PROJECT_VERSION = ${build};`)
    expect(pbx).toContain("IPHONEOS_DEPLOYMENT_TARGET = 15.0;")
    expect(plist).toContain("<key>CFBundleDisplayName</key>")
    expect(plist).toContain(`<string>${manifest.brand.name}</string>`)
    expect(plist).toContain("<key>ITSAppUsesNonExemptEncryption</key>")
    expect(config).toContain(`appId: "${manifest.brand.appId}"`)
    expect(config).toContain(`appName: "${manifest.brand.name}"`)
    expect(config).toMatch(/ios:\s*\{/)
    expect(config).not.toMatch(/server\s*:\s*\{[^}]*url\s*:/)
  })

  it("SPM 包声明与 Capacitor 插件依赖完整（不依赖 CocoaPods）", () => {
    const packageSwift = read("ios/App/CapApp-SPM/Package.swift")
    expect(packageSwift).toContain("capacitor-swift-pm.git")
    for (const plugin of [
      "@capacitor/app",
      "@capacitor/splash-screen",
      "@capacitor/status-bar",
    ]) {
      expect(packageSwift).toContain(plugin)
    }
    expect(existsSync(resolve(root, "ios/App/App/AppDelegate.swift"))).toBe(
      true,
    )
    expect(existsSync(resolve(root, "ios/App/App/SceneDelegate.swift"))).toBe(
      true,
    )
  })

  it("图标不透明 1024、启动图 2732、LaunchScreen 深色首帧均为真实资产", () => {
    const icon = pngInfo(
      "ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png",
    )
    expect(icon.signature).toBe("89504e470d0a1a0a")
    expect(icon.width).toBe(1024)
    expect(icon.height).toBe(1024)
    expect(icon.colorType).toBe(2) // RGB 无 alpha（App Store 要求）
    for (const name of [
      "splash-2732x2732.png",
      "splash-2732x2732-1.png",
      "splash-2732x2732-2.png",
    ]) {
      const splash = pngInfo(
        `ios/App/App/Assets.xcassets/Splash.imageset/${name}`,
      )
      expect(splash.signature).toBe("89504e470d0a1a0a")
      expect(splash.width).toBe(2732)
      expect(splash.height).toBe(2732)
      expect(splash.colorType).toBe(2)
    }
    const storyboard = read("ios/App/App/Base.lproj/LaunchScreen.storyboard")
    expect(storyboard).toContain('image="Splash"')
    expect(storyboard).toContain('red="0.047" green="0.063" blue="0.090"')
  })
})

describe("桌面端（Tauri 2）", () => {
  const anchor = read("VERSION_ANCHOR.yaml")
  const desktopBlock = anchor.match(/desktop:\s*([\s\S]*?)$/)?.[1] ?? ""
  const tauri = readJson<{
    productName: string
    version: string
    identifier: string
    build: {
      frontendDist: string
      beforeBuildCommand: string
      devUrl: string
    }
    app: {
      windows: Array<{
        label: string
        title: string
        minWidth: number
        minHeight: number
      }>
      security: { csp: string }
    }
    bundle: { active: boolean; icon: string[]; targets: string }
  }>("src-tauri/tauri.conf.json")
  const cargo = read("src-tauri/Cargo.toml")
  const capability = readJson<{
    windows: string[]
    permissions: string[]
  }>("src-tauri/capabilities/default.json")

  it("产品名、版本、标识、窗口与版本锚点一致", () => {
    expect(desktopBlock).toContain(`identifier: ${manifest.brand.appId}`)
    expect(desktopBlock).toContain(`versionName: ${pkg.version}`)
    expect(tauri.productName).toBe(manifest.brand.name)
    expect(tauri.version).toBe(pkg.version)
    expect(tauri.identifier).toBe(manifest.brand.appId)
    expect(tauri.build.frontendDist).toBe("../dist")
    expect(tauri.build.beforeBuildCommand).toContain("pnpm build")
    const window = tauri.app.windows.find((w) => w.label === "main")
    expect(window).toBeTruthy()
    expect(window!.title).toContain(manifest.brand.name)
    expect(window!.minWidth).toBeGreaterThanOrEqual(960)
    expect(window!.minHeight).toBeGreaterThanOrEqual(640)
    expect(cargo).toMatch(/^version = "1\.0\.0"$/m)
    expect(cargo).toContain("tauri-build")
    expect(cargo).toContain("tauri =")
    expect(cargo).not.toMatch(/tauri-plugin-(?:http|fs|shell|process)/)
  })

  it("CSP 严格同源 + 最小 IPC，capabilities 仅 core:default", () => {
    const csp = tauri.app.security.csp
    expect(csp).toContain("default-src 'self'")
    expect(csp).toContain("script-src 'self'")
    expect(csp).toContain("connect-src 'self' ipc: http://ipc.localhost")
    expect(csp).not.toContain("connect-src *")
    expect(capability.windows).toEqual(["main"])
    expect(capability.permissions).toEqual(["core:default"])
    expect(capability.permissions.every((p) => p.startsWith("core:"))).toBe(
      true,
    )
    expect(read("src/native/bridge.ts")).toContain("__TAURI_INTERNALS__")
    expect(read("src/native/bridge.ts")).toContain("isDesktopApp")
    expect(read("src/pwa.ts")).toContain("isEmbeddedShell")
  })

  it("应用显示名在五端配置中一致", () => {
    expect(read("capacitor.config.ts")).toContain(
      `appName: "${manifest.brand.name}"`,
    )
    expect(read("android/app/src/main/res/values/strings.xml")).toContain(
      `<string name="app_name">${manifest.brand.name}</string>`,
    )
    expect(read("ios/App/App/Info.plist")).toContain(
      `<string>${manifest.brand.name}</string>`,
    )
    expect(tauri.productName).toBe(manifest.brand.name)
  })

  it("桌面图标集为真实 PNG / ICNS / ICO 资产", () => {
    for (const rel of ["32x32.png", "128x128.png", "128x128@2x.png"]) {
      const png = pngInfo(`src-tauri/icons/${rel}`)
      expect(png.signature).toBe("89504e470d0a1a0a")
    }
    expect(
      readFileSync(resolve(root, "src-tauri/icons/icon.icns"))
        .subarray(0, 4)
        .toString("ascii"),
    ).toBe("icns")
    expect(
      readFileSync(resolve(root, "src-tauri/icons/icon.ico"))
        .subarray(0, 4)
        .toString("hex"),
    ).toBe("00000100")
    for (const icon of tauri.bundle.icon) {
      expect(existsSync(resolve(root, "src-tauri", icon))).toBe(true)
    }
    expect(tauri.bundle.active).toBe(true)
  })
})

describe("iOS / Desktop 工作流与模板门禁", () => {
  const workflows = [
    ".github/workflows/ios-build.yml",
    ".github/workflows/desktop-build.yml",
  ]

  it("工作流启用 LFS、最小权限、超时与标签触发", () => {
    for (const rel of workflows) {
      const content = read(rel)
      expect(content).toContain("actions/checkout@v4")
      expect(content).toContain("lfs: true")
      expect(content).toContain("permissions:")
      expect(content).toContain("contents: read")
      expect(content).toContain("timeout-minutes:")
      expect(content).toContain('tags: ["v*"]')
      expect(content).toContain("workflow_dispatch:")
      expect(content).not.toMatch(/^\s*if:.*secrets\./m)
    }
    const ios = read(workflows[0])
    expect(ios).toContain("pnpm run ios:debug")
    expect(ios).toContain("pnpm run ios:release")
    const desktop = read(workflows[1])
    expect(desktop).toContain("pnpm run desktop:build")
    expect(desktop).toContain("macos-latest")
    expect(desktop).toContain("ubuntu-22.04")
    expect(desktop).toContain("windows-latest")
  })
})

describe("Android APK 命名与图标设计升级", () => {
  const gradle = read("android/app/build.gradle")
  const slug = gradle.match(/def artifactSlug = "([^"]+)"/)?.[1] ?? ""

  it("APK 产物按 {artifactSlug}-v{version}-{buildType}[-unsigned].apk 命名", () => {
    expect(slug).toMatch(/^[A-Za-z0-9._-]+$/)
    expect(gradle).toContain("applicationVariants.all")
    expect(gradle).toContain(
      "${artifactSlug}-v${variant.versionName}-${variant.buildType.name}${unsignedSuffix}.apk",
    )
    expect(gradle).toContain("-unsigned")
    expect(manifest.targets.android?.output).toBe(
      `android/app/build/outputs/apk/debug/${slug}-v${pkg.version}-debug.apk`,
    )
    const workflow = read(".github/workflows/android-apk.yml")
    expect(workflow).toContain("MoYu-debug-apk")
    expect(workflow).toContain("MoYu-release-apk")
    // APK 优化演进：Release 启用 R8 + 资源裁剪，并在 Vite 构建期裁剪非运行期 Logo 资产
    expect(gradle).toContain("minifyEnabled true")
    expect(gradle).toContain("shrinkResources true")
    expect(gradle).toContain("proguard-android-optimize.txt")
    expect(read("android/app/proguard-rules.pro")).toContain(
      "extends com.getcapacitor.Plugin",
    )
    expect(read("vite.config.ts")).toContain("prepareRuntimePublic")
    const runtimePublic = read("scripts/runtime-public.mjs")
    expect(runtimePublic).toContain("apple-touch-icon.png")
    expect(runtimePublic).toContain("pwa-maskable-512.png")
    expect(runtimePublic).toContain("yyc3-icons/favicon")
  })

  it("Android 四层图标（legacy / round / adaptive foreground / monochrome）规格正确", () => {
    const legacy: Record<string, number> = {
      mdpi: 48,
      hdpi: 72,
      xhdpi: 96,
      xxhdpi: 144,
      xxxhdpi: 192,
    }
    const adaptive: Record<string, number> = {
      mdpi: 108,
      hdpi: 162,
      xhdpi: 216,
      xxhdpi: 324,
      xxxhdpi: 432,
    }
    for (const density of Object.keys(legacy)) {
      const base = `android/app/src/main/res/mipmap-${density}`
      const icon = pngInfo(`${base}/ic_launcher.png`)
      expect(icon.width, `${density} legacy`).toBe(legacy[density])
      expect(icon.colorType).toBe(2)
      const round = pngInfo(`${base}/ic_launcher_round.png`)
      expect(round.width).toBe(legacy[density])
      expect(round.colorType).toBe(6)
      const foreground = pngInfo(`${base}/ic_launcher_foreground.png`)
      expect(foreground.width).toBe(adaptive[density])
      expect(foreground.height).toBe(adaptive[density])
      expect(foreground.colorType).toBe(6)
      const mono = pngInfo(`${base}/ic_launcher_monochrome.png`)
      expect(mono.width).toBe(adaptive[density])
      expect(mono.colorType).toBe(6)
    }
    expect(
      read("android/app/src/main/res/mipmap-anydpi-v33/ic_launcher.xml"),
    ).toContain(
      '<monochrome android:drawable="@mipmap/ic_launcher_monochrome"/>',
    )
    expect(
      read("android/app/src/main/res/mipmap-anydpi-v33/ic_launcher_round.xml"),
    ).toContain("ic_launcher_monochrome")
    expect(
      existsSync(
        resolve(
          root,
          "android/app/src/main/res/drawable-port-xxhdpi/splash.png",
        ),
      ),
    ).toBe(true)
    const styles = read("android/app/src/main/res/values/styles.xml")
    expect(styles).toContain("windowSplashScreenBackground")
    expect(styles).toContain("@color/ic_launcher_background")
    expect(styles).toContain("postSplashScreenTheme")
    expect(styles).toContain("@drawable/splash")
    // 运行期 Web/PWA Logo 使用 v2 不透明品牌图标（深色画布 + 光环，避免透明白标不可见）
    for (const [rel, size] of [
      ["public/pwa-192.png", 192],
      ["public/pwa-512.png", 512],
      ["public/pwa-maskable-512.png", 512],
      ["public/apple-touch-icon.png", 180],
    ] as const) {
      const icon = pngInfo(rel)
      expect(icon.width, rel).toBe(size)
      expect(icon.height, rel).toBe(size)
      expect(icon.colorType, rel).toBe(2)
    }
  })
})
