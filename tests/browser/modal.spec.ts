import { test, expect } from "@playwright/test"

test("regular and custom-class modals render without runtime errors", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/")
  await expect(
    page.getByRole("heading", { name: "你的聆听空间" }),
  ).toBeVisible()

  await page.getByRole("button", { name: "导入你的音乐", exact: true }).click()
  let dialog = page.getByRole("dialog")
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveClass("modal-content")
  await dialog.getByRole("button", { name: "关闭对话框" }).click()
  await expect(dialog).toHaveCount(0)

  await page.getByRole("button", { name: "展开播放器", exact: true }).click()
  dialog = page.getByRole("dialog")
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveClass("modal-content listening-modal")
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)

  await page.getByRole("button", { name: "打开队列", exact: true }).click()
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await page.reload()
  await expect(
    page.getByRole("heading", { name: "你的聆听空间" }),
  ).toBeVisible()
  expect(errors).toEqual([])
})
