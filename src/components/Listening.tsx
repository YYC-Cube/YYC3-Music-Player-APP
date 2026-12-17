/** Mini player, Now Playing view and queue panel. Copyright (c) 2026 Develofer2. MIT License. */
import { useLayoutEffect, useState } from "react"
import {
  SlidersHorizontal,
  Heart,
  ListMusic,
  Maximize2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  ArrowUp,
  ArrowDown,
  X,
  Music2,
  Clock3,
} from "lucide-react"
import {
  Artwork,
  Button,
  Field,
  Heading,
  IconButton,
  Modal,
  Select,
  Slider,
} from "./ui"
import { useAura, usePlayer } from "../state"
import { player } from "../playback"
import {
  canvasDefaults,
  canvasModeIds,
  type CanvasMode,
  type CanvasPalette,
} from "../models"
import ListeningVisual, { canvasModes } from "./ListeningVisual"
import CanvasPicker from "./CanvasPicker"
import Guide from "./Guide"
import { formatTime } from "./PlayerArtwork"
export { Record, Atmosphere, formatTime } from "./PlayerArtwork"
function SleepTimer({ compact = false }: { compact?: boolean }) {
  const p = usePlayer()
  const [open, setOpen] = useState(false)
  const active = !!p.sleepEndsAt || !!p.sleepAfterTrack
  const label = p.sleepAfterTrack
    ? "睡眠定时：曲目结束时"
    : p.sleepEndsAt
      ? `睡眠定时：约 ${Math.max(1, Math.ceil((p.sleepEndsAt - Date.now()) / 60_000))} 分钟`
      : "设置睡眠定时"
  return (
    <>
      {compact ? (
        <IconButton
          label={label}
          className={active ? "active" : ""}
          onClick={() => setOpen(true)}
        >
          <Clock3 size={18} />
        </IconButton>
      ) : (
        <Button
          variant="ghost"
          className={active ? "active" : ""}
          onClick={() => setOpen(true)}
        >
          <Clock3 size={18} />
          {active ? label.replace("睡眠定时：", "") : "睡眠定时"}
        </Button>
      )}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="睡眠定时"
        description="AURA 会在你选定的时间安静地停止播放。"
      >
        <div className="sleep-options">
          {[15, 30, 45, 60].map((minutes) => (
            <Button
              key={minutes}
              onClick={() => {
                player.setSleepTimer(minutes)
                setOpen(false)
              }}
            >
              {minutes} 分钟
            </Button>
          ))}
          <Button
            disabled={!p.queue.length}
            onClick={() => {
              player.setSleepTimer("track")
              setOpen(false)
            }}
          >
            本曲结束时
          </Button>
          <Button
            variant="ghost"
            disabled={!active}
            onClick={() => {
              player.clearSleepTimer()
              setOpen(false)
            }}
          >
            关闭定时
          </Button>
        </div>
      </Modal>
    </>
  )
}
export function Transport({ large = false }: { large?: boolean }) {
  const p = usePlayer(),
    aura = useAura()
  return (
    <div className={`transport ${large ? "large" : ""}`}>
      <IconButton
        label="随机播放"
        aria-pressed={aura.prefs.shuffle}
        className={aura.prefs.shuffle ? "active" : ""}
        onClick={() => void aura.preferences({ shuffle: !aura.prefs.shuffle })}
      >
        <Shuffle size={17} />
      </IconButton>
      <IconButton
        label="上一首"
        disabled={!p.queue.length}
        onClick={() => player.previous()}
      >
        <SkipBack size={21} fill="currentColor" />
      </IconButton>
      <Button
        className="play-button"
        variant="primary"
        aria-label={p.playing ? "暂停" : "播放"}
        disabled={!p.queue.length || p.loading}
        onClick={() => void player.toggle()}
      >
        {p.playing ? (
          <Pause size={20} fill="currentColor" />
        ) : (
          <Play size={20} fill="currentColor" />
        )}
      </Button>
      <IconButton
        label="下一首"
        disabled={!p.queue.length}
        onClick={() => void player.next()}
      >
        <SkipForward size={21} fill="currentColor" />
      </IconButton>
      <IconButton
        label={`循环：${aura.prefs.repeat}`}
        className={aura.prefs.repeat !== "off" ? "active" : ""}
        onClick={() =>
          void aura.preferences({
            repeat:
              aura.prefs.repeat === "off"
                ? "all"
                : aura.prefs.repeat === "all"
                  ? "one"
                  : "off",
          })
        }
      >
        {aura.prefs.repeat === "one" ? (
          <Repeat1 size={18} />
        ) : (
          <Repeat size={18} />
        )}
      </IconButton>
    </div>
  )
}
export function Timeline() {
  const p = usePlayer()
  return (
    <div
      className="timeline"
      style={
        {
          "--seek-fill": `${
            p.duration
              ? Math.max(0, Math.min(100, (p.position / p.duration) * 100))
              : 0
          }%`,
        } as React.CSSProperties
      }
    >
      <span>{formatTime(p.position)}</span>
      <Slider
        label="调整播放进度"
        min={0}
        max={p.duration || 1}
        step={0.1}
        value={Math.min(p.position, p.duration || 1)}
        disabled={!p.duration}
        onChange={(e) => player.seek(Number(e.target.value))}
      />
      <span>{formatTime(p.duration)}</span>
    </div>
  )
}
export default function MiniPlayer({
  onExpand,
  onQueue,
  onSound,
}: {
  onExpand: () => void
  onQueue: () => void
  onSound: () => void
}) {
  const p = usePlayer(),
    aura = useAura(),
    track = aura.tracks.find((t) => t.id === p.queue[p.index]?.trackId)
  return (
    <footer
      className={`mini-player ${p.playing ? "is-playing" : ""}`}
      style={
        {
          "--playback-progress": `${
            p.duration ? (p.position / p.duration) * 100 : 0
          }%`,
        } as React.CSSProperties
      }
    >
      <div className="mini-track">
        <Button
          variant="ghost"
          className="art-button"
          onClick={onExpand}
          aria-label="打开正在播放"
        >
          <Artwork id={track?.id} />
        </Button>
        <Button
          variant="ghost"
          className="truncate mini-info"
          onClick={onExpand}
          aria-label="打开正在播放"
        >
          <strong>{track?.title || "还没有正在播放的歌曲。"}</strong>
          <span>{track?.artist || "下一首挚爱曲目正等着你。"}</span>
        </Button>
        {track && (
          <IconButton
            label={track.favorite ? "取消收藏" : "收藏曲目"}
            className={track.favorite ? "active" : ""}
            onClick={() => void aura.favorite(track)}
          >
            <Heart size={17} fill={track.favorite ? "currentColor" : "none"} />
          </IconButton>
        )}
      </div>
      <div className="mini-controls">
        <Transport />
        <Timeline />
      </div>
      <div className="mini-tools">
        <span
          className={`player-signal ${p.playing ? "playing" : ""}`}
          aria-label={p.playing ? "播放中" : "已暂停"}
        >
          <span />
          <span />
          <span />
          <span />
        </span>
        <IconButton
          label={aura.prefs.muted ? "取消静音" : "静音"}
          onClick={() => void aura.preferences({ muted: !aura.prefs.muted })}
        >
          {aura.prefs.muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </IconButton>
        <Slider
          label="音量"
          min={0}
          max={1}
          step={0.01}
          value={aura.prefs.volume}
          onChange={(e) =>
            void aura.preferences({ volume: Number(e.target.value) })
          }
        />
        <span className="tool-divider" />
        <SleepTimer compact />
        <IconButton label="打开队列" onClick={onQueue}>
          <ListMusic size={20} />
        </IconButton>
        <IconButton label="音效工作室" onClick={onSound}>
          <SlidersHorizontal size={19} />
        </IconButton>
        <IconButton label="展开播放器" onClick={onExpand}>
          <Maximize2 size={17} />
        </IconButton>
      </div>
    </footer>
  )
}
export function NowPlaying({
  open,
  onClose,
  onQueue,
  onSound,
}: {
  open: boolean
  onClose: () => void
  onQueue: () => void
  onSound: () => void
}) {
  const aura = useAura(),
    p = usePlayer(),
    track = aura.tracks.find((t) => t.id === p.queue[p.index]?.trackId)
  const mode = aura.prefs.mode
  const [guide, setGuide] = useState(false)
  const canvas = { ...canvasDefaults, ...aura.prefs.canvas }
  const setCanvas = (patch: Partial<typeof canvas>) =>
    void aura.preferences({ canvas: { ...canvas, ...patch } })
  useLayoutEffect(() => {
    const mini = document
        .querySelector(".mini-player")
        ?.getBoundingClientRect(),
      root = document.documentElement.style,
      vw = window.innerWidth,
      vh = window.innerHeight
    if (!mini) return
    const width = vw <= 650 ? vw - 20 : Math.min(1080, vw - 64)
    root.setProperty(
      "--canvas-from-x",
      `${mini.left + mini.width / 2 - vw / 2}px`,
    )
    root.setProperty(
      "--canvas-from-y",
      `${mini.top + mini.height / 2 - vh / 2}px`,
    )
    root.setProperty(
      "--canvas-from-scale",
      String(Math.max(0.12, mini.width / width)),
    )
  }, [open])
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="聆听画布"
      description="一首歌，一个全然不同的地方。"
      className="listening-modal"
      swipeToClose
    >
      <div className="expanded-player">
        <div className="expanded-visual">
          <div className="expanded-status">
            <span className="pill">
              <span className="status-dot" />
              {p.playing ? "正在播放" : "聆听室"}
            </span>
            <span className="room-edition">AURA / 个人专属音频</span>
          </div>
          <ListeningVisual large />
          <div className="expanded-mode-label">
            <span>{canvasModes.find((m) => m.mode === mode)?.name}</span>
            <p>{canvasModes.find((m) => m.mode === mode)?.detail}</p>
          </div>
        </div>
        <div className="expanded-controls">
          <details className="canvas-customize">
            <summary>自定义这个画布</summary>
            <label>
              <span>强度</span>
              <Slider
                label="画布强度"
                min={0.1}
                max={1}
                step={0.05}
                value={canvas.intensity}
                onChange={(e) =>
                  setCanvas({ intensity: Number(e.target.value) })
                }
              />
            </label>
            <label>
              <span>速度</span>
              <Slider
                label="画布速度"
                min={0.25}
                max={2.5}
                step={0.05}
                value={canvas.speed}
                onChange={(e) => setCanvas({ speed: Number(e.target.value) })}
              />
            </label>
            <label>
              <span>配色</span>
              <Select
                aria-label="画布配色"
                value={canvas.palette}
                onValueChange={(value) =>
                  setCanvas({ palette: value as CanvasPalette })
                }
              >
                <option value="theme">主题配色</option>
                <option value="cover">取自封面</option>
                <option value="rainbow">彩虹</option>
              </Select>
            </label>
            <label className="canvas-check">
              <Field
                type="checkbox"
                checked={canvas.showLabels}
                onChange={(e) => setCanvas({ showLabels: e.target.checked })}
              />
              <span>显示文字与标签</span>
            </label>
            <Button
              variant="ghost"
              onClick={() => void aura.preferences({ canvas: canvasDefaults })}
            >
              重置画布样式
            </Button>
          </details>
          <div className="now-title">
            <span className="eyebrow">{track?.album || "你的专属原声"}</span>
            <Heading>{track?.title || "世界可以先等等。"}</Heading>
            <p className="muted">
              {track
                ? `${track.artist} · ${track.album}`
                : "先把音乐加入曲库，然后安心落座。"}
            </p>
          </div>
          <div className="canvas-track-meta">
            <span>
              <span className="status-dot" />
              {p.playing ? "正在播放本机音频" : "本机音频"}
            </span>
            <span>
              {p.duration ? formatTime(p.duration) : "—"} / {mode.toUpperCase()}
            </span>
          </div>
          <Timeline />
          <Transport large />
          <div className="canvas-tools">
            <SleepTimer compact />
            <IconButton
              label={aura.prefs.muted ? "取消静音" : "静音"}
              onClick={() =>
                void aura.preferences({ muted: !aura.prefs.muted })
              }
            >
              {aura.prefs.muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </IconButton>
            <Slider
              label="聆听画布音量"
              min={0}
              max={1}
              step={0.01}
              value={aura.prefs.volume}
              onChange={(e) =>
                void aura.preferences({ volume: Number(e.target.value) })
              }
            />
            <Button variant="ghost" onClick={onQueue}>
              <ListMusic size={18} />
              队列
            </Button>
            <Button variant="ghost" onClick={onSound}>
              <SlidersHorizontal size={18} />
              音效
            </Button>
          </div>

          {p.error && (
            <p role="alert" className="error-text">
              {p.error}
            </p>
          )}
          <div className="expanded-footer">
            <Heart size={14} />
            <span>没有打扰，没有算法，只有你。</span>
          </div>
        </div>
      </div>
      <CanvasPicker onGuide={() => setGuide(true)} />
      <Guide open={guide} onClose={() => setGuide(false)} />
    </Modal>
  )
}
export function QueuePanel({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const aura = useAura(),
    p = usePlayer()
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="你的队列"
      description="队列会保留下来，回来时总是从暂停处继续。"
    >
      {!p.queue.length && (
        <div className="empty-small">
          <ListMusic size={40} />
          <Heading>队列里还空着。</Heading>
          <p className="muted">从曲库播放，或将曲目加入队列。</p>
        </div>
      )}
      <div className="queue-list">
        {p.queue.map((entry, i) => {
          const track = aura.tracks.find((t) => t.id === entry.trackId)
          return (
            <div
              className={`queue-row ${i === p.index ? "current" : ""}`}
              key={entry.id}
            >
              <span className="muted">
                {i === p.index ? <Music2 size={16} /> : i + 1}
              </span>
              <Artwork id={track?.id} />
              <Button
                variant="ghost"
                className="queue-title"
                onClick={() => void player.select(i, true)}
              >
                <strong>{track?.title || "曲目不可用"}</strong>
                <span>{track?.artist || "请在曲库中重新关联"}</span>
              </Button>
              <div className="row-actions">
                <IconButton
                  label="上移"
                  disabled={i <= p.index + 1}
                  onClick={() => player.move(i, -1)}
                >
                  <ArrowUp size={16} />
                </IconButton>
                <IconButton
                  label="下移"
                  disabled={i <= p.index || i === p.queue.length - 1}
                  onClick={() => player.move(i, 1)}
                >
                  <ArrowDown size={16} />
                </IconButton>
                <IconButton
                  label="从队列移除"
                  onClick={() => player.removeEntry(entry.id)}
                >
                  <X size={16} />
                </IconButton>
              </div>
            </div>
          )
        })}
      </div>
    </Modal>
  )
}
