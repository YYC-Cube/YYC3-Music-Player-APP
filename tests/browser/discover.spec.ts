import { expect, test } from "@playwright/test"

test("smart playlist uses saved metadata, persists feedback, and saves exact draft", async ({
  page,
}) => {
  await page.goto("/#discover")
  await page.evaluate(async () => {
    const { database } = await import("/src/storage.ts")
    await (
      await database()
    ).put("tracks", {
      id: "focus-track",
      title: "Quiet Signal",
      artist: "Local Artist",
      album: "Study Room",
      filename: "quiet.wav",
      duration: 120,
      size: 100,
      fingerprint: "focus-fingerprint",
      added: Date.now(),
      favorite: false,
      plays: 0,
      moodTags: ["Focus"],
      genres: ["Ambient"],
    })
  })
  await page.reload()
  await page.getByRole("button", { name: /学习与专注/ }).click()
  await expect(page.getByText("Quiet Signal", { exact: true })).toBeVisible()
  await expect(page.getByText(/匹配的心情 \/ 场景标签/)).toBeVisible()
  await page.getByRole("button", { name: "更多类似 Quiet Signal" }).click()
  await expect(
    page.getByRole("button", { name: "更多类似 Quiet Signal" }),
  ).toHaveAttribute("aria-pressed", "true")
  await page.reload()
  await page.getByRole("button", { name: /学习与专注/ }).click()
  await expect(
    page.getByRole("button", { name: "更多类似 Quiet Signal" }),
  ).toHaveAttribute("aria-pressed", "true")
  await page.getByRole("button", { name: "保存播放列表" }).click()
  await page.getByLabel("播放列表名称").fill("Deep work")
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "保存播放列表" })
    .click()
  await expect(page.getByRole("heading", { name: "Deep work" })).toBeVisible()
  expect(
    await page.evaluate(async () => {
      const { database } = await import("/src/storage.ts")
      return (await (await database()).getAll("playlists"))[0].tracks
    }),
  ).toEqual(["focus-track"])
})

test("offline connectivity state does not disable local smart playlists", async ({
  page,
  context,
}) => {
  await page.goto("/#discover")
  await context.setOffline(true)
  await expect(page.getByLabel("连接状态：离线")).toContainText("离线")
  await expect(page.getByRole("button", { name: /快乐与活力/ })).toBeEnabled()
  await context.setOffline(false)
  await expect(page.getByLabel("连接状态：重新连接中")).toBeVisible()
  await expect(page.getByLabel("连接状态：在线")).toBeVisible({
    timeout: 4000,
  })
})
