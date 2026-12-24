/** Native shell bridge — the single access point to native capabilities. Copyright (c) 2026 YYC³ Team. MIT License. */
/** YYC³ 安装生产标规 §5.5：业务层仅经此模块访问原生能力（R1），Web/PWA/桌面端自动降级 no-op（R2），调用带超时与异常兜底（R4）。 */
import { accessibleAccent } from "../themes"

export type NativePlatform = "android" | "ios" | "desktop" | "web"

interface CapacitorGlobal {
  isNativePlatform?: () => boolean
  getPlatform?: () => string
}

interface TauriRuntimeGlobal {
  __TAURI_INTERNALS__?: unknown
  __TAURI__?: unknown
}

interface BackButtonOptions {
  /** True when in-app history can step back one route. */
  canGoBack: () => boolean
}

/** Tauri 2 桌面壳通过注入特征探测（不使用 UA）。 */
function hasTauriRuntime(): boolean {
  const runtime = globalThis as TauriRuntimeGlobal
  return Boolean(runtime.__TAURI_INTERNALS__ || runtime.__TAURI__)
}

/** Detect the injected Capacitor / Tauri runtime by feature probe, never by UA string (§6.1 R1). */
export function getNativePlatform(): NativePlatform {
  const capacitor = (globalThis as { Capacitor?: CapacitorGlobal }).Capacitor
  if (capacitor?.isNativePlatform?.()) {
    const platform = capacitor.getPlatform?.()
    if (platform === "android" || platform === "ios") return platform
  }
  if (hasTauriRuntime()) return "desktop"
  return "web"
}

/** Capacitor 原生安装包（Android/iOS）判定：桌面壳不参与 Capacitor 插件调用。 */
export const isNativeApp = () => {
  const platform = getNativePlatform()
  return platform === "android" || platform === "ios"
}

/** Tauri 桌面壳判定（macOS/Windows/Linux 共用）。 */
export const isDesktopApp = () => getNativePlatform() === "desktop"

/** 嵌入式壳（Capacitor 原生 + Tauri 桌面）：跳过 Web Service Worker 注册，离线由本地静态包兜底。 */
export const isEmbeddedShell = () => getNativePlatform() !== "web"

/** Race a bridge call against a timeout so a stuck native side can never freeze the UI (§5.5 R4). */
async function guarded<T>(
  run: () => Promise<T>,
  ms = 4000,
): Promise<T | undefined> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<undefined>((resolve) => {
    timer = setTimeout(() => resolve(undefined), ms)
  })
  try {
    return await Promise.race([run(), timeout])
  } catch {
    return undefined
  } finally {
    clearTimeout(timer)
  }
}

let backButtonDispose: (() => void) | undefined

/**
 * Wire the app shell into the native container: the Android hardware back
 * button maps to route history (多端适配 §5.7) and the splash screen hides
 * once the bridge is live. No-op on web/PWA builds.
 */
export function initNativeShell(options: BackButtonOptions): () => void {
  if (!isNativeApp()) return () => {}
  let disposed = false
  void (async () => {
    const [{ App }, { SplashScreen }] = await Promise.all([
      import("@capacitor/app"),
      import("@capacitor/splash-screen"),
    ])
    if (disposed) return
    const listener = await App.addListener("backButton", () => {
      if (options.canGoBack()) history.back()
      else void App.exitApp()
    })
    await guarded(() => SplashScreen.hide())
    backButtonDispose = () => void listener.remove()
  })()
  return () => {
    disposed = true
    backButtonDispose?.()
    backButtonDispose = undefined
  }
}

/** Keep the status bar legible across theme switches: light themes get dark icons (§5.7). */
export function syncNativeChrome(theme: { bg: string; accent: string }): void {
  if (!isNativeApp()) return
  const lightBackground = accessibleAccent(theme.bg) === "#101719"
  void (async () => {
    const { Style, StatusBar } = await import("@capacitor/status-bar")
    await guarded(() =>
      StatusBar.setStyle({ style: lightBackground ? Style.Light : Style.Dark }),
    )
  })()
}
