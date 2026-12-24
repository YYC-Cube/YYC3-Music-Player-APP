import { expect, test } from "@playwright/test"

test.skip(
  process.env.MOYU_PWA_TEST !== "1",
  "Run against the built dist with MOYU_PWA_TEST=1.",
)

function wav(seconds = 8) {
  const rate = 8000
  const count = rate * seconds
  const buffer = Buffer.alloc(44 + count * 2)
  buffer.write("RIFF")
  buffer.writeUInt32LE(buffer.length - 8, 4)
  buffer.write("WAVE", 8)
  buffer.write("fmt ", 12)
  buffer.writeUInt32LE(16, 16)
  buffer.writeUInt16LE(1, 20)
  buffer.writeUInt16LE(1, 22)
  buffer.writeUInt32LE(rate, 24)
  buffer.writeUInt32LE(rate * 2, 28)
  buffer.writeUInt16LE(2, 32)
  buffer.writeUInt16LE(16, 34)
  buffer.write("data", 36)
  buffer.writeUInt32LE(count * 2, 40)
  for (let index = 0; index < count; index++)
    buffer.writeInt16LE(
      Math.round(Math.sin((index / rate) * Math.PI * 2 * 220) * 4000),
      44 + index * 2,
    )
  return buffer
}

test("production shell and copied audio reopen and play offline", async ({
  page,
  context,
}) => {
  await page.goto("/")
  await page.getByRole("button", { name: "知道了" }).click()
  await page.getByRole("button", { name: "导入你的音乐", exact: true }).click()
  await page.locator("#audio-import").setInputFiles({
    name: "Offline signal.wav",
    mimeType: "audio/wav",
    buffer: wav(),
  })
  await expect(page.getByText("已保存 1 首。", { exact: false })).toBeVisible()
  await page.getByRole("button", { name: "关闭对话框" }).click()
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true)
  await expect(
    page.getByRole("heading", { name: "你的聆听空间" }),
  ).toBeVisible()
  const cacheAudit = await page.evaluate(async () => {
    const names = await caches.keys()
    const urls = (
      await Promise.all(
        names.map(async (name) =>
          (await caches.open(name))
            .keys()
            .then((keys) => keys.map((key) => key.url)),
        ),
      )
    ).flat()
    const source = await new Promise<{ blob?: Blob } | undefined>(
      (resolve, reject) => {
        const open = indexedDB.open("aura")
        open.onerror = () => reject(open.error)
        open.onsuccess = () => {
          const request = open.result
            .transaction("sources")
            .objectStore("sources")
            .getAll()
          request.onerror = () => reject(request.error)
          request.onsuccess = () => resolve(request.result[0])
        }
      },
    )
    return {
      cacheCount: names.length,
      cachedAudio: urls.some((url) => /\.(wav|mp3|flac)(?:$|\?)/i.test(url)),
      blobSize: source?.blob?.size || 0,
    }
  })
  expect(cacheAudit.cacheCount).toBeGreaterThan(0)
  expect(cacheAudit.cachedAudio).toBe(false)
  expect(cacheAudit.blobSize).toBeGreaterThan(0)
  await context.setOffline(true)
  await page.close()
  const offlinePage = await context.newPage()
  await offlinePage.goto("/#library")
  await expect(
    offlinePage.getByRole("heading", { name: "你的媒体库" }),
  ).toBeVisible()
  await expect(offlinePage.getByLabel("连接状态：离线")).toBeVisible()
  await offlinePage
    .getByRole("button", { name: "播放 Offline signal", exact: true })
    .click()
  await expect(
    offlinePage
      .locator(".mini-controls")
      .getByRole("button", { name: "暂停", exact: true }),
  ).toBeVisible()
})

test("production manifest ships zh-CN language and brand icons", async ({
  request,
}) => {
  const response = await request.get("/manifest.webmanifest")
  expect(response.status()).toBe(200)
  const manifest = await response.json()
  expect(manifest.lang).toBe("zh-CN")
  expect(manifest.name).toContain("本地音乐播放器")
  const iconSizes = manifest.icons.map((icon: { sizes: string }) => icon.sizes)
  expect(iconSizes).toContain("192x192")
  expect(iconSizes).toContain("512x512")
  const iconSources = manifest.icons.map((icon: { src: string }) => icon.src)
  expect(iconSources).toContain("pwa-192.png")
  expect(iconSources).toContain("pwa-512.png")
  expect(iconSources).toContain("pwa-maskable-512.png")
  const maskable = manifest.icons.find(
    (icon: { purpose?: string }) => icon.purpose === "maskable",
  )
  expect(maskable).toBeTruthy()
  for (const icon of manifest.icons as { src: string }[]) {
    expect((await request.get(`/${icon.src}`)).status()).toBe(200)
  }
})
