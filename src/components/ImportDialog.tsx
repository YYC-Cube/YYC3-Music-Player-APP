/** Import and relink dialog for audio files and folders. Copyright (c) 2026 Develofer2. MIT License. */
import { useRef, useState } from "react"
import {
  Upload,
  FolderOpen,
  FileAudio,
  ShieldCheck,
  ArrowUpRight,
  Link2,
  ChevronDown,
} from "lucide-react"
import { Button, Field, Modal, Heading } from "./ui"
import { useAura } from "../state"
import { inspectFile } from "../importer"
import { database, saveTrack, storageMessage } from "../storage"
import type { Track } from "../models"
type PickerWindow = Window & {
  showDirectoryPicker?: () => Promise<FileSystemDirectoryHandle>
}
interface ImportFile {
  file: File
  handle?: FileSystemFileHandle
  path?: string
  copy?: boolean
}
const audioName = /\.(mp3|wav|flac|m4a|ogg|aac|opus)$/i
const isAudio = (file: File) =>
  file.type.startsWith("audio/") || audioName.test(file.name)
async function collectDropped(items: DataTransferItemList) {
  const entries = Array.from(items)
    .map((item) => item.webkitGetAsEntry?.())
    .filter((entry): entry is FileSystemEntry => !!entry)
  const files: ImportFile[] = []
  let hasFolder = false
  async function walk(entry: FileSystemEntry, path: string) {
    if (entry.isFile) {
      const file = await new Promise<File>((resolve, reject) =>
        (entry as FileSystemFileEntry).file(resolve, reject),
      )
      if (isAudio(file)) files.push({ file, path: `${path}${file.name}` })
    } else if (entry.isDirectory) {
      hasFolder = true
      const reader = (entry as FileSystemDirectoryEntry).createReader()
      for (;;) {
        const batch = await new Promise<FileSystemEntry[]>((resolve, reject) =>
          reader.readEntries(resolve, reject),
        )
        if (!batch.length) break
        for (const child of batch) await walk(child, `${path}${entry.name}/`)
      }
    }
  }
  for (const entry of entries) await walk(entry, "")
  return { files, hasFolder }
}
interface Candidate extends ImportFile {
  id: string
  title: string
  artist: string
  duplicate: boolean
  selected: boolean
  error?: string
}
export default function ImportDialog({
  open,
  onClose,
  relink,
}: {
  open: boolean
  onClose: () => void
  relink?: Track
}) {
  const aura = useAura(),
    cancel = useRef(false)
  const [busy, setBusy] = useState(false),
    [progress, setProgress] = useState(""),
    [messages, setMessages] = useState<string[]>([]),
    [duplicates, setDuplicates] = useState(false),
    [review, setReview] = useState<Candidate[]>([]),
    [folderMode, setFolderMode] = useState<"copy" | "reference">("copy"),
    [protectedStorage, setProtectedStorage] = useState<boolean>(),
    [linkUrl, setLinkUrl] = useState(""),
    [guide, setGuide] = useState(false)
  async function verifySaved(id: string, size: number) {
    const stored = await (await database()).get("sources", id)
    if (!stored?.blob || stored.blob.size !== size)
      throw new Error("副本校验失败，请重试。")
  }
  async function importFiles(files: ImportFile[], forceDuplicates = false) {
    if (!files.length) return
    const persisted = await navigator.storage?.persist?.().catch(() => false)
    setProtectedStorage(!!persisted)
    const bytes = files.reduce((sum, f) => sum + f.file.size, 0)
    const estimate = await navigator.storage
      ?.estimate?.()
      .catch(() => undefined)
    const free = estimate?.quota
      ? estimate.quota - (estimate.usage || 0)
      : Infinity
    if (
      (bytes > 100 * 1024 * 1024 || bytes > free * 0.5) &&
      !window.confirm(
        "这次导入会占用较多浏览器存储空间。音频副本可能被清理或回收，且估计容量并不保证可用。要继续吗？",
      )
    )
      return
    setBusy(true)
    setMessages([])
    cancel.current = false
    const results: string[] = []
    let saved = 0,
      reconnected = 0
    try {
      for (const [i, item] of files.entries()) {
        if (cancel.current) break
        setProgress(`正在读取第 ${i + 1} / ${files.length} 个 · ${item.file.name}`)
        try {
          const { track, source } = await inspectFile(
            item.file,
            item.handle,
            item.copy,
          )
          if (relink) {
            if (
              !window.confirm(
                `将“${relink.title}”重新关联到“${track.title}”？播放列表、收藏和播放历史都会保留。`,
              )
            )
              break
            await saveTrack(
              {
                ...relink,
                duration: track.duration,
                size: track.size,
                fingerprint: track.fingerprint,
                filename: track.filename,
                access: source.blob ? "copy" : track.access,
                missing: false,
              },
              { ...source, id: relink.id },
            )
          } else {
            const existing = (await (await database()).getAll("tracks")).find(
              (t) => t.fingerprint === track.fingerprint,
            )
            if (existing?.missing) {
              await saveTrack(
                {
                  ...existing,
                  duration: track.duration,
                  size: track.size,
                  filename: track.filename,
                  access: source.blob ? "copy" : "reference",
                  missing: false,
                },
                { ...source, id: existing.id },
              )
              if (source.blob) await verifySaved(existing.id, item.file.size)
              reconnected++
              saved++
              continue
            }
            if (existing && !duplicates && !forceDuplicates) {
              results.push(`${item.file.name}：重复曲目，已跳过`)
              continue
            }
            await saveTrack(track, source)
            if (source.blob) await verifySaved(track.id, item.file.size)
          }
          saved++
        } catch (e) {
          results.push(`${item.file.name}：${storageMessage(e)}`)
          if (e instanceof DOMException && e.name === "QuotaExceededError")
            break
        }
        await new Promise((resolve) => setTimeout(resolve, 0))
      }
      await aura.refresh()
      if (saved) {
        aura.notify(`已保存 ${saved} 首曲目到本地。`)
      }
      setMessages([
        `已保存 ${saved} 首${reconnected ? `（重新关联 ${reconnected} 首）` : ""}。${
          cancel.current
            ? "导入已停止；已完成的保存会保留。"
            : "你的音乐不会离开这台设备。"
        }`,
        ...results,
      ])
      if (!cancel.current) setReview([])
    } catch (e) {
      setMessages([storageMessage(e)])
    } finally {
      setBusy(false)
      setProgress("")
    }
  }
  async function scanFolder(files: ImportFile[]) {
    setBusy(true)
    setMessages([])
    setProgress(`正在扫描 ${files.length} 个音频文件……`)
    try {
      const existing = await (await database()).getAll("tracks")
      const found: Candidate[] = []
      for (const [index, item] of files.entries()) {
        setProgress(
          `正在检查第 ${index + 1} / ${files.length} 个 · ${item.path || item.file.name}`,
        )
        try {
          const { track } = await inspectFile(item.file)
          found.push({
            ...item,
            id: crypto.randomUUID(),
            title: track.title,
            artist: track.artist,
            duplicate: existing.some(
              (saved) => saved.fingerprint === track.fingerprint,
            ),
            selected: !existing.some(
              (saved) => saved.fingerprint === track.fingerprint,
            ),
          })
        } catch (error) {
          found.push({
            ...item,
            id: crypto.randomUUID(),
            title: item.file.name,
            artist: "无法读取元数据",
            duplicate: false,
            selected: false,
            error: storageMessage(error),
          })
        }
        await new Promise((resolve) => setTimeout(resolve, 0))
      }
      setReview(found)
      if (!found.length) setMessages(["没有找到受支持的音频文件。"])
    } catch (error) {
      setMessages([storageMessage(error)])
    } finally {
      setBusy(false)
      setProgress("")
    }
  }
  async function importFromLink() {
    let url: URL
    try {
      url = new URL(linkUrl.trim())
      if (!/^https?:$/.test(url.protocol)) throw new Error()
    } catch {
      setMessages(["请粘贴以 http 或 https 开头的完整网址。"])
      return
    }
    setBusy(true)
    setMessages([])
    setProgress(`正在获取 ${url.hostname}……`)
    let file: File | undefined
    try {
      const response = await fetch(url)
      if (!response.ok)
        throw new Error(`服务器返回了 ${response.status}。`)
      const blob = await response.blob()
      const name =
        decodeURIComponent(url.pathname.split("/").pop() || "") || "audio-link"
      const candidate = new File([blob], name, {
        type: blob.type || response.headers.get("content-type") || "",
      })
      if (!isAudio(candidate))
        throw new Error("该链接不是直接的音频文件。")
      file = candidate
    } catch (e) {
      setMessages([
        e instanceof TypeError
          ? "该网站不允许直接下载。请自行下载文件后，再拖到这里。"
          : e instanceof Error
            ? e.message
            : "无法读取该链接。",
      ])
    } finally {
      setBusy(false)
      setProgress("")
    }
    if (file) {
      await importFiles([{ file }])
      setLinkUrl("")
    }
  }
  async function pickFolder() {
    try {
      const directory = await (window as PickerWindow).showDirectoryPicker?.()
      if (!directory) return
      const files: ImportFile[] = []
      async function walk(dir: FileSystemDirectoryHandle, path = "") {
        for await (const handle of (dir as unknown as {
          values(): AsyncIterable<FileSystemHandle>
        }).values()) {
          if (handle.kind === "directory")
            await walk(
              handle as FileSystemDirectoryHandle,
              `${path}${handle.name}/`,
            )
          else {
            const file = await (handle as FileSystemFileHandle).getFile()
            if (
              file.type.startsWith("audio/") ||
              /\.(mp3|wav|flac|m4a|ogg|aac|opus)$/i.test(file.name)
            )
              files.push({
                file,
                handle: handle as FileSystemFileHandle,
                path: `${path}${file.name}`,
              })
          }
        }
      }
      await walk(directory)
      await scanFolder(files)
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError"))
        setMessages([storageMessage(e)])
    }
  }
  return (
    <Modal
      open={open}
      onClose={() => {
        if (!busy) {
          setReview([])
          setMessages([])
          onClose()
        }
      }}
      title={relink ? "重新关联你的音乐" : "把音乐安顿进来"}
      description="导入你自己的音频。无需上传、无需账号，只有你的音乐。"
    >
      <Field
        className="hidden"
        type="file"
        id="folder-import"
        accept="audio/*,.flac,.m4a,.opus"
        multiple
        {...{ webkitdirectory: "" }}
        onChange={(event) => {
          void scanFolder(
            Array.from(event.target.files || []).map((file) => ({
              file,
              path: file.webkitRelativePath || file.name,
            })),
          )
          event.target.value = ""
        }}
      />
      <Field
        className="hidden"
        type="file"
        id="audio-import"
        accept="audio/*,.flac,.m4a,.opus"
        multiple={!relink}
        onChange={(e) => {
          void importFiles(
            Array.from(e.target.files || []).map((file) => ({ file })),
          )
          e.target.value = ""
        }}
      />
      {!review.length ? (
        <div
          className="drop-zone"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            if (busy) return
            const plain = Array.from(e.dataTransfer.files).map((file) => ({
              file,
            }))
            if (relink || !e.dataTransfer.items?.[0]?.webkitGetAsEntry) {
              void importFiles(plain)
              return
            }
            void collectDropped(e.dataTransfer.items).then(
              ({ files, hasFolder }) => {
                if (hasFolder) void scanFolder(files)
                else void importFiles(files.length ? files : plain)
              },
            )
          }}
        >
          <div className="import-symbol">
            <Upload size={28} />
          </div>
          <Heading level={3}>
            {relink ? "把音乐拖到这里" : "把文件或文件夹拖到这里"}
          </Heading>
          <p className="muted">支持 MP3、FLAC、WAV、M4A、OGG 等</p>
          <Button
            variant="primary"
            disabled={busy}
            onClick={() =>
              (document.getElementById(
                "audio-import",
              ) as HTMLInputElement)?.click()
            }
          >
            <FileAudio size={17} />
            选择文件
            <ArrowUpRight size={16} />
          </Button>
          {!relink && (
            <Button
              disabled={busy}
              variant="ghost"
              onClick={() => {
                if ((window as PickerWindow).showDirectoryPicker)
                  void pickFolder()
                else
                  (document.getElementById(
                    "folder-import",
                  ) as HTMLInputElement)?.click()
              }}
            >
              <FolderOpen size={16} />
              导入文件夹
            </Button>
          )}
        </div>
      ) : (
        <div className="folder-review">
          <div className="folder-review-head">
            <div>
              <Heading level={3}>导入前请确认</Heading>
              <p className="muted">
                找到 {review.length} 个音频文件 · 已选{" "}
                {review.filter((file) => file.selected).length} 个
              </p>
            </div>
            <div className="folder-review-actions">
              <Button
                variant="ghost"
                onClick={() =>
                  setReview((items) =>
                    items.map((item) => ({
                      ...item,
                      selected: !item.error,
                    })),
                  )
                }
              >
                全选
              </Button>
              <Button
                variant="ghost"
                onClick={() =>
                  setReview((items) =>
                    items.map((item) => ({ ...item, selected: false })),
                  )
                }
              >
                清除
              </Button>
            </div>
          </div>
          {review.some((file) => file.handle) && (
            <div className="import-mode" role="group" aria-label="存储方式">
              <Button
                variant={folderMode === "copy" ? "primary" : "secondary"}
                aria-pressed={folderMode === "copy"}
                onClick={() => setFolderMode("copy")}
              >
                保存永久副本
              </Button>
              <Button
                variant={folderMode === "reference" ? "primary" : "secondary"}
                aria-pressed={folderMode === "reference"}
                onClick={() => setFolderMode("reference")}
              >
                引用原始文件
              </Button>
            </div>
          )}
          <div className="folder-file-list">
            {review.map((item) => (
              <label
                className={`folder-file ${item.error ? "has-error" : ""}`}
                key={item.id}
              >
                <Field
                  type="checkbox"
                  checked={item.selected}
                  disabled={!!item.error}
                  onChange={(event) =>
                    setReview((items) =>
                      items.map((file) =>
                        file.id === item.id
                          ? { ...file, selected: event.target.checked }
                          : file,
                      ),
                    )
                  }
                />
                <FileAudio size={18} />
                <span>
                  <strong>{item.title}</strong>
                  <small>
                    {item.artist} · {item.path || item.file.name}
                  </small>
                  {(item.duplicate || item.error) && (
                    <small className={item.error ? "error-text" : "muted"}>
                      {item.error || "已在你的曲库中"}
                    </small>
                  )}
                </span>
              </label>
            ))}
          </div>
          <div className="folder-review-footer">
            <Button variant="ghost" onClick={() => setReview([])}>
              返回
            </Button>
            <Button
              variant="primary"
              disabled={busy || !review.some((candidate) => candidate.selected)}
              onClick={() =>
                void importFiles(
                  review
                    .filter((candidate) => candidate.selected)
                    .map((candidate) => ({
                      file: candidate.file,
                      path: candidate.path,
                      handle: candidate.handle,
                      copy: folderMode === "copy",
                    })),
                  true,
                )
              }
            >
              导入所选
            </Button>
          </div>
        </div>
      )}
      {!review.length && !relink && (
        <form
          className="link-import"
          onSubmit={(e) => {
            e.preventDefault()
            if (!busy && linkUrl.trim()) void importFromLink()
          }}
        >
          <Link2 size={16} />
          <Field
            type="url"
            aria-label="音频文件的直接链接"
            placeholder="或粘贴音频文件的直接链接"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
          />
          <Button type="submit" disabled={busy || !linkUrl.trim()}>
            从链接添加
          </Button>
          <small className="muted">
            只添加你拥有或有权使用的音频。
          </small>
        </form>
      )}
      {!review.length && (
        <div className="import-guide" data-open={guide || undefined}>
          <Button
            variant="ghost"
            aria-expanded={guide}
            onClick={() => setGuide(!guide)}
          >
            如何添加音乐
            <ChevronDown size={15} />
          </Button>
          {guide && (
            <ol>
              <li>把歌曲或整个文件夹拖进上方的框里。</li>
              <li>
                有音频文件的直接链接？粘贴后选择“从链接添加”。
              </li>
              <li>
                收藏很多？使用“导入文件夹”，确认列表后选择“保存永久副本”，即可离线使用。
              </li>
            </ol>
          )}
        </div>
      )}
      {!review.length && (
        <label className="check-label">
          <Field
            type="checkbox"
            checked={duplicates}
            onChange={(e) => setDuplicates(e.target.checked)}
          />
          导入重复曲目而不是跳过
        </label>
      )}
      <div className="info-line">
        <ShieldCheck size={18} />
        <span>
          {protectedStorage === false
            ? "浏览器未授予永久存储权限。音乐仍会保存在这里，但请保留元数据备份和你的原始文件。"
            : "导入的音乐会永久保存在本应用中，只需导入一次，刷新后依然存在。"}
          清除站点数据会将其移除。原始文件不会被修改。
        </span>
      </div>
      {busy && (
        <div role="status" className="import-status">
          {progress}
          <Button
            onClick={() => {
              cancel.current = true
            }}
          >
            停止导入
          </Button>
        </div>
      )}
      {!!messages.length && (
        <div role="status" className="import-status">
          {messages.map((m, i) => (
            <p key={i}>{m}</p>
          ))}
        </div>
      )}
    </Modal>
  )
}
