#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

//! MoYu 桌面壳（Tauri 2 · 本地静态包 · 无网络能力插件）。
//! 业务能力全部由同一份 React + Vite dist 提供；本地数据保存在 WebView IndexedDB。
fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running MoYu desktop shell");
}
