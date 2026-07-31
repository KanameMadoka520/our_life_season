import { useState } from 'react'
import type { Moment } from '../types/moment'
import EditorPanel from './EditorPanel'

interface Props {
  moments: Moment[]
  onSaved: (moments: Moment[]) => void
}

/** 编辑器入口：固定角落按钮（仅 import.meta.env.DEV 时由 App 渲染） */
export default function EditorLauncher({ moments, onSaved }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 left-6 z-40 rounded-full border border-thread bg-paper/90 px-4 py-2 text-xs text-ink-soft shadow-[0_4px_16px_rgb(58_54_48/0.15)] backdrop-blur-sm transition-colors hover:border-ink-soft hover:text-ink"
        title="本地开发编辑器（生产构建不包含）"
      >
        ✎ 编辑记忆
      </button>
      {open && <EditorPanel moments={moments} onSaved={onSaved} onClose={() => setOpen(false)} />}
    </>
  )
}
