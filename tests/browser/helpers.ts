import { expect, type Locator, type Page } from "@playwright/test"

export async function chooseOption(control: Locator, value: string) {
  await control.click()
  const option = control
    .page()
    .getByRole("option")
    .and(control.page().locator(`[data-value=${JSON.stringify(value)}]`))
  const label = (await option.innerText()).trim()
  await option.click()
  await expect(control).toHaveText(label)
  await expect(control).toHaveAttribute("data-state", "closed")
}

export async function chooseCanvasMode(root: Page | Locator, mode: string) {
  await root.locator(".canvas-picker-trigger").click()
  const menu = root.getByRole("listbox", { name: "Canvas style" })
  await expect(menu).toBeVisible()
  await menu.locator(`button:has(strong:text-is("${mode}"))`).click()
  await expect(menu).toBeHidden()
}
