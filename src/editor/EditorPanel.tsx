import { useMemo, useState } from 'react'
import type { Moment } from '../types/moment'
import { exportMomentsJson, saveMomentsToDisk } from './api'
import MomentForm from './MomentForm'

interface Props {
  moments: Moment[]
  /** 保存成功后同步到 App 状态 */
  onSaved: (moments: Moment[]) => void
  onClose: () => void
}

function newMoment(): Moment {
  return {
    id: `m-${Date.now().toString(36)}`,
    title: '新的记忆',
    date: new Date().toISOString().slice(0, 10),
    seasonTone: 'none',
    type: 'other',
    subjects: [],
    authors: [],
    summary: '',
    embeds: [],
    links: [],
    photos: [],
  }
}

type Status = { kind: 'ok' | 'err' | 'busy'; text: string } | null

/** 本地开发编辑器（仅 DEV 渲染）：增删改 → 保存写回 src/data/moments.json */
export default function EditorPanel({ moments, onSaved, onClose }: Props) {
  const [draft, setDraft] = useState<Moment[]>(() => JSON.parse(JSON.stringify(moments)))
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>(null)

  const sorted = useMemo(() => [...draft].sort((a, b) => b.date.localeCompare(a.date)), [draft])
  const selected = draft.find((m) => m.id === selectedId) ?? null
  const dirty = JSON.stringify(draft) !== JSON.stringify(moments)

  const notify = (s: Status) => {
    setStatus(s)
    if (s && s.kind !== 'busy') setTimeout(() => setStatus(null), 4000)
  }

  const update = (next: Moment) => setDraft((d) => d.map((m) => (m.id === next.id ? next : m)))

  const addNode = () => {
    const m = newMoment()
    setDraft((d) => [...d, m])
    setSelectedId(m.id)
  }

  const removeNode = (id: string) => {
    const target = draft.find((m) => m.id === id)
    if (!target) return
    if (!window.confirm(`删除「${target.title}」？此操作在保存前可反悔（关闭面板即放弃草稿）。`)) return
    setDraft((d) => d.filter((m) => m.id !== id))
    if (selectedId === id) setSelectedId(null)
  }

  const save = async () => {
    notify({ kind: 'busy', text: '正在写入 moments.json …' })
    try {
      await saveMomentsToDisk(draft)
      onSaved(JSON.parse(JSON.stringify(draft)))
      notify({ kind: 'ok', text: `已写入 ${draft.length} 个节点到 src/data/moments.json` })
    } catch (err) {
      notify({ kind: 'err', text: String(err) })
    }
  }

  return (
    <div className="fixed inset-y-0 right-0 z-40 flex w-[440px] max-w-full flex-col border-l border-thread bg-paper shadow-[-12px_0_40px_rgb(58_54_48/0.15)]">
      {/* 头 */}
      <div className="flex items-center justify-between border-b border-thread/70 px-4 py-3">
        <div>
          <p className="font-display text-base font-semibold">编辑记忆</p>
          <p className="text-[11px] text-ink-soft">仅本地 dev · 保存即写入 src/data/moments.json</p>
        </div>
        <button onClick={onClose} aria-label="关闭编辑器" className="text-xl text-ink-soft hover:text-ink">
          ×
        </button>
      </div>

      {/* 工具栏 */}
      <div className="flex flex-wrap items-center gap-2 border-b border-thread/70 px-4 py-2.5 text-xs">
        <button onClick={addNode} className="rounded-full border border-thread bg-white/70 px-3 py-1 hover:border-ink-soft">
          + 新增节点
        </button>
        <button
          onClick={save}
          className="rounded-full bg-ink px-3 py-1 text-paper transition-opacity hover:opacity-85 disabled:opacity-40"
          disabled={!dirty}
        >
          保存到 moments.json{dirty ? ' ●' : ''}
        </button>
        <button onClick={() => exportMomentsJson(draft)} className="rounded-full border border-thread bg-white/70 px-3 py-1 hover:border-ink-soft">
          导出备份
        </button>
        <button
          onClick={() => setDraft(JSON.parse(JSON.stringify(moments)))}
          disabled={!dirty}
          className="rounded-full border border-thread bg-white/70 px-3 py-1 hover:border-ink-soft disabled:opacity-40"
        >
          放弃改动
        </button>
      </div>

      {status && (
        <p
          className={`px-4 py-2 text-xs ${
            status.kind === 'err' ? 'bg-red-900/10 text-red-900' : status.kind === 'ok' ? 'bg-spring/15 text-ink' : 'text-ink-soft'
          }`}
        >
          {status.text}
        </p>
      )}

      {/* 节点列表 + 表单 */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <ul className="border-b border-thread/70">
          {sorted.map((m) => (
            <li
              key={m.id}
              className={`group flex cursor-pointer items-baseline gap-2 px-4 py-2 text-sm hover:bg-paper-warm/70 ${
                m.id === selectedId ? 'bg-paper-warm' : ''
              }`}
              onClick={() => setSelectedId(m.id === selectedId ? null : m.id)}
            >
              <time className="shrink-0 text-[11px] text-ink-soft">{m.date}</time>
              <span className="min-w-0 flex-1 truncate">{m.title}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  removeNode(m.id)
                }}
                className="shrink-0 text-[11px] text-red-800/0 transition-colors group-hover:text-red-800/60 hover:!text-red-800"
              >
                删除
              </button>
            </li>
          ))}
        </ul>

        {selected ? (
          <div className="px-4">
            <p className="mt-3 text-[11px] text-ink-soft">id：{selected.id}</p>
            <MomentForm value={selected} onChange={update} />
          </div>
        ) : (
          <p className="px-4 py-8 text-center text-xs text-ink-soft">从上方选择一个节点开始编辑，或新增一颗贝壳。</p>
        )}
      </div>
    </div>
  )
}
