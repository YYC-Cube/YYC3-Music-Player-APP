/** Explainable on-device smart playlist builder. */
import { useMemo, useState } from "react"
import {
  ArrowDown,
  ArrowUp,
  Compass,
  ListPlus,
  Play,
  RefreshCw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react"
import {
  Button,
  Field,
  Heading,
  IconButton,
  Modal,
  Select,
  Slider,
} from "../components/ui"
import { useMoYu } from "../state"
import { player } from "../playback"
import type {
  RecommendationProfile,
  RecommendationPurpose,
  RecommendationWeights,
  Track,
} from "../models"
import {
  defaultRecommendationProfiles,
  defaultRecommendationWeights,
  generateSmartPlaylist,
  recommendationPurposes,
} from "../recommendations"
import { normalizeMetadataList } from "../metadata"

type WeightKey = keyof RecommendationWeights
const weightKeys: WeightKey[] = Object.keys(
  defaultRecommendationWeights,
) as WeightKey[]
const weightNames: Record<keyof RecommendationWeights, string> = {
  moodTag: "心情与活动标签",
  genre: "流派",
  profile: "你偏好的标签和流派",
  directFeedback: "直接反馈",
  feedbackSimilarity: "相似元数据",
  favorite: "最爱",
  playCount: "播放次数",
  recency: "重新发现",
  timeOfDay: "时段历史",
}

export default function Discover({
  onImport,
  onRelink: _onRelink,
  navigate,
}: {
  onImport: () => void
  onRelink: (track: Track) => void
  navigate: (id: string) => void
}) {
  const moyu = useMoYu()
  const [purpose, setPurpose] = useState<RecommendationPurpose>("happy")
  const stored =
    moyu.recommendationProfiles[purpose] ||
    defaultRecommendationProfiles[purpose]
  const [preferredGenres, setPreferredGenres] = useState("")
  const [preferredTags, setPreferredTags] = useState("")
  const [drafts, setDrafts] = useState<
    Partial<Record<RecommendationPurpose, string[]>>
  >({})
  const [rulesOpen, setRulesOpen] = useState(false)
  const [excludedOpen, setExcludedOpen] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [addSearch, setAddSearch] = useState("")
  const [saveOpen, setSaveOpen] = useState(false)
  const [playlistName, setPlaylistName] = useState("")
  const [weights, setWeights] = useState<Partial<RecommendationWeights>>({})
  const profile: RecommendationProfile = {
    ...stored,
    weights: stored.weights || {},
  }
  const result = useMemo(
    () =>
      generateSmartPlaylist({
        tracks: moyu.tracks,
        events: moyu.events,
        purpose,
        profile,
        feedback: moyu.recommendationFeedback,
        settings: moyu.recommendationSettings,
        personalized: moyu.prefs.personalizedRecommendations,
        now: Date.now(),
        seed: moyu.recommendationSettings.refreshSeeds[purpose] || 0,
      }),
    [
      moyu.events,
      moyu.prefs.personalizedRecommendations,
      moyu.recommendationFeedback,
      moyu.recommendationSettings,
      moyu.tracks,
      profile,
      purpose,
    ],
  )
  const generatedIds = result.entries.map((entry) => entry.trackId)
  const draftIds = drafts[purpose] || generatedIds
  const draftTracks = draftIds
    .map((id) => moyu.tracks.find((track) => track.id === id))
    .filter((track): track is Track => !!track)
  const selected = recommendationPurposes.find((item) => item.id === purpose)!
  const excluded = moyu.tracks.filter((track) =>
    moyu.recommendationSettings.excludedTrackIds.includes(track.id),
  )
  const updateDraft = (ids: string[]) =>
    setDrafts((current) => ({ ...current, [purpose]: ids }))
  const saveProfile = (patch: Partial<RecommendationProfile>) =>
    moyu.saveRecommendationProfile({
      ...profile,
      ...patch,
      purpose,
    })
  const move = (index: number, delta: number) => {
    const next = [...draftIds]
    const target = index + delta
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    updateDraft(next)
  }
  return (
    <div className="page discovery-page">
      <div className="section-heading page-intro">
        <div>
          <span className="eyebrow">本地构建，源于你的音乐</span>
          <Heading level={1}>
            智能播放列表<span className="accent">。</span>
          </Heading>
          <p className="muted">
            透明的本地规则。无需上传、账号、API 密钥，也不联网。
          </p>
        </div>
        <span className="local-recommendation">
          <ShieldCheck size={16} />
          仅在本设备运行
        </span>
      </div>

      <section>
        <div className="section-heading">
          <div>
            <Heading>选择一个用途</Heading>
            <p className="muted">MoYu 只使用你实际保存的元数据。</p>
          </div>
        </div>
        <div className="purpose-grid" aria-label="选择播放列表用途">
          {recommendationPurposes.map((item) => (
            <Button
              key={item.id}
              variant={purpose === item.id ? "primary" : "secondary"}
              aria-pressed={purpose === item.id}
              onClick={() => {
                setPurpose(item.id)
                setPreferredGenres("")
                setPreferredTags("")
              }}
            >
              <span>
                <strong>{item.name}</strong>
                <small>{item.detail}</small>
              </span>
            </Button>
          ))}
        </div>
      </section>

      <section className="discovery-hero smart-builder-controls">
        <div>
          <span className="eyebrow">当前用途</span>
          <Heading>{selected.name}</Heading>
          <p className="muted">{selected.detail}</p>
          <p className="discovery-explainer">
            {moyu.prefs.personalizedRecommendations
              ? "在真实元数据匹配之后，最爱、播放次数、近期度和相关聆听时段可能作为微小的平局参考。"
              : "聆听行为已关闭。标签、流派、偏好和直接反馈仍然生效。"}
          </p>
        </div>
        <div className="builder-actions">
          <label>
            目标数量
            <Select
              aria-label="目标播放列表长度"
              value={profile.targetSize}
              onValueChange={(value) =>
                void saveProfile({
                  targetSize: Number(value) as 10 | 20 | 30 | 50,
                })
              }
            >
              {[10, 20, 30, 50].map((size) => (
                <option value={size} key={size}>
                  {size} 首曲目
                </option>
              ))}
            </Select>
          </label>
          <Button
            onClick={() => {
              setWeights(profile.weights || {})
              setRulesOpen(true)
            }}
          >
            <SlidersHorizontal size={17} />
            调整规则
          </Button>
          <Button
            onClick={() => {
              void moyu.refreshRecommendations(purpose)
              setDrafts((current) => ({ ...current, [purpose]: undefined }))
            }}
          >
            <RefreshCw size={17} />
            刷新推荐
          </Button>
        </div>
      </section>

      <section className="chart-card builder-preferences">
        <div className="section-heading">
          <div>
            <Heading>可选偏好</Heading>
            <p className="muted">
              仅按逗号分隔的内容精确匹配。MoYu 不会推断缺失的元数据。
            </p>
          </div>
        </div>
        <div className="form-row">
          <label>
            偏好流派
            <Field
              value={preferredGenres}
              placeholder={
                (profile.preferredGenres || []).join(", ") ||
                "例如：Ambient, jazz"
              }
              onChange={(event) => setPreferredGenres(event.target.value)}
            />
          </label>
          <label>
            偏好标签
            <Field
              value={preferredTags}
              placeholder={
                (profile.preferredTags || []).join(", ") || "例如：Focus, calm"
              }
              onChange={(event) => setPreferredTags(event.target.value)}
            />
          </label>
          <Button
            onClick={() =>
              void saveProfile({
                preferredGenres: normalizeMetadataList(preferredGenres),
                preferredTags: normalizeMetadataList(preferredTags),
              })
            }
          >
            应用偏好
          </Button>
        </div>
      </section>

      <section className="discovery-list">
        <div className="section-heading">
          <div>
            <Heading>草稿播放列表</Heading>
            <p className="muted" role="status" aria-live="polite">
              草稿 {draftTracks.length} 首 · 匹配 {result.eligibleCount} 首
            </p>
          </div>
          <div className="builder-actions">
            <Button
              disabled={!draftTracks.length}
              onClick={() =>
                void player.start(draftTracks.map((track) => track.id))
              }
            >
              <Play size={17} fill="currentColor" />
              试听预览
            </Button>
            <Button onClick={() => setAddOpen(true)}>
              <ListPlus size={17} />
              添加曲目
            </Button>
            <Button
              variant="primary"
              disabled={!draftTracks.length}
              onClick={() => {
                setPlaylistName(selected.name)
                setSaveOpen(true)
              }}
            >
              <Save size={17} />
              保存播放列表
            </Button>
          </div>
        </div>
        {result.limitation && result.limitation !== "empty-library" && (
          <div className="info-line">
            <Compass size={18} />
            <span>
              {result.limitation === "no-match"
                ? "没有找到匹配的元数据。请为曲目添加流派或心情/活动标签，或放宽你的偏好筛选。"
                : `只有 ${result.eligibleCount} 首曲目有真实的匹配依据，因此 MoYu 不会用无关音乐凑数。`}
            </span>
          </div>
        )}
        {!moyu.tracks.length ? (
          <div className="library-empty">
            <Compass size={44} />
            <Heading>智能播放列表从你的音乐开始。</Heading>
            <p className="muted">
              先导入曲目，再添加真实的流派或心情/活动标签。
            </p>
            <Button variant="primary" onClick={onImport}>
              导入音乐
            </Button>
          </div>
        ) : draftTracks.length ? (
          <div className="recommendation-list">
            {draftTracks.map((track, index) => {
              const scored = result.entries.find(
                (entry) => entry.trackId === track.id,
              )
              const feedback = moyu.recommendationFeedback.find(
                (item) => item.purpose === purpose && item.trackId === track.id,
              )
              return (
                <div
                  className="recommendation-row"
                  key={`${track.id}-${index}`}
                >
                  <div>
                    <strong>{track.title}</strong>
                    <span className="muted">{track.artist}</span>
                    <small>
                      {scored
                        ? scored.reasons
                            .sort(
                              (a, b) => Math.abs(b.value) - Math.abs(a.value),
                            )
                            .slice(0, 3)
                            .map((reason) => reason.label)
                            .join(" · ")
                        : "手动添加"}
                    </small>
                  </div>
                  <div className="row-actions">
                    <IconButton
                      label={`更多类似 ${track.title}`}
                      aria-pressed={feedback?.affinity === 1}
                      className={feedback?.affinity === 1 ? "active" : ""}
                      onClick={() =>
                        void moyu.setRecommendationFeedback(
                          purpose,
                          track.id,
                          feedback?.affinity === 1 ? undefined : 1,
                        )
                      }
                    >
                      <ThumbsUp size={16} />
                    </IconButton>
                    <IconButton
                      label={`减少类似 ${track.title}`}
                      aria-pressed={feedback?.affinity === -1}
                      className={feedback?.affinity === -1 ? "active" : ""}
                      onClick={() =>
                        void moyu.setRecommendationFeedback(
                          purpose,
                          track.id,
                          feedback?.affinity === -1 ? undefined : -1,
                        )
                      }
                    >
                      <ThumbsDown size={16} />
                    </IconButton>
                    <IconButton
                      label={`排除 ${track.title}`}
                      onClick={() => {
                        void moyu.setTrackExcluded(track.id, true)
                        updateDraft(draftIds.filter((id) => id !== track.id))
                      }}
                    >
                      <X size={16} />
                    </IconButton>
                    <IconButton
                      label="上移曲目"
                      disabled={!index}
                      onClick={() => move(index, -1)}
                    >
                      <ArrowUp size={16} />
                    </IconButton>
                    <IconButton
                      label="下移曲目"
                      disabled={index === draftTracks.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      <ArrowDown size={16} />
                    </IconButton>
                    <IconButton
                      label={`从草稿中移除 ${track.title}`}
                      onClick={() =>
                        updateDraft(
                          draftIds.filter((_, item) => item !== index),
                        )
                      }
                    >
                      <X size={16} />
                    </IconButton>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="library-empty">
            <Sparkles size={42} />
            <Heading>MoYu 不会瞎猜。</Heading>
            <p className="muted">
              编辑你的曲目，添加流派和心情/活动标签，然后刷新。
            </p>
          </div>
        )}
        {!!excluded.length && (
          <Button variant="ghost" onClick={() => setExcludedOpen(true)}>
            管理 {excluded.length} 首已排除曲目
          </Button>
        )}
      </section>

      <Modal
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        title="调整推荐规则"
        description="设为 0 表示停用该信号。关闭个性化时，来自聆听行为的信号不可用。"
      >
        <div className="form-stack">
          {weightKeys.map((key) => {
            const behavioral = [
              "favorite",
              "playCount",
              "recency",
              "timeOfDay",
            ].includes(key)
            const value = weights[key] ?? defaultRecommendationWeights[key]
            return (
              <label key={key}>
                <span>
                  {weightNames[key]} · {value}
                </span>
                <Slider
                  label={weightNames[key]}
                  min={0}
                  max={20}
                  step={0.5}
                  value={value}
                  disabled={
                    behavioral && !moyu.prefs.personalizedRecommendations
                  }
                  onChange={(event) =>
                    setWeights({
                      ...weights,
                      [key]: Number(event.target.value),
                    })
                  }
                />
              </label>
            )
          })}
          <div className="form-row">
            <Button
              variant="primary"
              onClick={() => {
                void saveProfile({ weights })
                setRulesOpen(false)
              }}
            >
              保存规则
            </Button>
            <Button
              onClick={() => {
                setWeights({})
                void saveProfile({ weights: {} })
                setRulesOpen(false)
              }}
            >
              恢复默认
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={excludedOpen}
        onClose={() => setExcludedOpen(false)}
        title="已排除的曲目"
        description="被排除的曲目在恢复之前，不会出现在任何生成的合辑中。"
      >
        <div className="form-stack">
          {excluded.map((track) => (
            <div className="settings-row" key={track.id}>
              <span>
                <strong>{track.title}</strong>
                <small className="muted">{track.artist}</small>
              </span>
              <Button
                onClick={() => void moyu.setTrackExcluded(track.id, false)}
              >
                恢复
              </Button>
            </div>
          ))}
        </div>
      </Modal>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="添加媒体库曲目"
        description="手动添加的曲目会保留在草稿中，但不会显示为规则匹配。"
      >
        <div className="form-stack">
          <Field
            aria-label="搜索要添加的曲目"
            placeholder="搜索标题、歌手或专辑"
            value={addSearch}
            onChange={(event) => setAddSearch(event.target.value)}
          />
          {moyu.tracks
            .filter(
              (track) =>
                !draftIds.includes(track.id) &&
                `${track.title} ${track.artist} ${track.album}`
                  .toLocaleLowerCase()
                  .includes(addSearch.toLocaleLowerCase()),
            )
            .slice(0, 30)
            .map((track) => (
              <Button
                key={track.id}
                onClick={() => {
                  updateDraft([...draftIds, track.id])
                  setAddOpen(false)
                }}
              >
                <span>
                  <strong>{track.title}</strong>
                  <small>{track.artist}</small>
                </span>
              </Button>
            ))}
        </div>
      </Modal>

      <Modal
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        title="保存智能播放列表"
        description="将按当前草稿顺序创建一个普通的可编辑播放列表。"
      >
        <form
          className="form-stack"
          onSubmit={(event) => {
            event.preventDefault()
            const id = crypto.randomUUID()
            void moyu
              .playlist({
                id,
                name: playlistName.trim().slice(0, 100),
                description: `为「${selected.name}」在本地生成，已保存为固定且可编辑的播放列表。`,
                tracks: draftTracks.map((track) => track.id),
                created: Date.now(),
              })
              .then(() => {
                setSaveOpen(false)
                moyu.notify("智能播放列表已保存。")
                navigate(`playlist/${id}`)
              })
          }}
        >
          <label>
            播放列表名称
            <Field
              autoFocus
              required
              maxLength={100}
              value={playlistName}
              onChange={(event) => setPlaylistName(event.target.value)}
            />
          </label>
          <Button
            type="submit"
            variant="primary"
            disabled={!playlistName.trim() || !draftTracks.length}
          >
            保存播放列表
          </Button>
        </form>
      </Modal>
    </div>
  )
}
