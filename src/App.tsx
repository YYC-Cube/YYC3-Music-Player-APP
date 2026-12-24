/** Application shell: navigation, routing between pages, global dialogs and theme application. Copyright (c) 2026 Develofer2. MIT License. */
import { useEffect, useRef, useState } from "react"
import {
  AudioLines,
  Home as HomeIcon,
  Library as LibraryIcon,
  ListMusic,
  ChartNoAxesColumnIncreasing,
  Palette,
  Search,
  Plus,
  X,
  Menu,
  ShieldCheck,
  Sparkles,
  WifiOff,
  RefreshCw,
  Download,
  CircleHelp,
} from "lucide-react"
import Provider, { useMoYu } from "./state"
import {
  Button,
  Field,
  Heading,
  IconButton,
  Select,
  Modal,
} from "./components/ui"
import Navigation from "./components/Navigation"
import MiniPlayer, { NowPlaying, QueuePanel } from "./components/Listening"
import SoundStudio from "./components/SoundStudio"
import ImportDialog from "./components/ImportDialog"
import Guide from "./components/Guide"
import Home from "./pages/Home"
import Library from "./pages/Library"
import Playlists from "./pages/Playlists"
import Stats from "./pages/Stats"
import Appearance from "./pages/Appearance"
import Settings from "./pages/Settings"
import Discover from "./pages/Discover"
import { accessibleAccent, themes, themeStyle } from "./themes"
import { player } from "./playback"
import type { Theme, Track } from "./models"
import { useConnectivity } from "./connectivity"
import { usePwa } from "./pwa"
import { initNativeShell, syncNativeChrome } from "./native/bridge"
const links = [
  { id: "home", name: "首页", icon: HomeIcon },
  { id: "library", name: "你的媒体库", short: "媒体库", icon: LibraryIcon },
  { id: "playlists", name: "播放列表", icon: ListMusic },
  {
    id: "discover",
    name: "心情与发现",
    short: "发现",
    icon: Sparkles,
  },
  {
    id: "stats",
    name: "收听统计",
    short: "统计",
    icon: ChartNoAxesColumnIncreasing,
  },
]
function Shell() {
  const moyu = useMoYu()
  const connectivity = useConnectivity()
  const pwa = usePwa()
  const [page, setPage] = useState(location.hash.slice(1) || "home"),
    [search, setSearch] = useState(""),
    [importOpen, setImportOpen] = useState(false),
    [relink, setRelink] = useState<Track>(),
    [nowPlaying, setNowPlaying] = useState(false),
    [queue, setQueue] = useState(false),
    [sound, setSound] = useState(false),
    [guide, setGuide] = useState(false),
    [preview, setPreview] = useState<Theme>(),
    [mobileMenu, setMobileMenu] = useState(false),
    [drawer, setDrawer] = useState(false),
    [offlineIntro, setOfflineIntro] = useState(
      !moyu.prefs.offlineIntroDismissed,
    )
  useEffect(() => {
    if (!drawer) return
    const close = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false)
    window.addEventListener("keydown", close)
    return () => window.removeEventListener("keydown", close)
  }, [drawer])
  useEffect(() => {
    if (moyu.prefs.offlineIntroDismissed) setOfflineIntro(false)
  }, [moyu.prefs.offlineIntroDismissed])
  function navigate(id: string) {
    // Track the route-history depth so the Android back button can map to
    // history.back() and only exit at the route root (安装生产标规 §5.7).
    if (location.hash !== `#${id}`) {
      routeDepth.current += 1
      pushingRoute.current = true
      location.hash = id
    }
    setPage(id)
    setMobileMenu(false)
    setDrawer(false)
    window.scrollTo({ top: 0, behavior: "instant" })
  }
  function onImport() {
    setRelink(undefined)
    setImportOpen(true)
  }
  function onRelink(track: Track) {
    setRelink(track)
    setImportOpen(true)
  }
  useEffect(() => {
    document.title = "MoYu — 你的个人声音空间"
    document.documentElement.lang = "zh-CN"
  }, [])
  useEffect(() => {
    const root = document.documentElement
    root.dataset.inputMode = "pointer"
    const pointer = () => {
      root.dataset.inputMode = "pointer"
    }
    const keyboard = (event: KeyboardEvent) => {
      if (!event.metaKey && !event.ctrlKey && !event.altKey)
        root.dataset.inputMode = "keyboard"
    }
    document.addEventListener("pointerdown", pointer, true)
    document.addEventListener("keydown", keyboard, true)
    return () => {
      document.removeEventListener("pointerdown", pointer, true)
      document.removeEventListener("keydown", keyboard, true)
    }
  }, [])
  const routeDepth = useRef(0),
    pushingRoute = useRef(false)
  useEffect(() => {
    const changed = () => {
      if (pushingRoute.current) pushingRoute.current = false
      else routeDepth.current = Math.max(0, routeDepth.current - 1)
      setPage(location.hash.slice(1) || "home")
    }
    window.addEventListener("hashchange", changed)
    return () => window.removeEventListener("hashchange", changed)
  }, [])
  useEffect(
    () =>
      initNativeShell({
        canGoBack: () => routeDepth.current > 0,
      }),
    [],
  )
  useEffect(() => {
    const viewport = window.matchMedia("(max-width: 650px)")
    const closeOnDesktop = () => {
      if (!viewport.matches) setMobileMenu(false)
    }
    viewport.addEventListener("change", closeOnDesktop)
    return () => viewport.removeEventListener("change", closeOnDesktop)
  }, [])
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        navigate("library")
        setTimeout(
          () =>
            (
              document.querySelector(
                '[aria-label="搜索你的媒体库"]',
              ) as HTMLInputElement
            )?.focus(),
          0,
        )
        return
      }
      if (
        (e.target as HTMLElement).closest(
          'input,textarea,select,[contenteditable="true"],[role="slider"],[role="combobox"],[role="listbox"]',
        )
      )
        return
      if (
        e.code === "Space" &&
        !(e.target as HTMLElement).closest('button,[role="dialog"]')
      ) {
        e.preventDefault()
        void player.toggle()
      }
      if (e.altKey && e.key === "ArrowRight") {
        e.preventDefault()
        void player.next()
      }
      if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault()
        player.previous()
      }
    }
    window.addEventListener("keydown", keys)
    return () => window.removeEventListener("keydown", keys)
  }, [])
  const activeTheme =
    preview ||
    [...themes, ...moyu.prefs.customs].find((t) => t.id === moyu.prefs.theme) ||
    themes[0]
  useEffect(() => {
    const style = {
      ...themeStyle(activeTheme),
      "--accent-ink": accessibleAccent(activeTheme.accent),
    }
    Object.entries(style).forEach(([key, value]) =>
      document.documentElement.style.setProperty(key, String(value)),
    )
    document.documentElement.dataset.material = activeTheme.material || "studio"
    document.documentElement.style.colorScheme =
      accessibleAccent(activeTheme.bg) === "#101719" ? "light" : "dark"
    document.documentElement.style.setProperty(
      "--spin-duration",
      activeTheme.motion === "gentle" ? "32s" : "18s",
    )
    document.documentElement.classList.toggle(
      "reduced-motion",
      moyu.prefs.reducedMotion || activeTheme.motion === "none",
    )
    syncNativeChrome(activeTheme)
  }, [activeTheme, moyu.prefs.reducedMotion])
  if (moyu.error)
    return (
      <div className="recovery-screen">
        <ShieldCheck size={40} />
        <Heading level={1}>你的媒体库需要处理。</Heading>
        <p>{moyu.error}</p>
        <p>
          请确认浏览器已启用本地存储。MoYu
          不会用临时数据静默替换你已保存的媒体库。
        </p>
        <Button onClick={() => location.reload()}>重试存储</Button>
      </div>
    )
  if (!moyu.ready)
    return (
      <div className="loading-screen">
        <AudioLines size={40} />
        <span>正在打开你的空间……</span>
      </div>
    )
  return (
    <div
      data-material={activeTheme.material || "studio"}
      className={`app theme-${activeTheme.id} background-${activeTheme.background || "solid"} ${
        moyu.prefs.reducedMotion || activeTheme.motion === "none"
          ? "reduced-motion"
          : ""
      }`}
      style={
        {
          ...themeStyle(activeTheme),
          "--accent-ink": accessibleAccent(activeTheme.accent),
        } as React.CSSProperties
      }
    >
      <div className="ambient-backdrop" aria-hidden="true">
        <div />
        <div />
        <div />
      </div>
      <Button
        variant="primary"
        className="skip-link"
        onClick={() => document.getElementById("main-content")?.focus()}
      >
        跳转到主内容
      </Button>
      {drawer && (
        <Button
          variant="ghost"
          className="drawer-scrim"
          aria-label="收起侧栏抽屉"
          tabIndex={-1}
          onClick={() => setDrawer(false)}
        />
      )}
      <aside className={`sidebar rail ${drawer ? "expanded" : ""}`}>
        <Navigation
          page={page}
          links={links}
          navigate={navigate}
          rail
          expanded={drawer}
          onToggle={() => setDrawer(!drawer)}
          onImport={() => {
            setDrawer(false)
            onImport()
          }}
          onExpand={() => {
            setDrawer(false)
            setNowPlaying(true)
          }}
        />
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="breadcrumb">
            <IconButton
              label={mobileMenu ? "关闭导航" : "打开导航"}
              id="mobile-navigation-trigger"
              aria-expanded={mobileMenu}
              aria-controls={mobileMenu ? "mobile-navigation-panel" : undefined}
              className="mobile-menu-button"
              onClick={() => setMobileMenu(!mobileMenu)}
            >
              {mobileMenu ? <X size={20} /> : <Menu size={20} />}
            </IconButton>
            <span>MoYu</span>
            <strong>
              {page.startsWith("playlist")
                ? "播放列表"
                : page === "themes"
                  ? "外观"
                  : links.find((l) => l.id === page)?.name || "设置"}
            </strong>
          </div>
          <div className="topbar-actions">
            <div className="quick-theme">
              <Palette size={15} />
              <Select
                aria-label="应用主题"
                icon={<Palette size={20} />}
                title={`更换主题：${activeTheme.name}`}
                value={moyu.prefs.theme}
                onValueChange={(value) =>
                  void moyu.preferences({ theme: value })
                }
              >
                {[...themes, ...moyu.prefs.customs].map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="top-search">
              <Search size={16} />
              <Field
                aria-label="搜索所有音乐"
                placeholder="搜索你的音乐"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  if (page !== "library") navigate("library")
                }}
              />
            </div>
            <span className="topbar-divider" />
            <span
              className="local-status"
              role="status"
              aria-label={`连接状态：${
                connectivity === "offline"
                  ? "离线"
                  : connectivity === "reconnecting"
                    ? "重新连接中"
                    : "在线"
              }`}
            >
              <span className="status-dot" />
              {connectivity === "offline"
                ? "离线 · 本地功能就绪"
                : connectivity === "reconnecting"
                  ? "重新连接中"
                  : "在线 · 本地且私密"}
            </span>
            {pwa.installPrompt && !pwa.installed && (
              <IconButton label="安装 MoYu" onClick={() => void pwa.install()}>
                <Download size={19} />
              </IconButton>
            )}
            <IconButton label="MoYu 工作原理" onClick={() => setGuide(true)}>
              <CircleHelp size={19} />
            </IconButton>
            <IconButton label="导入音乐" onClick={onImport}>
              <Plus size={20} />
            </IconButton>
          </div>
        </header>
        <main id="main-content" tabIndex={-1}>
          {page === "home" && (
            <Home
              navigate={navigate}
              onImport={onImport}
              onRelink={onRelink}
              onExpand={() => setNowPlaying(true)}
            />
          )}
          {page === "library" && (
            <Library
              onImport={onImport}
              onRelink={onRelink}
              search={search}
              setSearch={setSearch}
              navigate={navigate}
            />
          )}
          {(page === "playlists" || page.startsWith("playlist/")) && (
            <Playlists
              id={page.split("/")[1]}
              navigate={navigate}
              onRelink={onRelink}
            />
          )}
          {page === "stats" && <Stats />}
          {page === "discover" && (
            <Discover
              onImport={onImport}
              onRelink={onRelink}
              navigate={navigate}
            />
          )}
          {page === "themes" && <Appearance preview={setPreview} />}
          {page === "settings" && <Settings />}
          {![
            "home",
            "library",
            "playlists",
            "stats",
            "discover",
            "themes",
            "settings",
          ].includes(page) &&
            !page.startsWith("playlist/") && (
              <div className="page">
                <Heading>这里没有这个空间。</Heading>
                <Button onClick={() => navigate("home")}>返回首页</Button>
              </div>
            )}
        </main>
      </div>
      <MiniPlayer
        onExpand={() => setNowPlaying(true)}
        onQueue={() => setQueue(true)}
        onSound={() => setSound(true)}
      />
      <nav className="mobile-nav" aria-label="移动端导航">
        {[
          ...links.filter((link) => link.id !== "discover"),
          { id: "themes", name: "外观", icon: Palette },
        ].map((l) => (
          <Button
            variant="ghost"
            key={l.id}
            className={page === l.id ? "active" : ""}
            onClick={() => navigate(l.id)}
          >
            <l.icon size={20} />
            <span>
              {l.name === "你的媒体库"
                ? "媒体库"
                : l.name === "收听统计"
                  ? "统计"
                  : l.name}
            </span>
          </Button>
        ))}
      </nav>
      {mobileMenu && (
        <Button
          variant="ghost"
          className="mobile-navigation-scrim"
          aria-label="收起导航面板"
          tabIndex={-1}
          onClick={() => setMobileMenu(false)}
        />
      )}
      <Modal
        open={mobileMenu}
        onClose={() => setMobileMenu(false)}
        title="你的空间"
        className="navigation-modal"
        modal={false}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          const focused = document.activeElement
          if (
            !focused ||
            focused === document.body ||
            focused.closest(".navigation-modal")
          )
            document.getElementById("mobile-navigation-trigger")?.focus()
        }}
      >
        <div id="mobile-navigation-panel" className="navigation-panel">
          <Navigation
            page={page}
            links={links}
            navigate={navigate}
            showBrand={false}
            onImport={() => {
              setMobileMenu(false)
              onImport()
            }}
            onExpand={() => {
              setMobileMenu(false)
              setNowPlaying(true)
            }}
          />
        </div>
      </Modal>
      <ImportDialog
        open={importOpen}
        onClose={() => {
          setImportOpen(false)
          setRelink(undefined)
        }}
        relink={relink}
      />
      <NowPlaying
        open={nowPlaying}
        onClose={() => setNowPlaying(false)}
        onQueue={() => {
          setNowPlaying(false)
          setQueue(true)
        }}
        onSound={() => setSound(true)}
      />
      <Guide open={guide} onClose={() => setGuide(false)} />
      <SoundStudio open={sound} onClose={() => setSound(false)} />
      <QueuePanel open={queue} onClose={() => setQueue(false)} />
      {moyu.toast && (
        <div className="toast" role="status">
          <span>{moyu.toast.message}</span>
          {moyu.toast.action && (
            <Button variant="primary" onClick={moyu.toast.action}>
              {moyu.toast.label}
            </Button>
          )}
        </div>
      )}
      {pwa.updateReady && (
        <div className="toast pwa-toast" role="status">
          <RefreshCw size={18} />
          <span>
            MoYu 更新已就绪。你的媒体库和已保存的音乐都会保留在此浏览器中。
          </span>
          <Button
            variant="primary"
            onClick={() => {
              if (
                !player.state.playing ||
                window.confirm(
                  "更新会重新加载 MoYu 并停止当前播放。现在更新吗？",
                )
              )
                void pwa.applyUpdate()
            }}
          >
            更新
          </Button>
        </div>
      )}
      {offlineIntro && (
        <div className="offline-intro" role="status">
          <WifiOff size={19} />
          <span>
            <strong>为离线收听做好准备。</strong>
            联网时打开一次
            MoYu，然后把音乐保存为离线副本，或保持对原始文件的可访问。浏览器存储与安装支持因设备而异。
          </span>
          <Button
            variant="primary"
            onClick={() => {
              setOfflineIntro(false)
              void moyu.preferences({ offlineIntroDismissed: true })
            }}
          >
            知道了
          </Button>
        </div>
      )}
      {moyu.prefs.companion && (
        <div className="companion" aria-label="MoYu 装饰伴侣">
          <span />
          <span />
        </div>
      )}
    </div>
  )
}
export default function App() {
  return (
    <Provider>
      <Shell />
    </Provider>
  )
}
