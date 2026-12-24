#!/usr/bin/env node
/**
 * YYC³ 多端生产包模板库 — 目录与平台矩阵查看
 * 用法：pnpm run template:info [-- --json]
 */
import { existsSync, readFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const asJson = process.argv.includes("--json")
const readJson = (rel) => JSON.parse(readFileSync(join(root, rel), "utf8"))

const libraryPath = "templates/library.json"
if (!existsSync(join(root, libraryPath))) {
  console.error(`[template:info] 缺少模板库目录：${libraryPath}`)
  process.exit(1)
}
const library = readJson(libraryPath)
const manifest = existsSync(join(root, "template.manifest.json"))
  ? readJson("template.manifest.json")
  : null

if (asJson) {
  console.log(
    JSON.stringify(
      {
        libraryId: library.libraryId,
        version: library.version,
        canonicalTemplate: library.canonicalTemplate,
        brand: manifest?.brand ?? null,
        platforms: Object.fromEntries(
          Object.entries(library.platforms).map(([key, p]) => [
            key,
            {
              id: p.id,
              status: p.status,
              framework: p.framework,
              buildCommand: p.buildCommand,
              workflow: p.workflow,
              capabilities: p.capabilities,
            },
          ]),
        ),
        presets: library.presets,
        variables: library.variables,
        culture: {
          kit: library.cultureKit ?? null,
          namingGuide: library.docs?.namingGuide ?? null,
          culturePlan: library.docs?.culturePlan ?? null,
        },
      },
      null,
      2,
    ),
  )
  process.exit(0)
}

console.log(`\n${library.name}（${library.version}）`)
console.log(
  `Template: ${library.canonicalTemplate?.templateId} @ ${library.canonicalTemplate?.manifest}`,
)
if (manifest?.brand) {
  console.log(
    `Brand: ${manifest.brand.name} · ${manifest.brand.packageName} · ${manifest.brand.appId} · ${manifest.brand.domain}`,
  )
}
if (library.cultureKit) {
  console.log(`Culture: ${library.cultureKit}`)
  console.log(
    `Docs: ${library.docs?.namingGuide ?? "—"} · ${library.docs?.culturePlan ?? "—"}`,
  )
}

console.log("\n平台矩阵：")
console.table(
  Object.entries(library.platforms).map(([key, p]) => ({
    平台: key,
    状态: p.status,
    实现: p.framework,
    构建: p.buildCommand ?? "—",
    工作流: p.workflow ?? "—",
    能力数: Array.isArray(p.capabilities) ? p.capabilities.length : 0,
  })),
)

console.log("预设组合：")
console.table(
  Object.entries(library.presets ?? {}).map(([key, p]) => ({
    预设: key,
    标签: p.label,
    平台: p.platforms.join(", "),
    适用: p.when,
  })),
)

console.log("初始化变量：")
console.table(
  (library.variables ?? []).map((v) => ({
    参数: v.cli,
    必填: v.required ? "是" : "否",
    说明: v.description,
  })),
)

console.log("\n下一步：")
console.log(`  初始化新项目：${library.commands?.init}`)
console.log(`  模板库体检  ：${library.commands?.verify}`)
console.log(`  机器可读输出：${library.commands?.info} -- --json\n`)
