/** Copyright (c) 2026 Develofer2. MIT License. */
import { useState } from "react"
import { Heart, Plus } from "lucide-react"
import {
  Artwork,
  Button,
  Field,
  Heading,
  IconButton,
  Modal,
  Select,
  Slider,
} from "./ui"
/** Standalone interactive kit specimen. No playback or library providers required. */
export default function KitPreview() {
  const [open, setOpen] = useState(false),
    [value, setValue] = useState(0.5)
  return (
    <div className="page">
      <Heading level={1}>AURA 组件套件</Heading>
      <section className="chart-card">
        <Heading>操作</Heading>
        <div className="hero-actions">
          <Button variant="primary">
            <Plus size={16} />
            导入音乐
          </Button>
          <Button>次要</Button>
          <Button variant="ghost">轻量操作</Button>
          <Button variant="danger">移除</Button>
          <Button disabled>不可用</Button>
          <IconButton label="收藏">
            <Heart size={18} />
          </IconButton>
        </div>
      </section>
      <section className="chart-card form-stack">
        <Heading>表单控件</Heading>
        <label>
          播放列表名称
          <Field placeholder="深夜时光" />
        </label>
        <Select aria-label="示例下拉框">
          <option>午夜录音室</option>
          <option>模拟灵魂</option>
        </Select>
        <Slider
          label="示例音量"
          min={0}
          max={1}
          step={0.01}
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
        />
        <label className="check-label">
          <Field type="checkbox" />
          减少动态效果
        </label>
      </section>
      <section className="chart-card">
        <Heading>封面与对话框</Heading>
        <div className="hero-actions">
          <Artwork title="本地生成的备用封面" />
          <Button onClick={() => setOpen(true)}>打开无障碍对话框</Button>
        </div>
      </section>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="你的空间"
        description="键盘焦点会停留在这个对话框内，按 Esc 关闭。"
      >
        <Button variant="primary" onClick={() => setOpen(false)}>
          完成
        </Button>
      </Modal>
    </div>
  )
}
