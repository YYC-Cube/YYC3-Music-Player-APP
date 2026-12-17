/** Settings: storage, backup/restore, about and data reset. Copyright (c) 2026 Develofer2. MIT License. */
import { useEffect, useState } from "react"
import {
  Database,
  Download,
  Upload,
  ShieldCheck,
  Trash2,
  HardDrive,
  LockKeyhole,
  AlertTriangle,
  Eye,
  History,
  Sparkles,
} from "lucide-react"
import { Button, Field, Heading, Modal } from "../components/ui"
import { useAura } from "../state"
import {
  clearDatabase,
  clearListeningHistory,
  storageMessage,
  copiedAudioSummary,
} from "../storage"
import {
  createBackup,
  downloadJSON,
  restoreBackup,
  validateBackup,
  type Backup,
} from "../backup"
import { player } from "../playback"
import { defaults } from "../models"
import {
  APP_NAME,
  COPYRIGHT,
  DEVELOPER,
  LICENSE_NAME,
  USAGE_NOTICE,
} from "../about"
import { usePwa } from "../pwa"
export default function Settings() {
  const aura = useAura(),
    pwa = usePwa(),
    [estimate, setEstimate] = useState<StorageEstimate>(),
    [audioStorage, setAudioStorage] = useState({ count: 0, bytes: 0 }),
    [persistent, setPersistent] = useState<boolean>(),
    [backup, setBackup] = useState<Backup>(),
    [clear, setClear] = useState(false),
    [clearHistory, setClearHistory] = useState(false),
    [confirmText, setConfirmText] = useState("")
  useEffect(() => {
    navigator.storage?.estimate?.().then(setEstimate)
    navigator.storage?.persisted?.().then(setPersistent)
    void copiedAudioSummary().then(setAudioStorage)
  }, [aura.tracks.length])
  const mb = (bytes = 0) =>
    bytes >= 1024 ** 3
      ? `${(bytes / 1024 ** 3).toFixed(2)} GB`
      : `${(bytes / 1024 ** 2).toFixed(1)} MB`
  async function loadBackup(file?: File) {
    if (!file) return
    try {
      if (file.size > 50 * 1024 * 1024)
        throw new Error("备份超出了 50 MB 的元数据上限。")
      setBackup(validateBackup(JSON.parse(await file.text())))
    } catch (e) {
      aura.notify(storageMessage(e))
    }
  }
  async function restore() {
    if (!backup) return
    try {
      const preferences = await restoreBackup(backup)
      await aura.refresh()
      await aura.preferences(preferences)
      setBackup(undefined)
      aura.notify(
        "元数据已恢复。没有已存音频的曲目需要重新关联。",
      )
    } catch (e) {
      aura.notify(storageMessage(e))
    }
  }
  return (
    <div className="page">
      <div className="page-intro">
        <span className="eyebrow">一点日常打理</span>
        <Heading level={1}>
          你的空间，由你掌控<span className="accent">。</span>
        </Heading>
        <p className="muted">了解保存了什么，留住重要的东西。</p>
      </div>
      <div className="settings-grid">
        <section className="chart-card">
          <div className="section-heading">
            <Heading>设备存储</Heading>
            <HardDrive size={22} />
          </div>
          <div className="storage-total">
            {estimate ? mb(estimate.usage) : "无法获取估计值"}
            <span className="muted">
              {estimate?.quota
                ? `总计约 ${mb(estimate.quota)}`
                : "浏览器存储"}
            </span>
          </div>
          <div className="storage-meter">
            <div
              style={{
                width: `${
                  estimate?.quota
                    ? Math.min(
                        100,
                        ((estimate.usage || 0) / estimate.quota) * 100,
                      )
                    : 0
                }%`,
              }}
            />
          </div>
          <p className="muted">
            估计值仅涵盖本站点的存储，并非保证的配额。{audioStorage.count}{" "}
            个离线音频副本约占 {mb(audioStorage.bytes)}。你的媒体库有{" "}
            {aura.tracks.length} 首曲目。
          </p>
          <div className="info-line">
            <ShieldCheck size={18} />
            <span>
              {persistent
                ? "已获得持久存储许可，有助于防止存储被自动清理。"
                : "浏览器存储可能被清理。建议申请存储保护，并保留你的原始音乐文件。"}
            </span>
          </div>
          {aura.tracks.some((t) => t.access === "reference") && (
            <div className="info-line">
              <ShieldCheck size={18} />
              <span>
                {aura.tracks.filter((t) => t.access === "reference").length}{" "}
                首曲目仅指向你的原始文件，可能需要重新连接。保存离线副本后，只要浏览器存储仍然可用，就无需依赖原始文件。
              </span>
              <Button
                onClick={async () => {
                  const n = await aura.makePermanent()
                  aura.notify(
                    n
                      ? `${n} 首曲目已永久保存。`
                      : "没有可转换的曲目。请先重新关联这些曲目。",
                  )
                }}
              >
                保存所有可用的离线副本
              </Button>
            </div>
          )}
          <Button
            disabled={persistent}
            onClick={async () => {
              const result = await navigator.storage?.persist?.()
              setPersistent(result)
              aura.notify(
                result
                  ? "已授予存储保护。"
                  : "你的浏览器未授予保护。音乐仍可正常保存。",
              )
            }}
          >
            申请存储保护
          </Button>
          {!pwa.installed && pwa.installPrompt && (
            <Button onClick={() => void pwa.install()}>
              <Download size={17} />
              安装 AURA
            </Button>
          )}
          <p className="muted">
            {pwa.installed
              ? "AURA 正以已安装应用的方式运行。"
              : pwa.installPrompt
                ? "当前浏览器支持安装此应用。"
                : "安装支持取决于你的浏览器和操作系统。在没有安装提示的浏览器上，可使用浏览器的“添加到主屏幕”或“安装”命令（如可用）。"}
          </p>
        </section>
        <section className="chart-card">
          <div className="section-heading">
            <Heading>为你的世界留一份副本</Heading>
            <Database size={22} />
          </div>
          <p className="muted">
            将播放列表、最爱、聆听历史、主题和设置导出为元数据备份。
          </p>
          <div className="info-line">
            <AlertTriangle size={19} />
            <span>
              备份不包含音频文件或文件权限。请保留你的原始音乐；若在其他浏览器上恢复，则需要重新关联。
            </span>
          </div>
          <div className="form-stack">
            <Button
              onClick={() =>
                void createBackup()
                  .then((b) =>
                    downloadJSON(
                      b,
                      `aura-backup-${new Date().toISOString().slice(0, 10)}.json`,
                    ),
                  )
                  .catch((e) => aura.notify(storageMessage(e)))
              }
            >
              <Download size={17} />
              导出元数据备份
            </Button>
            <label className="button secondary">
              <Upload size={17} />
              恢复备份
              <Field
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  void loadBackup(e.target.files?.[0])
                  e.target.value = ""
                }}
              />
            </label>
          </div>
        </section>
      </div>
      <section className="chart-card">
        <div className="section-heading">
          <Heading>生来注重隐私</Heading>
          <LockKeyhole size={22} />
        </div>
        <p className="muted">
          音频在本地读取和播放。没有账号、云端上传，也没有基于追踪的推荐。媒体库存储属于这个浏览器和站点地址——而非你的其他设备。
        </p>
        <p className="muted">
          清除站点数据、隐私浏览或浏览器清理都可能移除你的媒体库。文件引用可能需要重新授权。应用外壳在首次成功在线加载并缓存后，可以离线重新打开。引用的文件仍可能需要权限；离线副本仍受浏览器配额和清理策略限制。移动端的后台播放取决于你的浏览器和操作系统。
        </p>
        <p className="muted">
          快捷键：空格播放/暂停 · Alt + ← / → 切换曲目 · Ctrl/Cmd + K
          搜索。文本框和滑块保留正常的键盘行为。
        </p>
      </section>
      <section className="chart-card">
        <div className="section-heading">
          <div>
            <Heading>隐私与聆听数据</Heading>
            <p className="muted">
              每项信号都是可选的。这些设置只保存在此浏览器。
            </p>
          </div>
          <Eye size={22} />
        </div>
        <label className="settings-row privacy-setting">
          <div>
            <strong>保留聆听历史</strong>
            <p className="muted">
              为你的统计记录有效播放和聆听时长。
            </p>
          </div>
          <Field
            type="checkbox"
            checked={aura.prefs.trackListeningHistory}
            onChange={(event) =>
              void aura.preferences({
                trackListeningHistory: event.target.checked,
              })
            }
          />
        </label>
        <label className="settings-row privacy-setting">
          <div>
            <strong>个性化心情与发现</strong>
            <p className="muted">
              使用本地最爱、播放次数和近期度来为合辑排序。
            </p>
          </div>
          <Field
            type="checkbox"
            checked={aura.prefs.personalizedRecommendations}
            onChange={(event) =>
              void aura.preferences({
                personalizedRecommendations: event.target.checked,
              })
            }
          />
        </label>
        <label className="settings-row privacy-setting">
          <div>
            <strong>记住播放位置</strong>
            <p className="muted">
              保存停止位置，刷新后播放队列可从中恢复。
            </p>
          </div>
          <Field
            type="checkbox"
            checked={aura.prefs.rememberPlaybackPosition}
            onChange={(event) =>
              void aura.preferences({
                rememberPlaybackPosition: event.target.checked,
              })
            }
          />
        </label>
        <div className="privacy-actions">
          <Button variant="danger" onClick={() => setClearHistory(true)}>
            <History size={17} />
            删除聆听历史
          </Button>
          <Button onClick={() => (location.hash = "discover")}>
            <Sparkles size={17} />
            打开心情与发现
          </Button>
        </div>
      </section>
      <section className="chart-card">
        <div className="section-heading">
          <Heading>关于 {APP_NAME}</Heading>
        </div>
        {USAGE_NOTICE.map((line) => (
          <p className="muted" key={line}>
            {line}
          </p>
        ))}
        <p className="muted">
          由 {DEVELOPER} 开发。{COPYRIGHT}。以 {LICENSE_NAME}{" "}
          许可证发布。
        </p>
      </section>
      <section className="chart-card danger-zone">
        <div className="section-heading">
          <div>
            <Heading>从头开始</Heading>
            <p className="muted">
              从此浏览器移除所有 AURA 数据。外部原始文件绝不会被删除。
            </p>
          </div>
          <Button variant="danger" onClick={() => setClear(true)}>
            <Trash2 size={17} />
            清除应用数据
          </Button>
        </div>
      </section>
      <Modal
        open={!!backup}
        onClose={() => setBackup(undefined)}
        title="恢复你的世界"
        description="这会合并元数据，不会替换已保存的音频。"
      >
        <div className="form-stack">
          <p>
            {backup?.tracks.length} 首曲目 · {backup?.playlists.length}{" "}
            个播放列表 · {backup?.events.length} 条聆听事件
          </p>
          <p className="muted">
            曲目按指纹匹配，新曲目需要重新关联。播放列表会以新 ID
            添加，聆听事件会去重，导入的偏好将被应用。
          </p>
          <Button variant="primary" onClick={() => void restore()}>
            合并备份
          </Button>
        </div>
      </Modal>
      <Modal
        open={clearHistory}
        onClose={() => setClearHistory(false)}
        title="删除聆听历史？"
        description="这会移除聆听事件、播放次数、最近播放日期和聆听时长统计。你的曲目、最爱和播放列表不受影响。"
      >
        <div className="form-stack">
          <p className="muted">
            此操作只影响此浏览器中的 AURA 数据，且无法撤销。
          </p>
          <Button
            variant="danger"
            onClick={async () => {
              try {
                player.forgetCurrentListening()
                await clearListeningHistory()
                await aura.refresh()
                setClearHistory(false)
                aura.notify("聆听历史已删除。")
              } catch (error) {
                aura.notify(storageMessage(error))
              }
            }}
          >
            删除历史
          </Button>
        </div>
      </Modal>
      <Modal
        open={clear}
        onClose={() => setClear(false)}
        title="清除所有应用数据？"
        description="这会移除已保存的音频副本、播放列表、最爱、聆听历史和外观设置。此操作无法撤销。"
      >
        <div className="form-stack">
          <label>
            输入 CLEAR 以确认
            <Field
              autoFocus
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
            />
          </label>
          <Button
            variant="danger"
            disabled={confirmText !== "CLEAR"}
            onClick={async () => {
              try {
                player.stop()
                await clearDatabase()
                await aura.refresh()
                await aura.preferences(defaults)
                setClear(false)
                setConfirmText("")
                aura.notify(
                  "应用数据已清除。你的原始文件未受影响。",
                )
              } catch (e) {
                aura.notify(storageMessage(e))
              }
            }}
          >
            永久清除 AURA 数据
          </Button>
        </div>
      </Modal>
    </div>
  )
}
