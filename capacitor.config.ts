import type { CapacitorConfig } from "@capacitor/cli"

// MoYu installer shell. Copyright (c) 2026 YYC³ Team. MIT License.
// YYC³ 安装生产标规 §5.3–5.4：加载模式 B（本地静态打包），上架版本禁止切换为远程 URL 加载。
const config: CapacitorConfig = {
  appId: "com.yyc3.music",
  appName: "MoYu",
  webDir: "dist",
  android: {
    webContentsDebuggingEnabled: false,
  },
  ios: {
    scheme: "App",
    backgroundColor: "#0c1017",
    contentInset: "never",
    zoomEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1000,
      backgroundColor: "#0c1017ff",
      showSpinner: false,
    },
  },
}

export default config
