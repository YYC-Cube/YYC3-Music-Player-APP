/** Home page: current track, recent and top music. Copyright (c) 2026 Develofer2. MIT License. */
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Disc3,
  Heart,
  Headphones,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import { Artwork, Button, Heading, IconButton } from "../components/ui"
import { formatTime } from "../components/Listening"
import ListeningVisual, { canvasModes } from "../components/ListeningVisual"
import { useAura, usePlayer } from "../state"
import { player } from "../playback"
import type { Track } from "../models"
import TrackList from "../components/TrackList"
export default function Home({
  navigate,
  onImport,
  onRelink,
  onExpand,
}: {
  navigate: (page: string) => void
  onImport: () => void
  onRelink: (track: Track) => void
  onExpand: () => void
}) {
  const aura = useAura(),
    p = usePlayer()
  const recent = [...aura.tracks].sort((a, b) => b.added - a.added).slice(0, 4)
  const track = aura.tracks.find((t) => t.id === p.queue[p.index]?.trackId)
  const totalSeconds = aura.events.reduce((sum, e) => sum + e.seconds, 0)
  const hour = new Date().getHours(),
    greeting =
      hour < 12 ? "早上好" : hour < 18 ? "下午好" : "晚上好"
  const mode = canvasModes.find((m) => m.mode === aura.prefs.mode)!
  return (
    <div className="page home-page">
      <div className="section-heading room-heading">
        <div>
          <Heading level={1}>
            你的聆听空间
            <span className="heading-star">
              <Sparkles size={23} strokeWidth={1.3} />
            </span>
          </Heading>
          <p className="muted">{greeting}，放点好听的吧。</p>
        </div>
        <Button className="room-import" onClick={onImport}>
          <Plus size={17} />
          导入音乐
        </Button>
      </div>
      <div className="room-grid">
        <section className="sound-room">
          <div className="room-hero">
            <div className="room-copy">
              <Heading level={2}>
                声音开启。
                <br />
                <span>世界静音。</span>
              </Heading>
              <p>你的音乐，由你做主。</p>
              <div className="hero-actions">
                <Button
                  variant="primary"
                  onClick={
                    aura.tracks.length
                      ? () => {
                          void player.start(aura.tracks.map((t) => t.id))
                          onExpand()
                        }
                      : onImport
                  }
                >
                  {aura.tracks.length ? (
                    <Headphones size={18} />
                  ) : (
                    <Plus size={18} />
                  )}
                  {aura.tracks.length ? "开始聆听" : "导入你的音乐"}
                  <ArrowUpRight size={17} />
                </Button>
              </div>
            </div>
            <div className="room-deck">
              <ListeningVisual />
              <div className="deck-info">
                <span className="deck-mode">{mode.name.toUpperCase()}</span>
                <span>
                  {track ? formatTime(p.position) : "00:00"}
                  <small> / {track ? formatTime(p.duration) : "00:00"}</small>
                </span>
              </div>
            </div>
          </div>
          <div className="room-bottom">
            <div className="deck-track">
              <span className={`deck-status ${p.playing ? "playing" : ""}`}>
                <AudioLines size={18} />
              </span>
              <div>
                <strong>{track?.title || "随时等你开场"}</strong>
                <span>
                  {track?.artist || "添加你的音乐，打造属于你的空间。"}
                </span>
              </div>
            </div>
            <Button variant="ghost" className="canvas-link" onClick={onExpand}>
              打开聆听画布
              <ArrowUpRight size={15} />
            </Button>
          </div>
        </section>
        <aside className="room-rail">
          <section className="session-panel">
            <div className="section-heading">
              <span className="eyebrow">你的收藏</span>
            </div>
            <div className="session-numbers">
              <div>
                <strong>{aura.tracks.length}</strong>
                <span>首曲目</span>
              </div>
              <div>
                <strong>{aura.playlists.length}</strong>
                <span>个播放列表</span>
              </div>
              <div>
                <strong>{Math.floor(totalSeconds / 60)}</strong>
                <span>分钟播放时长</span>
              </div>
            </div>
          </section>
        </aside>
      </div>
      <div className="collection-grid">
        <section className="library-panel">
          <div className="section-heading">
            <div>
              <Heading level={2}>
                {recent.length
                  ? "收藏里的新面孔"
                  : "给你的音乐留一点空间"}
              </Heading>
            </div>
            <Button variant="ghost" onClick={() => navigate("library")}>
              你的媒体库
              <ArrowUpRight size={16} />
            </Button>
          </div>
          {recent.length ? (
            <TrackList tracks={recent} onRelink={onRelink} />
          ) : (
            <Button
              variant="ghost"
              className="collection-drop"
              onClick={onImport}
            >
              <div className="stacked-covers" aria-hidden="true">
                <div />
                <div />
                <div>
                  <AudioLines size={30} />
                </div>
              </div>
              <div>
                <strong>把你最爱的音乐带来。</strong>
                <p>
                  导入 MP3、FLAC、WAV 等格式。
                  <br />
                  保存在本地，绝不上传。
                </p>
                <span>
                  选择你的文件
                  <ArrowRight size={14} />
                </span>
              </div>
              <span className="drop-plus">
                <Plus size={24} strokeWidth={1.2} />
              </span>
            </Button>
          )}
        </section>
        <section className="playlist-panel">
          <div className="section-heading">
            <div>
              <Heading level={2}>为某一种心情</Heading>
            </div>
            <IconButton
              label="创建播放列表"
              onClick={() => navigate("playlists")}
            >
              <Plus size={19} />
            </IconButton>
          </div>
          {aura.playlists.length ? (
            aura.playlists.slice(0, 2).map((list) => (
              <Button
                variant="ghost"
                className="playlist-mini"
                key={list.id}
                onClick={() => navigate(`playlist/${list.id}`)}
              >
                <Artwork id={list.coverId || list.tracks[0]} />
                <span>
                  <strong>{list.name}</strong>
                  <small>{list.tracks.length} 首曲目</small>
                </span>
                <ArrowUpRight size={16} />
              </Button>
            ))
          ) : (
            <div className="playlist-start">
              <div className="mixtape" aria-hidden="true">
                <div className="tape-label">
                  <span>AURA / A 面</span>
                  <Heart size={14} />
                </div>
                <div className="tape-reels">
                  <span />
                  <div />
                  <span />
                </div>
                <div className="tape-bottom" />
              </div>
              <p>
                长途兜风，深夜电台。
                <br />
                你的第一张合辑会是什么声音？
              </p>
              <Button variant="ghost" onClick={() => navigate("playlists")}>
                做一个播放列表
                <ArrowRight size={15} />
              </Button>
            </div>
          )}
        </section>
      </div>
      {!!aura.tracks.length && (
        <section>
          <div className="section-heading">
            <Heading>与你同频</Heading>
          </div>
          <div className="quick-mixes">
            {[
              {
                name: "你的最爱",
                icon: Heart,
                tracks: aura.tracks.filter((t) => t.favorite),
              },
              {
                name: "最常播放",
                icon: Headphones,
                tracks: [...aura.tracks]
                  .filter((t) => t.plays)
                  .sort((a, b) => b.plays - a.plays),
              },
              { name: "新发现", icon: Disc3, tracks: recent },
            ].map((m) => (
              <Button
                key={m.name}
                onClick={() => void player.start(m.tracks.map((t) => t.id))}
                disabled={!m.tracks.length}
              >
                <m.icon size={18} />
                {m.name}
                <span className="muted">{m.tracks.length} 首曲目</span>
              </Button>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
