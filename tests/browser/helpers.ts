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
  const menu = root.getByRole("listbox", { name: "画布样式" })
  await expect(menu).toBeVisible()
  await menu.locator(`button:has(strong:text-is("${mode}"))`).click()
  await expect(menu).toBeHidden()
}

/** 直接操作 IndexedDB（库名保持兼容值 aura），使浏览器测试在 dev 与生产 dist 预览均可运行。 */
export async function putAuraRecord(
  page: Page,
  store: string,
  value: unknown,
): Promise<void> {
  await page.evaluate(
    ({ store, value }) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("aura")
        open.onerror = () => reject(open.error)
        open.onsuccess = () => {
          const db = open.result
          const tx = db.transaction(store, "readwrite")
          tx.objectStore(store).put(value)
          tx.oncomplete = () => {
            db.close()
            resolve()
          }
          tx.onerror = () => {
            db.close()
            reject(tx.error)
          }
          tx.onabort = () => {
            db.close()
            reject(tx.error)
          }
        }
      }),
    { store, value },
  )
}

export async function getAuraRecords<T>(
  page: Page,
  store: string,
): Promise<T[]> {
  return (await page.evaluate(
    (store) =>
      new Promise<unknown[]>((resolve, reject) => {
        const open = indexedDB.open("aura")
        open.onerror = () => reject(open.error)
        open.onsuccess = () => {
          const db = open.result
          const request = db
            .transaction(store, "readonly")
            .objectStore(store)
            .getAll()
          request.onerror = () => {
            db.close()
            reject(request.error)
          }
          request.onsuccess = () => {
            db.close()
            resolve(request.result)
          }
        }
      }),
    store,
  )) as T[]
}

export async function deleteAuraRecord(
  page: Page,
  store: string,
  key: string,
): Promise<void> {
  await page.evaluate(
    ({ store, key }) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("aura")
        open.onerror = () => reject(open.error)
        open.onsuccess = () => {
          const db = open.result
          const tx = db.transaction(store, "readwrite")
          tx.objectStore(store).delete(key)
          tx.oncomplete = () => {
            db.close()
            resolve()
          }
          tx.onerror = () => {
            db.close()
            reject(tx.error)
          }
          tx.onabort = () => {
            db.close()
            reject(tx.error)
          }
        }
      }),
    { store, key },
  )
}
