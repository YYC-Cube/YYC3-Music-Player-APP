/** Library page: search, filter, sort and browse by track, album or artist. Copyright (c) 2026 Develofer2. MIT License. */
import { useMemo, useState } from "react"
import {
  Search,
  Plus,
  LayoutGrid,
  List,
  Play,
  Heart,
  ArrowLeft,
} from "lucide-react"
import {
  Artwork,
  Button,
  Field,
  Heading,
  IconButton,
  Select,
} from "../components/ui"
import TrackList from "../components/TrackList"
import { useAura } from "../state"
import { player } from "../playback"
import type { Track } from "../models"
export default function Library({
  onImport,
  onRelink,
  search,
  setSearch,
  navigate,
}: {
  onImport: () => void
  onRelink: (t: Track) => void
  search: string
  setSearch: (s: string) => void
  navigate: (page: string) => void
}) {
  const aura = useAura(),
    [tab, setTab] = useState("歌曲"),
    [filter, setFilter] = useState("all"),
    [sort, setSort] = useState(aura.prefs.librarySort || "added"),
    [grid, setGrid] = useState(aura.prefs.libraryView === "grid"),
    [group, setGroup] = useState<string>()
  const tracks = useMemo(() => {
    const found = aura.tracks.filter(
      (t) =>
        `${t.title} ${t.artist} ${t.album} ${t.filename}`
          .toLowerCase()
          .includes(search.toLowerCase()) &&
        (filter === "all" ||
          (filter === "favorites" && t.favorite) ||
          (filter === "unavailable" && t.missing) ||
          (filter === "recent" && Date.now() - t.added < 7 * 86400000)),
    )
    return found.sort((a, b) =>
      sort === "added"
        ? b.added - a.added
        : sort === "plays"
          ? b.plays - a.plays
          : sort === "duration"
            ? b.duration - a.duration
            : a[(sort as "title" | "artist" | "album")].localeCompare(
                b[(sort as "title" | "artist" | "album")],
              ),
    )
  }, [aura.tracks, search, filter, sort])
  const grouped = tab !== "歌曲" && !group
  const groups = [
    ...new Set(tracks.map((t) => (tab === "专辑" ? t.album : t.artist))),
  ]
  const displayed = group
    ? tracks.filter((t) => (tab === "专辑" ? t.album : t.artist) === group)
    : tracks
  return (
    <div className="page">
      <div className="section-heading page-intro">
        <div>
          <span className="eyebrow">私人珍藏</span>
          <Heading level={1}>
            你的媒体库<span className="accent">。</span>
          </Heading>
          <p className="muted">
            {aura.tracks.length} 首曲目。一个完全属于你的地方。
          </p>
        </div>
        <Button variant="primary" onClick={onImport}>
          <Plus size={18} />
          导入音乐
        </Button>
      </div>
      <div className="tabs">
        {["歌曲", "专辑", "歌手"].map((t) => (
          <Button
            key={t}
            variant="ghost"
            className={tab === t ? "selected" : ""}
            onClick={() => {
              setTab(t)
              setGroup(undefined)
            }}
          >
            {t}
          </Button>
        ))}
      </div>
      <div className="library-toolbar">
        <div className="search-field">
          <Search size={17} />
          <Field
            aria-label="搜索你的媒体库"
            placeholder="搜索你的媒体库"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          aria-label="筛选曲目"
          value={filter}
          onValueChange={setFilter}
        >
          <option value="all">全部曲目</option>
          <option value="favorites">最爱</option>
          <option value="recent">最近添加</option>
          <option value="unavailable">不可用</option>
        </Select>
        <Select
          aria-label="排序曲目"
          value={sort}
          onValueChange={(value) => {
            setSort(value)
            void aura.preferences({ librarySort: value })
          }}
        >
          <option value="added">最新优先</option>
          <option value="title">标题</option>
          <option value="artist">歌手</option>
          <option value="album">专辑</option>
          <option value="duration">时长</option>
          <option value="plays">播放最多</option>
        </Select>
        <IconButton
          label={grid ? "列表视图" : "网格视图"}
          onClick={() => {
            setGrid(!grid)
            void aura.preferences({ libraryView: grid ? "list" : "grid" })
          }}
        >
          {grid ? <List size={19} /> : <LayoutGrid size={19} />}
        </IconButton>
      </div>
      {!!search &&
        aura.playlists.some((p) =>
          p.name.toLowerCase().includes(search.toLowerCase()),
        ) && (
          <section className="chart-card">
            <Heading level={3}>匹配的播放列表</Heading>
            <div className="hero-actions">
              {aura.playlists
                .filter((p) =>
                  p.name.toLowerCase().includes(search.toLowerCase()),
                )
                .map((p) => (
                  <Button
                    key={p.id}
                    onClick={() => navigate(`playlist/${p.id}`)}
                  >
                    {p.name}
                    <span className="muted">{p.tracks.length} 首曲目</span>
                  </Button>
                ))}
            </div>
          </section>
        )}
      {group && (
        <div className="section-heading">
          <Button onClick={() => setGroup(undefined)}>
            <ArrowLeft size={17} />
            返回{tab}
          </Button>
          <Heading>{group}</Heading>
        </div>
      )}
      {!aura.tracks.length ? (
        <div className="library-empty">
          <div className="empty-art">
            <Artwork />
            <div className="empty-art-back">
              <Artwork />
            </div>
          </div>
          <Heading>你的收藏从这里开始。</Heading>
          <p className="muted">
            老朋友般的最爱，新发现的宝藏，还有那首单曲循环的曲子。
            <br />
            全都带过来吧。这里装得下每一个你。
          </p>
          <Button variant="primary" onClick={onImport}>
            <Plus size={17} />
            导入第一批曲目
          </Button>
          <p className="small-label">保存在此浏览器 · 绝不上传</p>
        </div>
      ) : grouped ? (
        <div className="track-grid">
          {groups.map((name) => {
            const list = tracks.filter(
              (t) => (tab === "专辑" ? t.album : t.artist) === name,
            )
            return (
              <Button
                variant="ghost"
                className="group-card"
                key={name}
                onClick={() => setGroup(name)}
              >
                <Artwork id={list[0]?.id} />
                <Heading level={3}>{name}</Heading>
                <span className="muted">{list.length} 首曲目</span>
              </Button>
            )
          })}
        </div>
      ) : (
        <>
          <div className="section-heading">
            <span className="muted">{displayed.length} 首曲目</span>
            <Button
              disabled={!displayed.length}
              onClick={() => void player.start(displayed.map((t) => t.id))}
            >
              <Play size={16} fill="currentColor" />
              全部播放
            </Button>
          </div>
          <TrackList tracks={displayed} onRelink={onRelink} grid={grid} />
        </>
      )}
      {!!aura.tracks.length && !tracks.length && (
        <Button
          onClick={() => {
            setSearch("")
            setFilter("all")
          }}
        >
          清除搜索和筛选
        </Button>
      )}
    </div>
  )
}
