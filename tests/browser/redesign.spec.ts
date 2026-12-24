import { test, expect } from "@playwright/test"
import { chooseCanvasMode, chooseOption } from "./helpers"
test("new glass theme and all player modes are responsive and saved", async ({
  page,
}) => {
  test.setTimeout(90000)
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/")
  await expect(
    page.getByRole("heading", { name: "你的聆听空间" }),
  ).toBeVisible()
  await expect(page.locator(".app")).toHaveAttribute("data-material", "glass")
  await expect(page.locator(".deck-mode")).toHaveText("全息 CD")
  await page.getByRole("button", { name: "展开播放器" }).click()
  const dialog = page.getByRole("dialog")
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 960 })
    for (const mode of ["全息 CD", "黑胶灵魂", "封面", "波形", "氛围"]) {
      await chooseCanvasMode(dialog, mode)
      expect(
        await dialog.evaluate(
          (element) => element.scrollWidth <= element.clientWidth + 1,
        ),
        `${width}px ${mode} dialog overflow`,
      ).toBe(true)
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${width}px document overflow`,
      ).toBe(true)
    }
  }
  await chooseCanvasMode(dialog, "全息 CD")
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.screenshot({ path: "/tmp/moyu-new-player.png" })
  await dialog.getByRole("button", { name: "关闭对话框" }).click()
  await chooseOption(page.getByRole("combobox", { name: "应用主题" }), "chrome")
  await expect(page.locator(".app")).toHaveAttribute("data-material", "chrome")
  await page.reload()
  await expect(page.locator(".app")).toHaveAttribute("data-material", "chrome")
  await chooseOption(page.getByRole("combobox", { name: "应用主题" }), "glass")
  await page.waitForTimeout(400)
  await page.screenshot({ path: "/tmp/moyu-glass-desktop.png" })
  await page.setViewportSize({ width: 390, height: 900 })
  await page.waitForTimeout(400)
  await page.screenshot({ path: "/tmp/moyu-glass-mobile.png" })
  await page.locator(".collection-grid").scrollIntoViewIfNeeded()
  await expect(page.getByText("把你最爱的音乐带来。")).toBeVisible()
  await page.screenshot({ path: "/tmp/moyu-glass-mobile-library.png" })
  expect(errors).toEqual([])
})
test("all nine themes render across every main screen without overflow", async ({
  page,
}) => {
  test.setTimeout(120000)
  await page.goto("/")
  await expect(
    page.getByRole("heading", { name: "你的聆听空间" }),
  ).toBeVisible()
  for (const theme of [
    "midnight",
    "glass",
    "neon",
    "solar",
    "holo",
    "aurora",
    "analog",
    "chrome",
    "velvet",
  ]) {
    await chooseOption(page.getByRole("combobox", { name: "应用主题" }), theme)
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 })
      for (const route of [
        "home",
        "library",
        "playlists",
        "stats",
        "themes",
        "settings",
      ]) {
        await page.goto(`/#${route}`)
        await expect(page.locator(".page")).toBeVisible()
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${theme} ${route} at ${width}px`,
        ).toBe(true)
      }
    }
  }
})
test("reduced motion stops decorative animation and paused discs stay paused", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await expect(
    page.getByRole("heading", { name: "你的聆听空间" }),
  ).toBeVisible()
  expect(
    await page
      .locator(".record")
      .evaluate((element) => getComputedStyle(element).animationName),
  ).toBe("none")
  await page.emulateMedia({ reducedMotion: "no-preference" })
  expect(
    await page
      .locator(".record")
      .evaluate((element) => getComputedStyle(element).animationPlayState),
  ).toBe("paused")
})
test("long track and playlist names stay aligned on populated screens", async ({
  page,
}) => {
  const b = Buffer.alloc(44 + 16000)
  b.write("RIFF")
  b.writeUInt32LE(b.length - 8, 4)
  b.write("WAVE", 8)
  b.write("fmt ", 12)
  b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20)
  b.writeUInt16LE(1, 22)
  b.writeUInt32LE(8000, 24)
  b.writeUInt32LE(16000, 28)
  b.writeUInt16LE(2, 32)
  b.writeUInt16LE(16, 34)
  b.write("data", 36)
  b.writeUInt32LE(16000, 40)
  await page.goto("/")
  await page.getByRole("button", { name: "导入你的音乐", exact: true }).click()
  await page.locator("#audio-import").setInputFiles({
    name: "A very long track title that should never push the player or library out of alignment.wav",
    mimeType: "audio/wav",
    buffer: b,
  })
  await expect(page.getByText("已保存 1 首。", { exact: false })).toBeVisible()
  await page.getByRole("button", { name: "关闭对话框" }).click()
  await page.goto("/#playlists")
  await page.getByRole("button", { name: "新建播放列表", exact: true }).click()
  await page
    .getByLabel("名称", { exact: true })
    .fill("A long playlist name for those very long late night drives home")
  await page.getByRole("button", { name: "保存播放列表" }).click()
  await page.getByRole("button", { name: "添加曲目", exact: true }).click()
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "添加", exact: true })
    .click()
  await page.getByRole("button", { name: "关闭对话框" }).click()
  const playlistRoute = await page.evaluate(() => location.hash)
  for (const route of [playlistRoute, "#library", "#home"]) {
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 })
      await page.goto(`/${route}`)
      await expect(page.locator(".page")).toBeVisible()
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${route} ${width}px`,
      ).toBe(true)
    }
  }
})
