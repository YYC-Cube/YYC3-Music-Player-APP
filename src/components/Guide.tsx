/** Friendly guide that explains every part of AURA. Copyright (c) 2026 Develofer2. MIT License. */
import {
  Home,
  Library,
  ListMusic,
  Sparkles,
  ChartNoAxesColumnIncreasing,
  Palette,
  Disc3,
  SlidersHorizontal,
  Plus,
  Search,
  Keyboard,
  ShieldCheck,
} from "lucide-react"
import { Modal } from "./ui"

const sections = [
  {
    icon: Plus,
    title: "添加你的音乐",
    text: "点顶部的 + 按钮，然后把歌曲或整个文件夹拖进来。所有内容都保存在这台设备上，不会上传任何东西。",
  },
  {
    icon: Home,
    title: "首页",
    text: "你的起点。按下“开始聆听”，查看最近添加的内容，并快速进入你的播放列表。",
  },
  {
    icon: Library,
    title: "你的曲库",
    text: "所有曲目汇集一处。搜索、排序、用心形图标收藏，还可以在行内菜单里编辑详细信息。",
  },
  {
    icon: ListMusic,
    title: "播放列表",
    text: "为任何时刻创建一份合辑。打开播放列表即可重新排序、重命名或播放。",
  },
  {
    icon: Sparkles,
    title: "心情与发现",
    text: "选择一种心情或用途，AURA 会用你自己的音乐生成一份合辑，还能看到每首歌入选的原因。",
  },
  {
    icon: ChartNoAxesColumnIncreasing,
    title: "聆听统计",
    text: "来自你真实收听的数据，例如播放分钟数和最常听的曲目。只保存在这台设备上。",
  },
  {
    icon: Palette,
    title: "外观",
    text: "更换应用的整体外观，也可以用顶部的配色按钮快速切换。",
  },
  {
    icon: Disc3,
    title: "聆听画布",
    text: "点击播放器封面即可打开。用右上角的“画布样式”在封面、黑胶、CD、波形等模式间切换；“自定义这个画布”可调整速度、强度和配色。",
  },
  {
    icon: SlidersHorizontal,
    title: "音效工作室",
    text: "在播放器中打开“音效”，用均衡器、预设、混响和立体声宽度塑造你的声音。",
  },
  {
    icon: Search,
    title: "搜索",
    text: "在顶部搜索栏输入，即可找到任意歌曲、艺术家或专辑。",
  },
  {
    icon: Keyboard,
    title: "快捷键",
    text: "空格键播放或暂停；Alt + 方向键切换曲目；Ctrl 或 Cmd + K 跳到搜索。",
  },
  {
    icon: ShieldCheck,
    title: "你的隐私",
    text: "安装后 AURA 可完全离线使用。在设置中备份曲库信息，永远不会丢失你的播放列表。",
  },
]

export default function Guide({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="欢迎来到 AURA"
      description="用最简单的话，带你快速了解每个功能。"
      className="guide-modal"
    >
      <ol className="guide-list">
        {sections.map((s) => (
          <li key={s.title}>
            <span className="guide-icon">
              <s.icon size={18} />
            </span>
            <span>
              <strong>{s.title}</strong>
              <small>{s.text}</small>
            </span>
          </li>
        ))}
      </ol>
    </Modal>
  )
}
