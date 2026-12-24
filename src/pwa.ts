/** Install and service-worker update state for the production PWA. */
import { useSyncExternalStore } from "react"
import { registerSW } from "virtual:pwa-register"
import { isEmbeddedShell } from "./native/bridge"

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}
type PwaState = {
  offlineReady: boolean
  updateReady: boolean
  installPrompt?: InstallPromptEvent
  installed: boolean
  error?: string
}
let state: PwaState = {
  offlineReady: false,
  updateReady: false,
  installed:
    typeof window !== "undefined" &&
    window.matchMedia("(display-mode: standalone)").matches,
}
const listeners = new Set<() => void>()
const patch = (next: Partial<PwaState>) => {
  state = { ...state, ...next }
  listeners.forEach((listener) => listener())
}
// YYC³ 安装生产标规 §6.1 R3：安装包/桌面端离线主责为本地静态打包，Service Worker
// 仅作 Web 端资源缓存增强 —— Capacitor（Android/iOS）与 Tauri 桌面壳跳过注册。
const updateSW = isEmbeddedShell()
  ? undefined
  : registerSW({
      immediate: true,
      onOfflineReady: () => patch({ offlineReady: true }),
      onNeedRefresh: () => patch({ updateReady: true }),
      onRegisterError: (error) =>
        patch({
          error: error instanceof Error ? error.message : "无法注册离线支持。",
        }),
    })
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault()
    patch({ installPrompt: event as InstallPromptEvent })
  })
  window.addEventListener("appinstalled", () =>
    patch({ installed: true, installPrompt: undefined }),
  )
}
export function usePwa() {
  const value = useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => state,
    () => state,
  )
  return {
    ...value,
    install: async () => {
      if (!state.installPrompt) return false
      await state.installPrompt.prompt()
      const choice = await state.installPrompt.userChoice
      if (choice.outcome === "accepted")
        patch({ installed: true, installPrompt: undefined })
      return choice.outcome === "accepted"
    },
    applyUpdate: () => updateSW?.(true),
  }
}
