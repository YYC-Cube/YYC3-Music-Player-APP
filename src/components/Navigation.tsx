/** Sidebar and mobile navigation. Copyright (c) 2026 Develofer2. MIT License. */
import {
  AudioLines,
  Menu,
  Palette,
  Settings as SettingsIcon,
  ListMusic,
  Plus,
  ShieldCheck,
} from "lucide-react"
import { Button, IconButton } from "./ui"
import { useAura } from "../state"
interface NavigationLink {
  id: string
  name: string
  icon: typeof AudioLines
  short?: string
}
interface NavigationProps {
  page: string
  links: NavigationLink[]
  navigate: (page: string) => void
  onImport: () => void
  onExpand: () => void
  showBrand?: boolean
  rail?: boolean
  expanded?: boolean
  onToggle?: () => void
}
export default function Navigation({
  page,
  links,
  navigate,
  onImport,
  onExpand,
  showBrand = true,
  rail = false,
  expanded = false,
  onToggle,
}: NavigationProps) {
  const aura = useAura()
  const label = (long: string, short: string) => (
    <>
      <span className="nav-text">{long}</span>
      {rail && <span className="nav-short">{short}</span>}
    </>
  )
  return (
    <>
      {onToggle && (
        <div className="rail-head">
          <IconButton
            label={expanded ? "收起导航" : "展开导航"}
            className="rail-toggle"
            aria-expanded={expanded}
            onClick={onToggle}
          >
            <Menu size={22} />
          </IconButton>
          <Button
            variant="ghost"
            className="brand"
            onClick={() => navigate("home")}
            aria-label="AURA 首页"
          >
            <span className="brand-mark">
              <img
                src="/yyc3-music-logo/android/mipmap-xhdpi/ic_launcher.png"
                alt=""
                width={22}
                height={22}
                style={{ width: 22, height: 22, borderRadius: 6 }}
              />
            </span>
            <span>AURA</span>
          </Button>
        </div>
      )}
      {showBrand && !onToggle && (
        <Button
          variant="ghost"
          className="brand"
          onClick={() => navigate("home")}
          aria-label="AURA 首页"
        >
          <span className="brand-mark">
            <img
              src="/yyc3-music-logo/android/mipmap-xhdpi/ic_launcher.png"
              alt=""
              width={24}
              height={24}
              style={{ width: 24, height: 24, borderRadius: 6 }}
            />
          </span>
          <span>AURA</span>
        </Button>
      )}
      <div className="navigation-body">
        {" "}
        <span className="nav-label">你的空间</span>
        <nav className="main-nav" aria-label="主导航">
          {links.map((l) => (
            <Button
              variant="ghost"
              key={l.id}
              aria-label={l.name}
              className={`nav-link ${
                page.split("/")[0] === l.id ||
                (l.id === "playlists" && page.startsWith("playlist/"))
                  ? "selected"
                  : ""
              }`}
              onClick={() => navigate(l.id)}
            >
              <l.icon size={19} />
              {label(l.name, l.short ?? l.name)}
              {page === l.id && <span className="nav-dot" />}
            </Button>
          ))}
        </nav>
        <Button
          variant="ghost"
          aria-label="聆听画布"
          className="nav-link canvas-nav"
          onClick={onExpand}
        >
          <AudioLines size={19} />
          {label("聆听画布", "画布")}
          <span className="new-label">新</span>
        </Button>
        <div className="nav-separator" />
        <span className="nav-label">个性化</span>
        <nav className="main-nav" aria-label="偏好设置">
          <Button
            variant="ghost"
            aria-label="主题与外观"
            className={`nav-link ${page === "themes" ? "selected" : ""}`}
            onClick={() => navigate("themes")}
          >
            <Palette size={19} />
            {label("主题与外观", "主题")}
          </Button>
          <Button
            variant="ghost"
            aria-label="设置"
            className={`nav-link ${page === "settings" ? "selected" : ""}`}
            onClick={() => navigate("settings")}
          >
            <SettingsIcon size={19} />
            {label("设置", "设置")}
          </Button>
        </nav>
        <div className="sidebar-playlists">
          <div className="section-heading">
            <span className="nav-label">你的播放列表</span>
            <IconButton
              label="新建播放列表"
              onClick={() => navigate("playlists")}
            >
              <Plus size={16} />
            </IconButton>
          </div>
          {aura.playlists.slice(0, 5).map((p) => (
            <Button
              className="sidebar-playlist"
              variant="ghost"
              key={p.id}
              onClick={() => navigate(`playlist/${p.id}`)}
            >
              <ListMusic size={15} />
              {p.name}
            </Button>
          ))}
          {!aura.playlists.length && (
            <p>
              你的下一份原声
              <br />
              从一份播放列表开始。
            </p>
          )}
        </div>
      </div>
      <div className="sidebar-bottom">
        <div className="local-badge">
          <ShieldCheck size={19} />
          <div>
            <strong>只有你和你的音乐。</strong>
            <span>100% 本地，始终属于你。</span>
          </div>
        </div>
        <Button onClick={onImport} className="sidebar-import">
          <Plus size={17} />
          {label("导入音乐", "导入")}
        </Button>
        <div className="sidebar-version">
          <span>AURA / 个人播放器</span>
          <span>v1.0</span>
        </div>
      </div>
    </>
  )
}
