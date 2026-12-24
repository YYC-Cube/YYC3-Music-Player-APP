import { test, expect } from "@playwright/test"
import { chooseCanvasMode, chooseOption } from "./helpers"
function wav(seconds = 8) {
  const rate = 8000,
    count = rate * seconds,
    b = Buffer.alloc(44 + count * 2)
  b.write("RIFF")
  b.writeUInt32LE(b.length - 8, 4)
  b.write("WAVE", 8)
  b.write("fmt ", 12)
  b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20)
  b.writeUInt16LE(1, 22)
  b.writeUInt32LE(rate, 24)
  b.writeUInt32LE(rate * 2, 28)
  b.writeUInt16LE(2, 32)
  b.writeUInt16LE(16, 34)
  b.write("data", 36)
  b.writeUInt32LE(count * 2, 40)
  for (let i = 0; i < count; i++)
    b.writeInt16LE(
      Math.round(Math.sin((i / rate) * Math.PI * 2 * 220) * 4000),
      44 + i * 2,
    )
  return b
}
test("real WAV persists, plays, qualifies once and resumes paused", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  await page.goto("/")
  await expect(
    page.getByRole("heading", { name: "你的聆听空间" }),
  ).toBeVisible()
  await page.getByRole("button", { name: "导入你的音乐", exact: true }).click()
  await page
    .locator("#audio-import")
    .setInputFiles({ name: "Signal.wav", mimeType: "audio/wav", buffer: wav() })
  await expect(page.getByText("已保存 1 首。", { exact: false })).toBeVisible()
  await page.getByRole("button", { name: "关闭对话框" }).click()
  await page
    .locator(".main-nav")
    .getByRole("button", { name: "你的媒体库" })
    .click()
  await page.getByRole("button", { name: "收藏 Signal", exact: true }).click()
  await page.getByRole("button", { name: "播放 Signal", exact: true }).click()
  await expect(
    page
      .locator(".mini-controls")
      .getByRole("button", { name: "暂停", exact: true }),
  ).toBeVisible()
  await expect
    .poll(async () =>
      page.locator(".mini-controls input[type=range]").inputValue(),
    )
    .not.toBe("0")
  await page
    .locator(".main-nav")
    .getByRole("button", { name: "首页", exact: true })
    .click()
  await page.waitForTimeout(4800)
  await page
    .locator(".mini-controls")
    .getByRole("button", { name: "暂停", exact: true })
    .click()
  await page.reload()
  await expect(page.locator(".mini-track strong")).toHaveText("Signal")
  await expect(
    page
      .locator(".mini-controls")
      .getByRole("button", { name: "播放", exact: true }),
  ).toBeVisible()
  await page
    .locator(".main-nav")
    .getByRole("button", { name: "你的媒体库" })
    .click()
  await expect(
    page.getByRole("button", { name: "收藏 Signal", exact: true }),
  ).toHaveClass(/active/)
  await page.getByRole("button", { name: "Signal 的更多操作" }).click()
  await expect(page.getByText(/1 次有效播放/)).toBeVisible()
  await page.getByRole("button", { name: "关闭对话框" }).click()
  await page
    .locator(".mini-controls")
    .getByRole("button", { name: "播放", exact: true })
    .click()
  await expect(
    page
      .locator(".mini-controls")
      .getByRole("button", { name: "暂停", exact: true }),
  ).toBeVisible()
  expect(errors).toEqual([])
})
test("playlists and all-app appearance persist", async ({ page }) => {
  await page.goto("/#playlists")
  await page.getByRole("button", { name: "新建播放列表", exact: true }).click()
  await page.getByLabel("名称", { exact: true }).fill("After hours")
  await page.getByRole("button", { name: "保存播放列表" }).click()
  await expect(page.getByRole("heading", { name: "After hours" })).toBeVisible()
  await page
    .locator(".main-nav")
    .getByRole("button", { name: "主题与外观" })
    .click()
  await page.getByRole("button", { name: "应用 模拟灵魂", exact: true }).click()
  await expect
    .poll(() =>
      page
        .locator(".app")
        .evaluate((e) => getComputedStyle(e).getPropertyValue("--bg")),
    )
    .toBe("#f3ede3")
  await page.reload()
  await expect
    .poll(() =>
      page
        .locator(".app")
        .evaluate((e) => getComputedStyle(e).getPropertyValue("--bg")),
    )
    .toBe("#f3ede3")
  await page
    .locator(".main-nav")
    .getByRole("button", { name: "播放列表", exact: true })
    .click()
  await expect(page.getByRole("heading", { name: "After hours" })).toBeVisible()
})
test("responsive layouts have no horizontal overflow", async ({ page }) => {
  await page.goto("/")
  await expect(
    page.getByRole("heading", { name: "你的聆听空间" }),
  ).toBeVisible()
  for (const width of [320, 390, 768, 1024, 1366, 1920]) {
    await page.setViewportSize({ width, height: 1000 })
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `width ${width}`,
    ).toBe(true)
  }
  await page.setViewportSize({ width: 1440, height: 1100 })
  await page.screenshot({ path: "/tmp/moyu-desktop.png", fullPage: true })
  await page.setViewportSize({ width: 390, height: 900 })
  await page.screenshot({ path: "/tmp/moyu-mobile.png", fullPage: true })
})
test("live analysis, seeking, repeat and theme changes preserve one audio element", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByRole("button", { name: "导入你的音乐", exact: true }).click()
  await page.locator("#audio-import").setInputFiles({
    name: "Long signal.wav",
    mimeType: "audio/wav",
    buffer: wav(60),
  })
  await expect(page.getByText("已保存 1 首。", { exact: false })).toBeVisible()
  await page.getByRole("button", { name: "关闭对话框" }).click()
  await page
    .locator(".main-nav")
    .getByRole("button", { name: "你的媒体库" })
    .click()
  await page
    .getByRole("button", { name: "播放 Long signal", exact: true })
    .click()
  await expect(
    page
      .locator(".mini-controls")
      .getByRole("button", { name: "暂停", exact: true }),
  ).toBeVisible()
  await page.getByRole("button", { name: "展开播放器", exact: true }).click()
  await chooseCanvasMode(page, "氛围")
  await expect
    .poll(async () =>
      page
        .getByLabel("实时音频频率可视化")
        .evaluate((element: HTMLCanvasElement) => {
          const pixels = element
            .getContext("2d")!
            .getImageData(0, 0, element.width, element.height).data
          let painted = 0
          for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) painted++
          return painted / (element.width * element.height)
        }),
    )
    .toBeGreaterThan(0.02)
  await page.getByRole("button", { name: "关闭对话框" }).click()
  await page
    .locator(".main-nav")
    .getByRole("button", { name: "主题与外观" })
    .click()
  await page.getByRole("button", { name: "应用 霓虹绽放", exact: true }).click()
  await expect(
    page
      .locator(".mini-controls")
      .getByRole("button", { name: "暂停", exact: true }),
  ).toBeVisible()
  const seek = page.locator(".mini-controls input[type=range]")
  const bounds = await seek.boundingBox()
  await seek.click({
    position: { x: bounds!.width * 0.75, y: bounds!.height / 2 },
  })
  await expect
    .poll(async () =>
      Number(
        await page.locator(".mini-controls input[type=range]").inputValue(),
      ),
    )
    .toBeGreaterThan(44)
  await page
    .locator(".mini-controls")
    .getByRole("button", { name: "暂停", exact: true })
    .click()
  await page.getByRole("button", { name: "展开播放器", exact: true }).click()
  await chooseCanvasMode(page, "氛围")
  await expect(page.getByLabel("实时音频频率可视化")).toBeVisible()
  await page.getByRole("button", { name: "关闭对话框" }).click()
  await page
    .locator(".main-nav")
    .getByRole("button", { name: "你的媒体库" })
    .click()
  await page
    .getByRole("button", { name: "Long signal 的更多操作" })
    .click()
  await expect(page.getByText(/0 次有效播放/)).toBeVisible()
})
test("duplicate import, unavailable audio and relink preserve track identity", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByRole("button", { name: "导入你的音乐", exact: true }).click()
  const file = { name: "Recover.wav", mimeType: "audio/wav", buffer: wav() }
  await page.locator("#audio-import").setInputFiles(file)
  await expect(page.getByText("已保存 1 首。", { exact: false })).toBeVisible()
  await page.locator("#audio-import").setInputFiles(file)
  await expect(
    page.getByText("Recover.wav：重复曲目，已跳过", { exact: true }),
  ).toBeVisible()
  await page.getByRole("button", { name: "关闭对话框" }).click()
  await page
    .locator(".main-nav")
    .getByRole("button", { name: "你的媒体库" })
    .click()
  await page.getByRole("button", { name: "收藏 Recover", exact: true }).click()
  const originalId = await page.evaluate(async () => {
    const path = "/src/storage.ts",
      { database } = await import(path)
    const db = await database()
    const t = (await db.getAll("tracks"))[0]
    await db.delete("sources", t.id)
    return t.id
  })
  await page.getByRole("button", { name: "播放 Recover", exact: true }).click()
  await expect(
    page.getByText("这首曲目需要它的音频文件。请在媒体库中重新关联。", {
      exact: true,
    }),
  ).toBeVisible()
  await page.getByRole("button", { name: "Recover 的更多操作" }).click()
  await page
    .getByRole("button", { name: "重新关联音频文件", exact: true })
    .click()
  page.once("dialog", (d) => d.accept())
  await page.locator("#audio-import").setInputFiles(file)
  await expect(page.getByText("已保存 1 首。", { exact: false })).toBeVisible()
  await page.getByRole("button", { name: "关闭对话框" }).click()
  await expect(
    page.getByRole("button", { name: "收藏 Recover", exact: true }),
  ).toHaveClass(/active/)
  expect(
    await page.evaluate(async () => {
      const path = "/src/storage.ts",
        { database } = await import(path)
      return (await (await database()).getAll("tracks"))[0].id
    }),
  ).toBe(originalId)
  await page.getByRole("button", { name: "播放 Recover", exact: true }).click()
  await expect(
    page
      .locator(".mini-controls")
      .getByRole("button", { name: "暂停", exact: true }),
  ).toBeVisible()
})
test("theme preview cancels and focus remains in the dialog", async ({
  page,
}) => {
  await page.goto("/#themes")
  await page.getByRole("button", { name: "打造专属主题", exact: true }).click()
  await page.getByLabel("主题名称", { exact: true }).fill("Custom world")
  await chooseOption(
    page.getByRole("combobox", { name: "基础预设", exact: true }),
    "analog",
  )
  await expect
    .poll(() =>
      page
        .locator(".app")
        .evaluate((e) => getComputedStyle(e).getPropertyValue("--bg")),
    )
    .toBe("#f3ede3")
  for (let i = 0; i < 15; i++) await page.keyboard.press("Tab")
  expect(
    await page.evaluate(
      () => !!document.activeElement?.closest('[role="dialog"]'),
    ),
  ).toBe(true)
  await page.getByRole("button", { name: "取消预览", exact: true }).click()
  await expect
    .poll(() =>
      page
        .locator(".app")
        .evaluate((e) => getComputedStyle(e).getPropertyValue("--bg")),
    )
    .toBe("#0b1220")
})
