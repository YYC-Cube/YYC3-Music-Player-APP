#!/usr/bin/env node
/**
 * YYC³ MoYu（沫语）— 构建运行期 public 资产过滤
 *
 * 仓库 public/yyc3-icons/ 保留全端品牌图源库（iOS/Android/macOS/Windows/tvOS/watchOS）。
 * 构建前仅将“运行期实际引用的正确 Logo 与站点必需文件”复制到受控目录供 Vite 使用：
 *   - favicon（yyc3-icons/favicon/*）
 *   - apple-touch-icon.png（v2 不透明 180×180）
 *   - pwa-192.png / pwa-512.png / pwa-maskable-512.png（v2 不透明品牌图标）
 *   - CNAME / offline.html / thumbnail.png
 * 其余跨平台源库与 README 展示图不进入 dist / PWA 预缓存 / Android APK / iOS / Desktop 包。
 */
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from "node:fs"
import { join, resolve } from "node:path"
import { pathToFileURL } from "node:url"

export const RUNTIME_PUBLIC_FILES = [
  "CNAME",
  "offline.html",
  "thumbnail.png",
  "apple-touch-icon.png",
  "pwa-192.png",
  "pwa-512.png",
  "pwa-maskable-512.png",
]

export const RUNTIME_ICON_DIRS = ["yyc3-icons/favicon"]

export const FORBIDDEN_BUNDLE_PATHS = [
  "yyc3-dong-music.png",
  "yyc3-family.png",
  "yyc3-icons/android",
  "yyc3-icons/ios",
  "yyc3-icons/macos",
  "yyc3-icons/tvos",
  "yyc3-icons/watchos",
  "yyc3-icons/windows",
]

export const REQUIRED_BUNDLE_FILES = [
  ...RUNTIME_PUBLIC_FILES,
  "yyc3-icons/favicon/favicon.ico",
  "yyc3-icons/favicon/favicon-16x16.png",
  "yyc3-icons/favicon/favicon-32x32.png",
  "yyc3-icons/favicon/favicon-48x48.png",
  "yyc3-icons/favicon/favicon-96x96.png",
]

const isPng = (file) => {
  const buf = readFileSync(file)
  return (
    buf.length >= 4 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  )
}

/**
 * 生成运行期 public 目录并返回其绝对路径。
 * 目录位于 node_modules/.cache 下，每次清空重建，避免陈旧文件进入构建/预缓存。
 */
export function prepareRuntimePublic(rootDir = process.cwd()) {
  const root = resolve(rootDir)
  const source = join(root, "public")
  const target = join(root, "node_modules/.cache/yyc3-runtime-public")
  if (!existsSync(source)) throw new Error(`public 目录不存在：${source}`)
  rmSync(target, { recursive: true, force: true })
  mkdirSync(target, { recursive: true })
  let files = 0
  for (const rel of RUNTIME_PUBLIC_FILES) {
    const from = join(source, rel)
    if (!existsSync(from)) throw new Error(`缺少运行期 public 资产：${rel}`)
    copyFileSync(from, join(target, rel))
    files += 1
  }
  for (const rel of RUNTIME_ICON_DIRS) {
    const from = join(source, rel)
    if (!existsSync(from)) throw new Error(`缺少运行期图标目录：${rel}`)
    cpSync(from, join(target, rel), { recursive: true })
    const count = (dir) =>
      readdirSync(dir, { withFileTypes: true }).reduce(
        (sum, entry) =>
          sum + (entry.isDirectory() ? count(join(dir, entry.name)) : 1),
        0,
      )
    files += count(from)
  }
  console.log(
    `[runtime-public] 运行期 public 资产 ${files} 个（仅保留正确运行期 Logo；全端品牌源库仍保留于 public/yyc3-icons/）`,
  )
  return target
}

/**
 * 构建后校验 dist：必需运行期资产存在、PNG 有效，且不含跨平台源库/展示图。
 */
export function assertRuntimeDist(distDir = "dist") {
  const dist = resolve(distDir)
  const problems = []
  for (const rel of REQUIRED_BUNDLE_FILES) {
    const full = join(dist, rel)
    if (!existsSync(full) || statSync(full).size === 0) {
      problems.push(`缺少 ${rel}`)
      continue
    }
    if (rel.endsWith(".png") && !isPng(full)) problems.push(`${rel} 非有效 PNG`)
  }
  for (const rel of FORBIDDEN_BUNDLE_PATHS) {
    if (existsSync(join(dist, rel))) problems.push(`不应打包 ${rel}`)
  }
  if (problems.length > 0) {
    throw new Error(`运行期资产校验失败：${problems.join("；")}`)
  }
  console.log(
    "[runtime-public] dist 运行期资产校验通过：仅含正确端侧 Logo 与站点必需文件",
  )
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const command = process.argv[2] ?? "prepare"
  const target = process.argv[3] ?? "dist"
  if (command === "check") assertRuntimeDist(target)
  else prepareRuntimePublic(process.cwd())
}
