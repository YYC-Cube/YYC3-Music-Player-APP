/** Native bridge unit tests — YYC³ 安装生产标规 §5.5 桥接层行为契约。 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const handlers = vi.hoisted(() => ({
  backButton: [] as Array<(opts?: { canGoBack: boolean }) => void>,
  removeListener: vi.fn(),
}))

vi.mock("@capacitor/app", () => ({
  App: {
    addListener: vi.fn(async (_event: string, cb: () => void) => {
      handlers.backButton.push(cb)
      return { remove: handlers.removeListener }
    }),
    exitApp: vi.fn(async () => {}),
  },
}))

vi.mock("@capacitor/splash-screen", () => ({
  SplashScreen: { hide: vi.fn(async () => {}) },
}))

vi.mock("@capacitor/status-bar", () => ({
  Style: { Dark: "DARK", Light: "LIGHT" },
  StatusBar: { setStyle: vi.fn(async () => {}) },
}))

import {
  getNativePlatform,
  initNativeShell,
  isDesktopApp,
  isEmbeddedShell,
  isNativeApp,
  syncNativeChrome,
} from "../src/native/bridge"
import { App } from "@capacitor/app"
import { SplashScreen } from "@capacitor/splash-screen"
import { StatusBar } from "@capacitor/status-bar"

type CapacitorStub = {
  isNativePlatform?: () => boolean
  getPlatform?: () => string
}

function injectCapacitor(platform: string) {
  ;(globalThis as { Capacitor?: CapacitorStub }).Capacitor = {
    isNativePlatform: () => true,
    getPlatform: () => platform,
  }
}

beforeEach(() => {
  vi.clearAllMocks()
  handlers.backButton = []
  // Node 测试环境没有 history 全局，用桩替换桥接层用到的 surface
  ;(globalThis as { history?: unknown }).history = { back: vi.fn() }
})

afterEach(() => {
  delete (globalThis as { Capacitor?: CapacitorStub }).Capacitor
  delete (globalThis as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__
  delete (globalThis as { __TAURI__?: unknown }).__TAURI__
  delete (globalThis as { history?: unknown }).history
})

function injectTauri() {
  ;(globalThis as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__ = {}
}

describe("platform detection (§6.1 R1 特性探测，禁 UA)", () => {
  it("returns web without the injected runtime", () => {
    expect(getNativePlatform()).toBe("web")
    expect(isNativeApp()).toBe(false)
    expect(isDesktopApp()).toBe(false)
    expect(isEmbeddedShell()).toBe(false)
  })

  it("returns android / ios from the injected runtime", () => {
    injectCapacitor("android")
    expect(getNativePlatform()).toBe("android")
    expect(isNativeApp()).toBe(true)
    expect(isEmbeddedShell()).toBe(true)
    injectCapacitor("ios")
    expect(getNativePlatform()).toBe("ios")
    expect(isNativeApp()).toBe(true)
  })

  it("returns desktop when the Tauri runtime is injected", () => {
    injectTauri()
    expect(getNativePlatform()).toBe("desktop")
    expect(isDesktopApp()).toBe(true)
    expect(isEmbeddedShell()).toBe(true)
    expect(isNativeApp()).toBe(false)
  })

  it("falls back to web for unknown platform values", () => {
    injectCapacitor("electrons")
    expect(getNativePlatform()).toBe("web")
  })
})

describe("initNativeShell (§5.5 R2 Web no-op / R4 兜底)", () => {
  it("is a no-op on web builds", () => {
    const dispose = initNativeShell({ canGoBack: () => true })
    expect(() => dispose()).not.toThrow()
    expect(App.addListener).not.toHaveBeenCalled()
  })

  it("is a no-op on Tauri desktop shell", () => {
    injectTauri()
    const dispose = initNativeShell({ canGoBack: () => true })
    expect(() => dispose()).not.toThrow()
    expect(App.addListener).not.toHaveBeenCalled()
  })

  it("wires back button to route history and hides the splash", async () => {
    injectCapacitor("android")
    const historyStub = (
      globalThis as { history: { back: ReturnType<typeof vi.fn> } }
    ).history
    const dispose = initNativeShell({ canGoBack: () => true })
    await vi.waitFor(() => expect(handlers.backButton.length).toBe(1))
    await vi.waitFor(() => expect(SplashScreen.hide).toHaveBeenCalled())
    handlers.backButton[0]()
    expect(historyStub.back).toHaveBeenCalled()
    expect(App.exitApp).not.toHaveBeenCalled()
    dispose()
    expect(handlers.removeListener).toHaveBeenCalled()
  })

  it("exits the app when the route stack is at its root", async () => {
    injectCapacitor("android")
    initNativeShell({ canGoBack: () => false })
    await vi.waitFor(() => expect(handlers.backButton.length).toBe(1))
    handlers.backButton[0]()
    expect(App.exitApp).toHaveBeenCalled()
  })
})

describe("syncNativeChrome (§5.7 状态栏随主题)", () => {
  it("is a no-op on web builds", () => {
    syncNativeChrome({ bg: "#f3ede3", accent: "#8c412a" })
    expect(StatusBar.setStyle).not.toHaveBeenCalled()
  })

  it("is a no-op on Tauri desktop shell", () => {
    injectTauri()
    syncNativeChrome({ bg: "#f3ede3", accent: "#8c412a" })
    expect(StatusBar.setStyle).not.toHaveBeenCalled()
  })

  it("requests dark icons for light themes", async () => {
    injectCapacitor("android")
    syncNativeChrome({ bg: "#f3ede3", accent: "#8c412a" })
    await vi.waitFor(() => expect(StatusBar.setStyle).toHaveBeenCalled())
    expect(StatusBar.setStyle).toHaveBeenCalledWith({ style: "LIGHT" })
  })

  it("keeps light icons for dark themes", async () => {
    injectCapacitor("android")
    syncNativeChrome({ bg: "#0c1017", accent: "#78e3ff" })
    await vi.waitFor(() => expect(StatusBar.setStyle).toHaveBeenCalled())
    expect(StatusBar.setStyle).toHaveBeenCalledWith({ style: "DARK" })
  })
})
