/** Application entry point: mounts the React tree into #root. Copyright (c) 2026 Develofer2. MIT License. */
import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"
import { i18n, normalizeLocale } from "@yyc3/i18n-core/browser"
import "./index.css"
import "@fontsource-variable/manrope"
import "@fontsource-variable/space-grotesk"

// YYC³ i18n：默认简体中文。引擎启动时已从 localStorage（yyc3.i18n.locale）
// 恢复用户选择；仅在存在持久化选择时应用，否则保持 zh-CN 默认。
const storedLocale = (() => {
  try {
    return localStorage.getItem("yyc3.i18n.locale")
  } catch {
    return null
  }
})()
const locale = storedLocale ? normalizeLocale(storedLocale) : null
if (locale && locale !== "zh-CN") {
  void i18n.setLocale(locale).then(() => {
    document.documentElement.lang = locale
  })
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
