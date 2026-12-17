/** Listening statistics page. Copyright (c) 2026 Develofer2. MIT License. */
import { useState } from "react"
import { Headphones, Music2, Play, Clock3 } from "lucide-react"
import { Artwork, Button, Heading, Select } from "../components/ui"
import { useAura } from "../state"
import { player } from "../playback"
import { localDay } from "../statistics"
export default function Stats() {
  const aura = useAura(),
    [windowDays, setWindowDays] = useState(0),
    [groupBy, setGroupBy] = useState("tracks")
  const events = aura.events.filter(
    (e) =>
      !windowDays ||
      (e.qualifiedAt ?? e.started) > Date.now() - windowDays * 86400000,
  )
  const seconds = events.reduce((sum, e) => sum + e.seconds, 0),
    plays = events.filter((e) => e.qualified).length
  const rankings = new Map<string, {
    name: string
    id: string
    count: number
    artist: string
  }>()
  for (const event of events.filter((e) => e.qualified)) {
    const t = aura.tracks.find((t) => t.id === event.trackId)
    if (!t) continue
    const key =
      groupBy === "artists" ? t.artist : groupBy === "albums" ? t.album : t.id
    const entry = rankings.get(key) || {
      name:
        groupBy === "artists"
          ? t.artist
          : groupBy === "albums"
            ? t.album
            : t.title,
      artist: t.artist,
      id: t.id,
      count: 0,
    }
    entry.count++
    rankings.set(key, entry)
  }
  const top = [...rankings.values()].sort((a, b) => b.count - a.count)
  const days = Array.from({ length: 14 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - 13 + i)
    date.setHours(0, 0, 0, 0)
    const next = new Date(date)
    next.setDate(date.getDate() + 1)
    const value = aura.events.reduce(
      (sum, e) =>
        sum +
        (e.daily
          ? e.daily[localDay(date.getTime())] || 0
          : e.started >= date.getTime() && e.started < next.getTime()
            ? e.seconds
            : 0) /
          60,
      0,
    )
    return { date, value }
  })
  const max = Math.max(1, ...days.map((d) => d.value))
  return (
    <div className="page">
      <div className="section-heading page-intro">
        <div>
          <span className="eyebrow">你每一天的声音</span>
          <Heading level={1}>
            你的聆听故事<span className="accent">。</span>
          </Heading>
          <p className="muted">
            不是算法眼中的你，只是你真正喜欢的音乐。
          </p>
        </div>
        <Select
          aria-label="统计周期"
          value={windowDays}
          onValueChange={(value) => setWindowDays(Number(value))}
        >
          <option value={0}>全部时间</option>
          <option value={7}>最近 7 天</option>
          <option value={30}>最近 30 天</option>
        </Select>
      </div>
      <div className="snapshot-grid">
        {[
          {
            icon: Clock3,
            value: `${Math.floor(seconds / 60)} 分钟`,
            label: "聆听时长",
          },
          { icon: Headphones, value: plays, label: "有效播放" },
          {
            icon: Music2,
            value: new Set(
              events.filter((e) => e.qualified).map((e) => e.trackId),
            ).size,
            label: "听过的曲目",
          },
        ].map((item) => (
          <div className="snapshot" key={item.label}>
            <div className="snapshot-icon">
              <item.icon size={21} />
            </div>
            <div>
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </div>
          </div>
        ))}
      </div>
      {!aura.events.some((e) => e.seconds > 0) && (
        <div className="info-line">
          <Headphones size={20} />
          <p>
            每个故事都从第一次播放开始。听听你的音乐，数据就会在这里慢慢生长——绝不会用示例数字填充。
          </p>
        </div>
      )}
      <section className="chart-card">
        <div className="section-heading">
          <div>
            <Heading>你的节奏</Heading>
            <p className="muted">聆听分钟数 · 最近 14 天</p>
          </div>
        </div>
        <div className="activity-chart">
          {days.map((d) => (
            <div className="chart-column" key={d.date.getTime()}>
              <span className="chart-value">
                {d.value ? `${Math.round(d.value)} 分` : ""}
              </span>
              <div
                className="chart-bar"
                style={{ height: `${Math.max(1, (d.value / max) * 100)}%` }}
                title={`${d.date.toLocaleDateString()}：${d.value.toFixed(1)} 分钟`}
              />
              <small>{d.date.getDate()}</small>
            </div>
          ))}
        </div>
      </section>
      <section className="chart-card">
        <div className="section-heading">
          <Heading>最常播放</Heading>
          <Select
            aria-label="排行榜分组"
            value={groupBy}
            onValueChange={setGroupBy}
          >
            <option value="tracks">曲目</option>
            <option value="artists">歌手</option>
            <option value="albums">专辑</option>
          </Select>
        </div>
        {!top.length ? (
          <div className="empty-small">
            <Headphones size={30} />
            <Heading level={3}>
              你的最爱会在这里安家。
            </Heading>
            <p className="muted">
              播放超过 30 秒（或短曲的一半）才算一次有效播放。快进跳过不算聆听。
            </p>
          </div>
        ) : (
          top.slice(0, 20).map((t, i) => (
            <div key={t.name + t.id} className="ranking-row">
              <span className="muted">{i + 1}</span>
              <Artwork id={t.id} />
              <div>
                <strong>{t.name}</strong>
                <span className="muted">{t.artist}</span>
              </div>
              <span>{t.count} 次播放</span>
              <Button
                variant="ghost"
                aria-label={`播放 ${t.name}`}
                onClick={() => void player.start([t.id])}
              >
                <Play size={17} />
              </Button>
            </div>
          ))
        )}
      </section>
    </div>
  )
}
