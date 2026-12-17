/** Theme picker, custom theme editor and theme import/export. Copyright (c) 2026 Develofer2. MIT License. */
import { useState } from "react"
import {
  Check,
  Download,
  Upload,
  Palette,
  Plus,
  RotateCcw,
  Trash2,
  Copy,
  Sparkles,
} from "lucide-react"
import { Button, Field, Heading, Modal, Select } from "../components/ui"
import { useAura } from "../state"
import { themes, themeStyle, validTheme, contrast } from "../themes"
import { canvasModeIds, type CanvasMode, type Theme } from "../models"
import { canvasModes } from "../components/ListeningVisual"
import { downloadJSON } from "../backup"
const materialLabels: Record<string, string> = {
  studio: "简约科技",
  glass: "磨砂玻璃",
  neon: "电光霓虹",
  solar: "大胆图形",
  holographic: "虹彩",
  aurora: "环境光",
  analog: "纸张质感",
  chrome: "拉丝金属",
  velvet: "柔软温暖",
  rainbow: "柔和光谱",
  anime: "赛璐璐波普",
}
export default function Appearance({
  preview,
}: {
  preview: (theme?: Theme) => void
}) {
  const aura = useAura(),
    [editor, setEditor] = useState(false),
    [draft, setDraft] = useState<Theme>(themes[0])
  const all = [
    themes.find((t) => t.id === "glass")!,
    ...themes.filter((t) => t.id !== "glass"),
    ...aura.prefs.customs,
  ]
  function edit(theme: Theme) {
    const value = {
      ...theme,
      id: theme.id.startsWith("custom-")
        ? theme.id
        : `custom-${crypto.randomUUID()}`,
      name: theme.id.startsWith("custom-") ? theme.name : "我的 AURA",
    }
    setDraft(value)
    preview(value)
    setEditor(true)
  }
  function change(patch: Partial<Theme>) {
    const next = { ...draft, ...patch }
    setDraft(next)
    preview(next)
  }
  function close() {
    setEditor(false)
    preview(undefined)
  }
  async function save() {
    if (!validTheme(draft)) {
      aura.notify("请填写名称，并使用有效的六位十六进制颜色。")
      return
    }
    if (
      [draft.bg, draft.surface].some(
        (bg) =>
          contrast(bg, draft.text) < 4.5 || contrast(bg, draft.muted) < 4.5,
      )
    ) {
      aura.notify(
        "文字与次要文字在画布和表面上的对比度至少需要 4.5:1。请先调整颜色再保存。",
      )
      return
    }
    await aura.preferences({
      customs: [...aura.prefs.customs.filter((t) => t.id !== draft.id), draft],
      theme: draft.id,
    })
    close()
  }
  async function importTheme(file?: File) {
    if (!file) return
    try {
      if (file.size > 100000) throw new Error("主题文件过大。")
      const t: unknown = JSON.parse(await file.text())
      if (!validTheme(t))
        throw new Error(
          "无效的 AURA 主题。颜色必须是六位十六进制值。",
        )
      if (
        [t.bg, t.surface].some(
          (bg) => contrast(bg, t.text) < 4.5 || contrast(bg, t.muted) < 4.5,
        )
      )
        throw new Error(
          "该主题的文字对比度需要更高（至少 4.5:1）。",
        )
      const value = { ...t, id: `custom-${crypto.randomUUID()}` }
      await aura.preferences({ customs: [...aura.prefs.customs, value] })
      aura.notify("主题已导入。选择它即可应用。")
    } catch (e) {
      aura.notify(e instanceof Error ? e.message : "主题导入失败。")
    }
  }
  return (
    <div className="page">
      <div className="section-heading page-intro">
        <div>
          <span className="eyebrow">换一种感觉</span>
          <Heading level={1}>
            不一样的氛围<span className="accent">。</span>
          </Heading>
          <p className="muted">不只是换一种颜色，而是全新的感觉。</p>
        </div>
        <Button
          variant="primary"
          onClick={() =>
            edit(all.find((t) => t.id === aura.prefs.theme) || themes[0])
          }
        >
          <Palette size={17} />
          打造专属主题
        </Button>
      </div>
      <div className="section-heading">
        <Heading>九个可以沉浸其中的世界。</Heading>
        <span className="small-label">应用于整个应用</span>
      </div>
      <div className="themes-grid">
        {all.map((t) => (
          <div
            className={`theme-card ${
              aura.prefs.theme === t.id ? "chosen" : ""
            }`}
            key={t.id}
          >
            <Button
              variant="ghost"
              className={`theme-preview material-${t.material || "studio"}`}
              style={themeStyle(t)}
              aria-label={`应用 ${t.name}`}
              onClick={() => void aura.preferences({ theme: t.id })}
            >
              <div className="theme-preview-sidebar">
                <div />
                <span />
                <span />
                <span />
              </div>
              <div className="theme-preview-main">
                <div className="theme-preview-line" />
                <div className="theme-preview-hero">
                  <div className="theme-mini-record" />
                  <span />
                </div>
                <div className="theme-preview-cards">
                  <div />
                  <div />
                  <div />
                </div>
              </div>
              {aura.prefs.theme === t.id && (
                <span className="theme-check">
                  <Check size={17} />
                </span>
              )}
            </Button>
            <div className="theme-caption">
              <div>
                <Heading level={3}>{t.name}</Heading>
                <span className="theme-material">
                  {t.material === "glass"
                    ? "磨砂玻璃"
                    : t.material === "chrome"
                      ? "拉丝金属"
                      : t.material === "analog"
                        ? "纸张质感"
                        : t.material === "rainbow"
                          ? "柔和光谱"
                          : t.material === "anime"
                            ? "赛璐璐波普"
                            : t.material === "velvet"
                          ? "柔软温暖"
                          : t.material === "holographic"
                            ? "虹彩"
                            : t.material === "neon"
                              ? "电光霓虹"
                              : t.material === "aurora"
                                ? "环境光"
                                : t.material === "solar"
                                  ? "大胆图形"
                                  : "简约科技"}
                </span>
                <p className="muted">
                  {t.description || "属于你自己的世界。"}
                </p>
              </div>
              <Button
                variant="ghost"
                aria-label={`自定义 ${t.name}`}
                onClick={() => edit(t)}
              >
                <Palette size={17} />
              </Button>
            </div>
            {t.id.startsWith("custom-") && (
              <div className="custom-actions">
                <Button
                  variant="ghost"
                  onClick={() => downloadJSON(t, `${t.name}-theme.json`)}
                >
                  <Download size={14} />
                  导出
                </Button>
                <Button
                  variant="ghost"
                  onClick={() =>
                    void aura.preferences({
                      customs: [
                        ...aura.prefs.customs,
                        {
                          ...t,
                          id: `custom-${crypto.randomUUID()}`,
                          name: `${t.name}（副本）`,
                        },
                      ],
                    })
                  }
                >
                  <Copy size={14} />
                  复制
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    if (
                      confirm(
                        "删除这个自定义主题？音乐和播放列表不受影响。",
                      )
                    )
                      void aura.preferences({
                        customs: aura.prefs.customs.filter(
                          (c) => c.id !== t.id,
                        ),
                        theme:
                          aura.prefs.theme === t.id
                            ? "midnight"
                            : aura.prefs.theme,
                      })
                  }}
                >
                  <Trash2 size={14} />
                  删除
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="appearance-options chart-card">
        <div>
          <Heading>你的聆听空间</Heading>
          <p className="muted">小细节，大不同。</p>
        </div>
        <div className="settings-row">
          <div>
            <strong>默认聆听画布</strong>
            <p className="muted">随时可以在展开的播放器中更改。</p>
          </div>
          <Select
            aria-label="默认画布模式"
            value={aura.prefs.mode}
            onValueChange={(value) =>
              void aura.preferences({ mode: value as CanvasMode })
            }
          >
            {canvasModeIds.map((m) => (
              <option key={m} value={m}>
                {canvasModes.find((item) => item.mode === m)?.name}
              </option>
            ))}
          </Select>
        </div>
        <label className="settings-row">
          <div>
            <strong>减少动效</strong>
            <p className="muted">
              让界面更安静，同时也会遵循系统偏好。
            </p>
          </div>
          <Field
            type="checkbox"
            checked={aura.prefs.reducedMotion}
            onChange={(e) =>
              void aura.preferences({ reducedMotion: e.target.checked })
            }
          />
        </label>
        <label className="settings-row">
          <div>
            <strong>一个小伙伴</strong>
            <p className="muted">
              显示一个原创的装饰性 AURA 小伙伴。
            </p>
          </div>
          <Field
            type="checkbox"
            checked={aura.prefs.companion}
            onChange={(e) =>
              void aura.preferences({ companion: e.target.checked })
            }
          />
        </label>
      </div>
      <div className="hero-actions">
        <label className="button secondary">
          <Upload size={17} />
          导入主题
          <Field
            type="file"
            className="hidden"
            accept=".json,application/json"
            onChange={(e) => {
              void importTheme(e.target.files?.[0])
              e.target.value = ""
            }}
          />
        </label>
        <Button
          onClick={() =>
            void aura.preferences({
              theme: "glass",
              reducedMotion: false,
              companion: false,
              mode: "CD",
            })
          }
        >
          <RotateCcw size={16} />
          重置外观
        </Button>
      </div>
      <Modal
        open={editor}
        onClose={close}
        title="打造你自己的 AURA"
        description="你看到的是实时预览。只有应用之后，更改才会保存。"
      >
        <div className="form-stack">
          <label>
            主题名称
            <Field
              value={draft.name}
              maxLength={80}
              onChange={(e) => change({ name: e.target.value })}
            />
          </label>
          <label>
            从预设开始
            <Select
              aria-label="基础预设"
              onValueChange={(value) => {
                const t = themes.find((t) => t.id === value)
                if (t) change({ ...t, id: draft.id, name: draft.name })
              }}
              defaultValue=""
            >
              <option value="" disabled>
                选择一个基础……
              </option>
              {themes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </Select>
          </label>
          <div className="color-editor">
            {[
              { key: "bg", label: "画布" },
              { key: "surface", label: "表面" },
              { key: "accent", label: "强调色" },
              { key: "text", label: "文字" },
              { key: "muted", label: "次要文字" },
            ].map(({ key, label }) => (
              <label key={key}>
                <Field
                  type="color"
                  aria-label={label}
                  value={draft[(key as keyof Theme)] as string}
                  onChange={(e) => change({ [key]: e.target.value })}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
          <label>
            表面材质
            <Select
              value={draft.material || "studio"}
              onValueChange={(value) =>
                change({ material: value as Theme["material"] })
              }
            >
              {[
                "studio",
                "glass",
                "neon",
                "solar",
                "holographic",
                "aurora",
                "analog",
                "chrome",
                "velvet",
                "rainbow",
                "anime",
              ].map((material) => (
                <option key={material} value={material}>
                  {materialLabels[material] ?? material}
                </option>
              ))}
            </Select>
          </label>
          <label>
            背景样式
            <Select
              value={draft.background || "solid"}
              onValueChange={(value) =>
                change({ background: value as Theme["background"] })
              }
            >
              <option value="solid">纯色</option>
              <option value="gradient">细微渐变</option>
              <option value="texture">细腻纹理</option>
            </Select>
          </label>
          <label>
            动效强度
            <Select
              value={draft.motion || "full"}
              onValueChange={(value) =>
                change({ motion: value as Theme["motion"] })
              }
            >
              <option value="none">无</option>
              <option value="gentle">轻柔</option>
              <option value="full">完整</option>
            </Select>
          </label>
          <label className="check-label">
            <Field
              type="checkbox"
              checked={draft.rounded !== false}
              onChange={(e) => change({ rounded: e.target.checked })}
            />
            圆角
          </label>
          <label className="check-label">
            <Field
              type="checkbox"
              checked={draft.glow !== false}
              onChange={(e) => change({ glow: e.target.checked })}
            />
            柔和强调光
          </label>
          <p className="muted">
            强调色按钮文字会自动调整对比度。画布和表面上的文字需达到 4.5:1 对比度才能保存。
          </p>
          <div className="hero-actions">
            <Button variant="primary" onClick={() => void save()}>
              <Check size={17} />
              保存并应用
            </Button>
            <Button onClick={close}>取消预览</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
