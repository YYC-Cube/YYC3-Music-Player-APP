/** Playlist creation, editing and ordering. Copyright (c) 2026 Develofer2. MIT License. */
import { useState } from "react"
import {
  Plus,
  Play,
  Pencil,
  Copy,
  Trash2,
  ArrowLeft,
  ListMusic,
} from "lucide-react"
import { Artwork, Button, Field, Heading, Modal } from "../components/ui"
import { useAura } from "../state"
import type { Playlist, Track } from "../models"
import { player } from "../playback"
import TrackList from "../components/TrackList"
import { database, storageMessage } from "../storage"
export default function Playlists({
  id,
  navigate,
  onRelink,
}: {
  id?: string
  navigate: (page: string) => void
  onRelink: (track: Track) => void
}) {
  const aura = useAura(),
    selected = aura.playlists.find((p) => p.id === id)
  const [editor, setEditor] = useState(false),
    [editing, setEditing] = useState<Playlist>(),
    [name, setName] = useState(""),
    [description, setDescription] = useState(""),
    [addTracks, setAddTracks] = useState(false),
    [query, setQuery] = useState("")
  function edit(list?: Playlist) {
    setEditing(list)
    setName(list?.name || "")
    setDescription(list?.description || "")
    setEditor(true)
  }
  async function save() {
    if (!name.trim()) return
    const list = editing
      ? { ...editing, name: name.trim(), description }
      : {
          id: crypto.randomUUID(),
          name: name.trim(),
          description,
          tracks: [],
          created: Date.now(),
        }
    await aura.playlist(list)
    setEditor(false)
    navigate(`playlist/${list.id}`)
  }
  async function cover(file?: File) {
    if (!file || !selected) return
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      aura.notify("请选择小于 5 MB 的图片。")
      return
    }
    try {
      const id = selected.coverId || `cover-${selected.id}`
      await (await database()).put("artwork", file, id)
      await aura.playlist({ ...selected, coverId: id })
    } catch (e) {
      aura.notify(storageMessage(e))
    }
  }
  return (
    <div className="page">
      {selected ? (
        <>
          <Button variant="ghost" onClick={() => navigate("playlists")}>
            <ArrowLeft size={17} />
            全部播放列表
          </Button>
          <div className="playlist-hero">
            <Artwork id={selected.coverId || selected.tracks[0]} />
            <div>
              <span className="eyebrow">由你创建</span>
              <Heading level={1}>{selected.name}</Heading>
              <p className="muted">
                {selected.description ||
                  "为属于你的那种时刻配乐。"}
              </p>
              <p className="muted">{selected.tracks.length} 首曲目</p>
              <div className="hero-actions">
                <Button
                  variant="primary"
                  disabled={!selected.tracks.length}
                  onClick={() => void player.start(selected.tracks)}
                >
                  <Play size={18} fill="currentColor" />
                  播放列表
                </Button>
                <Button onClick={() => setAddTracks(true)}>
                  <Plus size={17} />
                  添加曲目
                </Button>
              </div>
            </div>
          </div>
          <div className="playlist-actions">
            <Button variant="ghost" onClick={() => edit(selected)}>
              <Pencil size={16} />
              编辑详情
            </Button>
            <Button
              variant="ghost"
              onClick={() =>
                void aura.playlist({
                  ...selected,
                  id: crypto.randomUUID(),
                  name: `${selected.name}（副本）`,
                  created: Date.now(),
                })
              }
            >
              <Copy size={16} />
              创建副本
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                if (
                  confirm(
                    "删除这个播放列表？你的音频文件仍会保留在媒体库中。",
                  )
                ) {
                  void aura.deletePlaylist(selected.id)
                  navigate("playlists")
                }
              }}
            >
              <Trash2 size={16} />
              删除播放列表
            </Button>
          </div>
          <label className="button secondary cover-picker">
            <Pencil size={16} />
            选择本地封面
            <Field
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                void cover(e.target.files?.[0])
                e.target.value = ""
              }}
            />
          </label>
          <TrackList
            tracks={selected.tracks
              .map((id) => aura.tracks.find((t) => t.id === id))
              .filter((t): t is Track => !!t)}
            onRelink={onRelink}
            playlist={selected}
          />
        </>
      ) : (
        <>
          <div className="section-heading page-intro">
            <div>
              <span className="eyebrow">你人生的原声带</span>
              <Heading level={1}>
                由你创建<span className="accent">。</span>
              </Heading>
              <p className="muted">
                为每一种心情、每一段回忆，以及其间的一切。
              </p>
            </div>
            <Button variant="primary" onClick={() => edit()}>
              <Plus size={18} />
              新建播放列表
            </Button>
          </div>
          {!aura.playlists.length ? (
            <div className="library-empty">
              <div className="dashed-icon">
                <ListMusic size={38} />
              </div>
              <Heading>一种心情，用曲目表达。</Heading>
              <p className="muted">
                深夜兜风，周日慵懒的清晨。
                <br />
                你的第一个播放列表会是什么声音？
              </p>
              <Button variant="primary" onClick={() => edit()}>
                <Plus size={17} />
                创建播放列表
              </Button>
            </div>
          ) : (
            <div className="playlist-grid">
              {aura.playlists.map((p) => (
                <Button
                  className="group-card"
                  variant="ghost"
                  key={p.id}
                  onClick={() => navigate(`playlist/${p.id}`)}
                >
                  <Artwork id={p.coverId || p.tracks[0]} />
                  <Heading level={3}>{p.name}</Heading>
                  <span className="muted">{p.tracks.length} 首曲目</span>
                </Button>
              ))}
            </div>
          )}
        </>
      )}
      <Modal
        open={editor}
        onClose={() => setEditor(false)}
        title={editing ? "编辑播放列表" : "开启一段新原声"}
        description="为你的收藏添一点个性。"
      >
        <form
          className="form-stack"
          onSubmit={(e) => {
            e.preventDefault()
            void save()
          }}
        >
          <label>
            名称
            <Field
              autoFocus
              required
              maxLength={100}
              placeholder="例如：加班后的深夜"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            描述（可选）
            <Field
              maxLength={2000}
              placeholder="描绘一下场景……"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          <Button variant="primary" type="submit">
            保存播放列表
          </Button>
        </form>
      </Modal>
      <Modal
        open={addTracks}
        onClose={() => setAddTracks(false)}
        title="找到合适的曲目"
        description="从已保存的媒体库中添加。"
      >
        <Field
          aria-label="搜索要添加的曲目"
          placeholder="搜索曲目……"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="add-track-list">
          {aura.tracks
            .filter((t) =>
              `${t.title} ${t.artist}`
                .toLowerCase()
                .includes(query.toLowerCase()),
            )
            .map((t) => (
              <div className="playlist-mini" key={t.id}>
                <Artwork id={t.id} />
                <span>
                  <strong>{t.title}</strong>
                  <small>{t.artist}</small>
                </span>
                <Button
                  onClick={() => {
                    if (selected)
                      void aura.playlist({
                        ...selected,
                        tracks: [...selected.tracks, t.id],
                      })
                    aura.notify(`已添加“${t.title}”`)
                  }}
                >
                  <Plus size={16} />
                  添加
                </Button>
              </div>
            ))}
        </div>
        {!aura.tracks.length && (
          <p className="muted">请先往媒体库里导入音乐。</p>
        )}
      </Modal>
    </div>
  )
}
