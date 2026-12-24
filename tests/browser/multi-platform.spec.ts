import { test, expect } from "@playwright/test"

/** YYC³ 多端适配标规验收：基准端（lg/xl）· 移动 H5（xs/sm <768）· PWA 平台端点。 */
test("breakpoint tiers follow the multi-platform standard (xs/sm < 768 ≤ md)", async ({
  page,
}) => {
  // sm 上界（767px）：移动 H5 布局 —— 底部导航可见、侧栏隐藏
  await page.setViewportSize({ width: 767, height: 900 })
  await page.goto("/")
  await expect(page.locator(".mobile-nav")).toBeVisible()
  await expect(page.locator(".sidebar")).toBeHidden()

  // md 下界（768px）：平板/折叠屏展开 —— 固定侧栏、底部导航隐藏
  await page.setViewportSize({ width: 768, height: 900 })
  await page.goto("/")
  await expect(page.locator(".mobile-nav")).toBeHidden()
  await expect(page.locator(".sidebar")).toBeVisible()

  // xs（390px）：典型手机竖屏同样为移动布局
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  await expect(page.locator(".mobile-nav")).toBeVisible()
})

test("document language is zh-CN and viewport enables safe-area insets", async ({
  page,
}) => {
  await page.goto("/")
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN")
  const viewport = await page
    .locator('meta[name="viewport"]')
    .getAttribute("content")
  expect(viewport).toContain("viewport-fit=cover")
})

test("PWA platform endpoints reference brand assets", async ({ page }) => {
  await page.goto("/")

  // favicon 与 apple-touch-icon 链接指向品牌资产且可访问
  // （manifest 注入属生产构建行为，断言见 offline-pwa.spec.ts 的门禁用例）
  for (const rel of ["icon", "apple-touch-icon"]) {
    const href = await page
      .locator(`link[rel="${rel}"]`)
      .first()
      .getAttribute("href")
    expect(href).toMatch(/^\/(yyc3-icons|pwa-|apple-touch-icon)/)
    const response = await page.request.get(href!)
    expect(response.status()).toBe(200)
  }
})
