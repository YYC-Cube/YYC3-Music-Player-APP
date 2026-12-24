/** Track list/grid with play, favorite, queue, playlist and edit actions. Copyright (c) 2026 Develofer2. MIT License. */
import { useEffect, useState } from "react"
import {
  Heart,
  Play,
  Plus,
  MoreHorizontal,
  Link2,
  Trash2,
  ListPlus,
  ArrowUp,
  ArrowDown,
  X,
  Pencil,
  Download,
  HardDrive,
} from "lucide-react"
import {
  Artwork,
  Button,
  Field,
  Heading,
  IconButton,
  Modal,
  Select,
} from "./ui"
import { useMoYu, usePlayer } from "../state"
import { player } from "../playback"
import { isSafeImage } from "../security"
import { formatTime } from "./Listening"
import type { Playlist, Track } from "../models"
import { canRemoveOfflineCopy, trackAvailability } from "../storage"
export default function TrackList({
  tracks,
  onRelink,
  grid = false,
  playlist,
}: {
  tracks: Track[]
  onRelink: (track: Track) => void
  grid?: boolean
  playlist?: Playlist
}) {
  const moyu = useMoYu(),
    p = usePlayer()
  const [editing, setEditing] = useState<Track>(),
    [draft, setDraft] = useState({
      title: "",
      artist: "",
      album: "",
      genres: "",
      moodTags: "",
    }),
    [art, setArt] = useState<Blob | null | undefined>(),
    [artPreview, setArtPreview] = useState<string>()
  function openEdit(t: Track) {
    setDraft({
      title: t.title,
      artist: t.artist,
      album: t.album,
      genres: (t.genres || []).join(", "),
      moodTags: (t.moodTags || []).join(", "),
    })
    setArt(undefined)
    setArtPreview(undefined)
    setEditing(t)
  }
  const [menu, setMenu] = useState<Track>(),
    [playlistId, setPlaylistId] = useState(""),
    [availability, setAvailability] = useState<
      "stored" | "original" | "permission-required" | "missing"
    >(),
    [canRemoveCopy, setCanRemoveCopy] = useState(false)
  useEffect(() => {
    if (!menu) {
      setAvailability(undefined)
      setCanRemoveCopy(false)
      return
    }
    void Promise.all([
      trackAvailability(menu.id),
      canRemoveOfflineCopy(menu.id),
    ]).then(([nextAvailability, removable]) => {
      setAvailability(nextAvailability)
      setCanRemoveCopy(removable)
    })
  }, [menu])
  async function move(index: number, direction: number) {
    if (
      !playlist ||
      index + direction < 0 ||
      index + direction >= playlist.tracks.length
    )
      return
    const ids = [...playlist.tracks]
    ;[ids[index], ids[index + direction]] = [ids[index + direction], ids[index]]
    await moyu.playlist({ ...playlist, tracks: ids })
  }
  return (
    <>
      <div className={grid ? "track-grid" : "track-list"}>
        {!grid && (
          <div className={`track-header ${playlist ? "playlist-track" : ""}`}>
            <span>#</span>
            <span>曲目</span>
            <span>专辑</span>
            <span>时长</span>
            <span />
          </div>
        )}
        {tracks.map((track, i) => (
          <div
            className={`track-row ${playlist ? "playlist-track" : ""} ${
              p.queue[p.index]?.trackId === track.id ? "current" : ""
            }`}
            key={`${track.id}-${i}`}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest(".row-actions, button, a"))
                return
              void player.start(
                tracks.map((t) => t.id),
                i,
              )
            }}
          >
            <Button
              className="track-play"
              variant="ghost"
              aria-label={`播放 ${track.title}`}
              onClick={() =>
                void player.start(
                  tracks.map((t) => t.id),
                  i,
                )
              }
            >
              <span className="track-number">{i + 1}</span>
              <Play size={16} fill="currentColor" />
            </Button>
            <div className="track-info">
              <Artwork id={track.id} title={track.title} />
              <Button
                variant="ghost"
                className="track-title"
                onClick={() =>
                  void player.start(
                    tracks.map((t) => t.id),
                    i,
                  )
                }
              >
                <strong>{track.title}</strong>
                <span>{track.missing ? "需要重新关联" : track.artist}</span>
              </Button>
            </div>
            <span className="track-album muted">{track.album}</span>
            <span className="track-time muted">
              {formatTime(track.duration)}
            </span>
            <div className="row-actions">
              <IconButton
                label={`收藏 ${track.title}`}
                className={track.favorite ? "active" : ""}
                onClick={() => void moyu.favorite(track)}
              >
                <Heart
                  size={16}
                  fill={track.favorite ? "currentColor" : "none"}
                />
              </IconButton>
              <IconButton
                label={`${track.title} 的更多操作`}
                onClick={() => {
                  setMenu(track)
                  setPlaylistId(moyu.playlists[0]?.id || "")
                }}
              >
                <MoreHorizontal size={18} />
              </IconButton>
              {playlist && (
                <>
                  <IconButton
                    label="上移曲目"
                    onClick={() => void move(i, -1)}
                    disabled={!i}
                  >
                    <ArrowUp size={15} />
                  </IconButton>
                  <IconButton
                    label="下移曲目"
                    onClick={() => void move(i, 1)}
                    disabled={i === tracks.length - 1}
                  >
                    <ArrowDown size={15} />
                  </IconButton>
                  <IconButton
                    label="从播放列表移除"
                    onClick={() =>
                      void moyu.playlist({
                        ...playlist,
                        tracks: playlist.tracks.filter(
                          (_, index) => index !== i,
                        ),
                      })
                    }
                  >
                    <X size={15} />
                  </IconButton>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
      <Modal
        open={!!menu}
        onClose={() => setMenu(undefined)}
        title={menu?.title || "曲目选项"}
        description={menu ? `${menu.artist} · ${menu.album}` : undefined}
      >
        {menu && (
          <div className="track-menu">
            <Button
              onClick={() => {
                player.add(menu.id)
                moyu.notify("已加入队列")
                setMenu(undefined)
              }}
            >
              <Plus size={17} />
              加入队列
            </Button>
            <Button
              onClick={() => {
                player.add(menu.id, true)
                moyu.notify("即将播放")
                setMenu(undefined)
              }}
            >
              <ListPlus size={17} />
              下一首播放
            </Button>
            {!!moyu.playlists.length && (
              <div className="form-row">
                <Select
                  aria-label="播放列表"
                  value={playlistId}
                  onValueChange={setPlaylistId}
                >
                  {moyu.playlists.map((list) => (
                    <option value={list.id} key={list.id}>
                      {list.name}
                    </option>
                  ))}
                </Select>
                <Button
                  onClick={() => {
                    const list = moyu.playlists.find((t) => t.id === playlistId)
                    if (list)
                      void moyu.playlist({
                        ...list,
                        tracks: [...list.tracks, menu.id],
                      })
                    moyu.notify("已加入播放列表")
                    setMenu(undefined)
                  }}
                >
                  加入播放列表
                </Button>
              </div>
            )}
            <Button
              onClick={() => {
                openEdit(menu)
                setMenu(undefined)
              }}
            >
              <Pencil size={17} />
              编辑信息与封面
            </Button>
            {availability !== "stored" && availability !== "missing" && (
              <Button
                onClick={() => {
                  void moyu.saveTrackOffline(menu)
                  setMenu(undefined)
                }}
              >
                <Download size={17} />
                保存离线副本
              </Button>
            )}
            {availability === "stored" && canRemoveCopy && (
              <Button
                onClick={() => {
                  void moyu.removeTrackOffline(menu)
                  setMenu(undefined)
                }}
              >
                <HardDrive size={17} />
                移除离线副本
              </Button>
            )}
            <Button
              onClick={() => {
                onRelink(menu)
                setMenu(undefined)
              }}
            >
              <Link2 size={17} />
              重新关联音频文件
            </Button>
            <div className="info-line">
              <span>
                {menu.filename} · {(menu.size / 1024 / 1024).toFixed(1)} MB ·{" "}
                {menu.plays} 次有效播放
                {availability === "stored"
                  ? " · 已离线存储"
                  : availability === "original"
                    ? " · 使用原始文件"
                    : availability === "permission-required"
                      ? " · 需要文件权限"
                      : " · 音频缺失"}
              </span>
            </div>
            <Button
              variant="danger"
              onClick={() => {
                if (
                  window.confirm(
                    `移除“${menu.title}”及其应用内的音频副本？它将从播放列表和队列中移除。原始文件不受影响。`,
                  )
                ) {
                  void moyu.deleteTrack(menu)
                  setMenu(undefined)
                }
              }}
            >
              <Trash2 size={17} />
              从曲库移除
            </Button>
          </div>
        )}
      </Modal>
      <Modal
        open={!!editing}
        onClose={() => setEditing(undefined)}
        title="编辑曲目"
        description="更改只保存在你的曲库中，音频文件不会被修改。"
      >
        {editing && (
          <form
            className="edit-track"
            onSubmit={(e) => {
              e.preventDefault()
              void moyu.updateTrack(editing, draft, art)
              setEditing(undefined)
            }}
          >
            <div className="edit-art">
              {artPreview ? (
                <div className="artwork">
                  <img src={artPreview} alt="新封面预览" />
                </div>
              ) : (
                <Artwork
                  id={art === null ? undefined : editing.id}
                  title={editing.title}
                />
              )}
              <div className="edit-art-actions">
                <label className="button secondary">
                  选择图片
                  <Field
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (!f) return
                      if (!isSafeImage(f)) {
                        moyu.notify(
                          "封面必须是小于 5 MB 的 PNG、JPEG、WebP、GIF 或 AVIF 图片",
                        )
                        e.target.value = ""
                        return
                      }
                      setArt(f)
                      setArtPreview(URL.createObjectURL(f))
                    }}
                  />
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setArt(null)
                    setArtPreview(undefined)
                  }}
                >
                  移除封面
                </Button>
              </div>
            </div>
            <label>
              标题
              <Field
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                required
              />
            </label>
            <label>
              艺术家
              <Field
                value={draft.artist}
                onChange={(e) => setDraft({ ...draft, artist: e.target.value })}
              />
            </label>
            <label>
              专辑
              <Field
                value={draft.album}
                onChange={(e) => setDraft({ ...draft, album: e.target.value })}
              />
            </label>
            <label>
              流派
              <Field
                value={draft.genres}
                placeholder="氛围、爵士、电子"
                onChange={(e) => setDraft({ ...draft, genres: e.target.value })}
              />
            </label>
            <label>
              心情 / 场景标签
              <Field
                value={draft.moodTags}
                placeholder="专注、深夜、怀旧"
                onChange={(e) =>
                  setDraft({ ...draft, moodTags: e.target.value })
                }
              />
            </label>
            <div className="form-row">
              <Button type="submit" variant="primary">
                保存
              </Button>
              <Button type="button" onClick={() => setEditing(undefined)}>
                取消
              </Button>
            </div>
          </form>
        )}
      </Modal>
      {!tracks.length && (
        <div className="empty-small">
          <Heading>这里还没有曲目</Heading>
          <p className="muted">导入一些音乐，或换个搜索词试试。</p>
        </div>
      )}
    </>
  )
}
