/** Theme presets, validation, CSS variable mapping and contrast utilities. Copyright (c) 2026 Develofer2. MIT License. */
import type { Theme } from "./models"
export const themes: Theme[] = [
  {
    id: "midnight",
    name: "午夜录音室",
    description: "深夜时分，正合心意。",
    bg: "#0c1017",
    surface: "#151b24",
    accent: "#78e3ff",
    text: "#f0f3f8",
    muted: "#939dad",
    material: "studio",
    secondary: "#a995ff",
  },
  {
    id: "neon",
    name: "霓虹绽放",
    description: "一点电流，满溢的情绪。",
    bg: "#190f1c",
    surface: "#28192c",
    accent: "#ff8bd5",
    text: "#fff0fa",
    muted: "#baa0ba",
    material: "neon",
    secondary: "#c7a0ff",
  },
  {
    id: "solar",
    name: "日光流行",
    description: "把黄金时刻调亮一些。",
    bg: "#18150f",
    surface: "#27231a",
    accent: "#ffd17a",
    text: "#fff8e9",
    muted: "#b5aa96",
    material: "solar",
    secondary: "#ff9d6c",
  },
  {
    id: "holo",
    name: "全息",
    description: "超越平凡之处。",
    bg: "#111126",
    surface: "#1c1d36",
    accent: "#b9afff",
    text: "#f4f1ff",
    muted: "#a29fbe",
    material: "holographic",
    secondary: "#7de5ff",
  },
  {
    id: "aurora",
    name: "极光漂流",
    description: "找到你更柔和的频率。",
    bg: "#0c1915",
    surface: "#142820",
    accent: "#99e5b8",
    text: "#effaf4",
    muted: "#95b0a1",
    material: "aurora",
    secondary: "#72d6cc",
  },
  {
    id: "analog",
    name: "模拟灵魂",
    description: "温暖的色调，隽永的声音。",
    bg: "#f3ede3",
    surface: "#e8dfd2",
    accent: "#8c412a",
    text: "#322a24",
    muted: "#6d5f54",
    material: "analog",
    secondary: "#a86b42",
  },
  {
    id: "glass",
    name: "玻璃屋",
    description: "磨砂层次，另一种清澈。",
    bg: "#0b1220",
    surface: "#19253b",
    accent: "#ceecff",
    text: "#f3f7ff",
    muted: "#b0bed3",
    secondary: "#b7a4ff",
    material: "glass",
    background: "gradient",
  },
  {
    id: "chrome",
    name: "铬色电台",
    description: "液态金属遇上酸性绿。",
    bg: "#111311",
    surface: "#20241e",
    accent: "#d5ff86",
    text: "#f2f5ef",
    muted: "#a5b09e",
    secondary: "#c9d2dd",
    material: "chrome",
    rounded: false,
  },
  {
    id: "velvet",
    name: "天鹅绒房间",
    description: "柔桃色、深梅紫，缓缓的夜晚。",
    bg: "#20151b",
    surface: "#32232b",
    accent: "#ffc6a5",
    text: "#fff3ed",
    muted: "#c7adb8",
    secondary: "#dd92b9",
    material: "velvet",
    motion: "gentle",
  },
  {
    id: "rainbow",
    name: "柔和彩虹",
    description: "暖云白底上的粉彩光谱。",
    bg: "#fbf8ff",
    surface: "#ffffff",
    accent: "#8b7cf6",
    text: "#2b2540",
    muted: "#7d7596",
    secondary: "#f58fb7",
    material: "rainbow",
    background: "gradient",
  },
  {
    id: "anime",
    name: "樱花之夜",
    description: "午夜城市、樱花微光与赛璐璐式波普。",
    bg: "#14122b",
    surface: "#211d45",
    accent: "#ff7eb6",
    text: "#fff6fb",
    muted: "#b3abd9",
    secondary: "#6fe3ff",
    material: "anime",
    background: "gradient",
  },
  {
    id: "rainbow-dark",
    name: "午夜彩虹",
    description: "在暗夜里发光的粉彩光谱。",
    bg: "#15121f",
    surface: "#231e33",
    accent: "#b3a4ff",
    text: "#f6f2ff",
    muted: "#a69fc0",
    secondary: "#ff9cc7",
    material: "rainbow",
    background: "gradient",
  },
  {
    id: "anime-tokyo",
    name: "东京漂流",
    description: "午夜过后被雨水浸透的霓虹街道。",
    bg: "#0e1020",
    surface: "#1a1d3a",
    accent: "#ff4f8b",
    text: "#f5f7ff",
    muted: "#9aa3d6",
    secondary: "#36e0c8",
    material: "anime",
    background: "gradient",
  },
  {
    id: "anime-shoujo",
    name: "少女闪耀",
    description: "梦幻薰衣草与草莓牛奶。",
    bg: "#2a1a3f",
    surface: "#3d2759",
    accent: "#ffb3d9",
    text: "#fff5fc",
    muted: "#cdb4e6",
    secondary: "#ffe27a",
    material: "anime",
    background: "gradient",
  },
  {
    id: "anime-mecha",
    name: "机甲日出",
    description: "钢铁机库上方的橙色地平线。",
    bg: "#111827",
    surface: "#1e2a3f",
    accent: "#ff9f43",
    text: "#fff7ec",
    muted: "#a5b4c9",
    secondary: "#4cc9f0",
    material: "anime",
    background: "gradient",
  },
]
export const natureThemes: Theme[] = [
  {
    id: "nature-forest",
    name: "森林黎明",
    description: "苔藓、松林与第一缕金色晨光。",
    bg: "#0d1a13",
    surface: "#16271d",
    accent: "#9be37a",
    text: "#eef6e9",
    muted: "#90a88f",
    secondary: "#f2c76b",
    material: "nature",
    background: "gradient",
    motion: "gentle",
  },
  {
    id: "nature-ocean",
    name: "海洋潮汐",
    description: "深青色的海水与白色泡沫。",
    bg: "#08171f",
    surface: "#10262f",
    accent: "#5fd7d0",
    text: "#eaf8f8",
    muted: "#86a5ab",
    secondary: "#8fb8ff",
    material: "nature",
    background: "gradient",
    motion: "gentle",
  },
  {
    id: "nature-sakura",
    name: "樱花庭园",
    description: "花瓣飘落在深色树皮之上。",
    bg: "#1d1416",
    surface: "#2b1d21",
    accent: "#ffb1c4",
    text: "#fff1f4",
    muted: "#b99ba3",
    secondary: "#c9d9a0",
    material: "nature",
    background: "gradient",
    motion: "gentle",
  },
  {
    id: "nature-desert",
    name: "沙漠黄昏",
    description: "紫色天空下的赤陶色沙地。",
    bg: "#1d1316",
    surface: "#2d1d1f",
    accent: "#ff9a62",
    text: "#fff1e6",
    muted: "#bb9a8c",
    secondary: "#b79bff",
    material: "nature",
    background: "gradient",
    motion: "gentle",
  },
  {
    id: "nature-rain",
    name: "雨窗",
    description: "石板灰的天空、银色的雨滴，缓慢的傍晚。",
    bg: "#10151c",
    surface: "#1a222c",
    accent: "#a9c7e8",
    text: "#eef3f9",
    muted: "#8c9aab",
    secondary: "#7fd1c0",
    material: "nature",
    background: "gradient",
    motion: "gentle",
  },
  {
    id: "nature-alpine",
    name: "高山积雪",
    description: "新雪与一排松树。",
    bg: "#eef4f7",
    surface: "#ffffff",
    accent: "#1f6b4f",
    text: "#14232b",
    muted: "#5d727c",
    secondary: "#3a86b5",
    material: "nature",
    background: "gradient",
    motion: "gentle",
  },
  {
    id: "nature-lavender",
    name: "薰衣草田",
    description: "紫色的垄行与鼠尾草色的山丘。",
    bg: "#171322",
    surface: "#241d36",
    accent: "#c5a6ff",
    text: "#f5f0ff",
    muted: "#a498c0",
    secondary: "#a8d5a2",
    material: "nature",
    background: "gradient",
    motion: "gentle",
  },
  {
    id: "nature-autumn",
    name: "秋日落叶",
    description: "琥珀、铁锈红与梅紫。",
    bg: "#1b120f",
    surface: "#2a1c17",
    accent: "#ffb347",
    text: "#fff2e3",
    muted: "#b9998a",
    secondary: "#d9627a",
    material: "nature",
    background: "gradient",
    motion: "gentle",
  },
]
themes.push(...natureThemes)
export function validTheme(value: unknown): value is Theme {
  if (!value || typeof value !== "object") return false
  const t = value as Theme
  return (
    typeof t.id === "string" &&
    t.id.length < 100 &&
    typeof t.name === "string" &&
    !!t.name.trim() &&
    t.name.length <= 80 &&
    ["bg", "surface", "accent", "text", "muted"].every((k) =>
      /^#[0-9a-f]{6}$/i.test(String(t[(k as keyof Theme)])),
    ) &&
    (t.background === undefined ||
      ["solid", "gradient", "texture"].includes(t.background)) &&
    (t.motion === undefined || ["none", "gentle", "full"].includes(t.motion)) &&
    (t.secondary === undefined || /^#[0-9a-f]{6}$/i.test(t.secondary)) &&
    (t.material === undefined ||
      [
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
        "nature",
      ].includes(t.material))
  )
}
export function themeStyle(t: Theme) {
  return {
    "--bg": t.bg,
    "--surface": t.surface,
    "--accent": t.accent,
    "--text": t.text,
    "--muted": t.muted,
    "--accent-secondary": t.secondary || t.accent,
    "--panel": `color-mix(in srgb, ${t.surface} ${
      t.material === "glass" ? "58%" : "78%"
    }, transparent)`,
    "--panel-solid": t.surface,
    "--line": `color-mix(in srgb, ${t.text} ${
      t.material === "glass" ? "16%" : "10%"
    }, transparent)`,
    "--scene-blur":
      t.material === "glass"
        ? "24px"
        : t.material === "holographic"
          ? "16px"
          : "8px",
    "--radius": t.rounded === false ? "4px" : "16px",
    "--glow": t.glow === false ? "0" : ".13",
  } as React.CSSProperties
}
export function accessibleAccent(color: string) {
  const values = [1, 3, 5]
    .map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722 > 0.179
    ? "#101719"
    : "#ffffff"
}
export function contrast(a: string, b: string) {
  const luminance = (color: string) => {
    const v = [1, 3, 5]
      .map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return v[0] * 0.2126 + v[1] * 0.7152 + v[2] * 0.0722
  }
  const l1 = luminance(a),
    l2 = luminance(b)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}
