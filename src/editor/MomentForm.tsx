import { useState } from 'react'
import type { Embed, Moment, MomentLink, Photo } from '../types/moment'
import { SEASON_LABELS, TYPE_LABELS, type MomentType, type SeasonTone } from '../types/moment'
import { SKIN_NAMES } from '../presentation/skins/registry'
import { uploadImage } from './api'

interface Props {
  value: Moment
  onChange: (m: Moment) => void
}

const input =
  'w-full rounded-md border border-thread bg-white/80 px-2.5 py-1.5 text-sm outline-none focus:border-ink-soft'
const label = 'mt-4 block text-[11px] tracking-wider text-ink-soft'

function Field({ label: text, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className={label}>
      <span>{text}</span>
      {children}
    </label>
  )
}

/** 逗号分隔的字符串数组编辑 */
function ListInput({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  return (
    <input
      className={input}
      defaultValue={value.join(', ')}
      placeholder={placeholder ?? '逗号分隔'}
      onBlur={(e) =>
        onChange(
          e.target.value
            .split(/[,，]/)
            .map((s) => s.trim())
            .filter(Boolean),
        )
      }
    />
  )
}

/** 图片上传按钮（仅 DEV）：选择 → 上传 → 回填路径 */
function UploadButton({ onDone }: { onDone: (path: string) => void }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  return (
    <span className="inline-flex items-center gap-2">
      <label className="cursor-pointer rounded-md border border-thread bg-white/70 px-2.5 py-1.5 text-xs text-ink-soft hover:border-ink-soft">
        {busy ? '上传中…' : '上传图片'}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          disabled={busy}
          onChange={async (e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (!file) return
            setBusy(true)
            setErr('')
            try {
              onDone(await uploadImage(file))
            } catch (ex) {
              setErr(String(ex instanceof Error ? ex.message : ex))
            } finally {
              setBusy(false)
            }
          }}
        />
      </label>
      {err && <span className="text-[11px] text-red-800/80">{err}</span>}
    </span>
  )
}

/** 路径输入 + 上传 + 缩略预览 */
function ImagePathInput({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  return (
    <span className="flex items-center gap-2">
      {value && <img src={value} alt="" className="h-10 w-14 shrink-0 rounded border border-thread object-cover" />}
      <input className={input} value={value} placeholder={placeholder ?? '/photos/xxx.webp'} onChange={(e) => onChange(e.target.value)} />
      <UploadButton onDone={onChange} />
    </span>
  )
}

export default function MomentForm({ value: m, onChange }: Props) {
  const set = <K extends keyof Moment>(key: K, v: Moment[K]) => onChange({ ...m, [key]: v })

  const setRow = <T,>(key: 'embeds' | 'links' | 'photos', i: number, patch: Partial<T>) =>
    set(key, (m[key] as T[]).map((row, j) => (j === i ? { ...row, ...patch } : row)) as never)
  const addRow = <T,>(key: 'embeds' | 'links' | 'photos', row: T) => set(key, [...(m[key] as T[]), row] as never)
  const delRow = (key: 'embeds' | 'links' | 'photos', i: number) =>
    set(key, (m[key] as unknown[]).filter((_, j) => j !== i) as never)

  return (
    <div className="pb-6">
      <Field label="标题">
        <input className={input} value={m.title} onChange={(e) => set('title', e.target.value)} />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="日期">
          <input className={input} type="date" value={m.date} onChange={(e) => set('date', e.target.value)} />
        </Field>
        <Field label="季节">
          <select className={input} value={m.seasonTone} onChange={(e) => set('seasonTone', e.target.value as SeasonTone)}>
            {(Object.keys(SEASON_LABELS) as SeasonTone[]).map((s) => (
              <option key={s} value={s}>
                {SEASON_LABELS[s] || '无'}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="类型">
          <select className={input} value={m.type} onChange={(e) => set('type', e.target.value as MomentType)}>
            {(Object.keys(TYPE_LABELS) as MomentType[]).map((t) => (
              <option key={t} value={t}>
                {TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="皮肤 skin">
          <select className={input} value={m.skin ?? ''} onChange={(e) => set('skin', e.target.value || undefined)}>
            <option value="">（按类型默认）</option>
            {SKIN_NAMES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="密度 density（首层预算）">
          <select className={input} value={m.density ?? 'standard'} onChange={(e) => set('density', e.target.value as Moment['density'])}>
            <option value="compact">compact · 简签（无媒体）</option>
            <option value="standard">standard · 标准</option>
            <option value="feature">feature · 主推（大图/媒体）</option>
          </select>
        </Field>
        <Field label="版式 layout">
          <select className={input} value={m.layout ?? ''} onChange={(e) => set('layout', (e.target.value || undefined) as Moment['layout'])}>
            {['', 'standard', 'hero-media', 'media-first', 'compact'].map((l) => (
              <option key={l} value={l}>
                {l || '（默认）'}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="强调色 accent（可选）">
        <input className={input} value={m.accent ?? ''} placeholder="#dfa43c" onChange={(e) => set('accent', e.target.value || undefined)} />
      </Field>

      <Field label="一句话 summary">
        <textarea className={`${input} min-h-16`} value={m.summary} onChange={(e) => set('summary', e.target.value)} />
      </Field>

      <Field label="题材 subjects">
        <ListInput value={m.subjects} onChange={(v) => set('subjects', v)} />
      </Field>
      <Field label="作者 authors">
        <ListInput value={m.authors} onChange={(v) => set('authors', v)} />
      </Field>

      {/* ---- 音乐向 ---- */}
      <p className="mt-6 border-t border-thread/70 pt-3 text-[11px] tracking-wider text-ink-soft">音乐向（可选）</p>
      <div className="grid grid-cols-2 gap-3">
        <Field label="曲名 trackTitle">
          <input className={input} value={m.trackTitle ?? ''} onChange={(e) => set('trackTitle', e.target.value || undefined)} />
        </Field>
        <Field label="艺术家 artistName">
          <input className={input} value={m.artistName ?? ''} onChange={(e) => set('artistName', e.target.value || undefined)} />
        </Field>
        <Field label="专辑 album">
          <input className={input} value={m.album ?? ''} onChange={(e) => set('album', e.target.value || undefined)} />
        </Field>
        <Field label="时长 duration">
          <input className={input} value={m.duration ?? ''} placeholder="4:12" onChange={(e) => set('duration', e.target.value || undefined)} />
        </Field>
      </div>
      <Field label="试听链接 listenUrl">
        <input className={input} value={m.listenUrl ?? ''} onChange={(e) => set('listenUrl', e.target.value || undefined)} />
      </Field>

      {/* ---- 游戏向 ---- */}
      <p className="mt-6 border-t border-thread/70 pt-3 text-[11px] tracking-wider text-ink-soft">游戏向（可选）</p>
      <div className="grid grid-cols-3 gap-3">
        <Field label="游戏 gameTitle">
          <input className={input} value={m.gameTitle ?? ''} onChange={(e) => set('gameTitle', e.target.value || undefined)} />
        </Field>
        <Field label="活动 eventName">
          <input className={input} value={m.eventName ?? ''} onChange={(e) => set('eventName', e.target.value || undefined)} />
        </Field>
        <Field label="版本 patch">
          <input className={input} value={m.patch ?? ''} placeholder="Ver 2.4" onChange={(e) => set('patch', e.target.value || undefined)} />
        </Field>
      </div>

      {/* ---- embeds ---- */}
      <p className="mt-6 border-t border-thread/70 pt-3 text-[11px] tracking-wider text-ink-soft">内嵌 embeds</p>
      {m.embeds.map((e, i) => (
        <div key={i} className="mt-2 space-y-2 rounded-lg border border-thread/60 p-2.5">
          <div className="flex gap-2">
            <select
              className={`${input} w-28`}
              value={e.platform}
              onChange={(ev) => setRow<Embed>('embeds', i, { platform: ev.target.value as Embed['platform'] })}
            >
              <option value="bilibili">bilibili</option>
              <option value="youtube">youtube</option>
              <option value="other">other</option>
            </select>
            <input className={input} value={e.bvid ?? ''} placeholder="bvid（B 站）" onChange={(ev) => setRow<Embed>('embeds', i, { bvid: ev.target.value || undefined })} />
            <button className="shrink-0 text-xs text-red-800/70 hover:text-red-800" onClick={() => delRow('embeds', i)}>
              删除
            </button>
          </div>
          <input className={input} value={e.url} placeholder="原始链接 url" onChange={(ev) => setRow<Embed>('embeds', i, { url: ev.target.value })} />
          <input className={input} value={e.title ?? ''} placeholder="标题（可选）" onChange={(ev) => setRow<Embed>('embeds', i, { title: ev.target.value || undefined })} />
          <ImagePathInput
            value={e.poster ?? ''}
            placeholder="首帧 poster（/photos/xxx.webp，留空用首张相纸兜底）"
            onChange={(v) => setRow<Embed>('embeds', i, { poster: v || undefined })}
          />
        </div>
      ))}
      <button className="mt-2 text-xs text-ink-soft underline underline-offset-4 hover:text-ink" onClick={() => addRow<Embed>('embeds', { platform: 'bilibili', url: '' })}>
        + 添加内嵌
      </button>

      {/* ---- links ---- */}
      <p className="mt-6 border-t border-thread/70 pt-3 text-[11px] tracking-wider text-ink-soft">外链 links</p>
      {m.links.map((l, i) => (
        <div key={i} className="mt-2 flex gap-2">
          <input className={`${input} w-32`} value={l.label} placeholder="显示文字" onChange={(ev) => setRow<MomentLink>('links', i, { label: ev.target.value })} />
          <input className={input} value={l.url} placeholder="https://…" onChange={(ev) => setRow<MomentLink>('links', i, { url: ev.target.value })} />
          <button className="shrink-0 text-xs text-red-800/70 hover:text-red-800" onClick={() => delRow('links', i)}>
            删除
          </button>
        </div>
      ))}
      <button className="mt-2 text-xs text-ink-soft underline underline-offset-4 hover:text-ink" onClick={() => addRow<MomentLink>('links', { label: '', url: '' })}>
        + 添加外链
      </button>

      {/* ---- photos ---- */}
      <p className="mt-6 border-t border-thread/70 pt-3 text-[11px] tracking-wider text-ink-soft">
        相纸 photos（填 /photos/… 路径，或点「上传图片」自动落盘 public/photos/user/）
      </p>
      {m.photos.map((p, i) => (
        <div key={i} className="mt-2 space-y-2 rounded-lg border border-thread/60 p-2.5">
          <div className="flex gap-2">
            <input className={`${input} w-28`} value={p.id} placeholder="id" onChange={(ev) => setRow<Photo>('photos', i, { id: ev.target.value })} />
            <span className="flex-1">
              <ImagePathInput value={p.src} onChange={(v) => setRow<Photo>('photos', i, { src: v })} />
            </span>
            <button className="shrink-0 text-xs text-red-800/70 hover:text-red-800" onClick={() => delRow('photos', i)}>
              删除
            </button>
          </div>
          <input className={input} value={p.alt} placeholder="alt 描述" onChange={(ev) => setRow<Photo>('photos', i, { alt: ev.target.value })} />
          <input className={input} value={p.caption ?? ''} placeholder="标注（可选）" onChange={(ev) => setRow<Photo>('photos', i, { caption: ev.target.value || undefined })} />
        </div>
      ))}
      <button
        className="mt-2 text-xs text-ink-soft underline underline-offset-4 hover:text-ink"
        onClick={() => addRow<Photo>('photos', { id: `p${Date.now().toString(36)}`, src: '', alt: '' })}
      >
        + 添加相纸
      </button>

      {/* ---- 高级 ---- */}
      <p className="mt-6 border-t border-thread/70 pt-3 text-[11px] tracking-wider text-ink-soft">高级（可选）</p>
      <Field label="customCss（选择器自动加 #moment-id 前缀）">
        <textarea
          className={`${input} min-h-20 font-mono text-xs`}
          value={m.customCss ?? ''}
          placeholder={'.moment-title { letter-spacing: .05em }'}
          onChange={(e) => set('customCss', e.target.value || undefined)}
        />
      </Field>
      <ModulesEditor value={m} onChange={onChange} />
    </div>
  )
}

/** modules JSON 文本域（高级用户）：合法数组才写入 */
function ModulesEditor({ value: m, onChange }: Props) {
  const text = m.modules ? JSON.stringify(m.modules, null, 2) : ''
  const error =
    text && (() => {
      try {
        const v = JSON.parse(text)
        return Array.isArray(v) ? null : 'modules 必须是数组'
      } catch {
        return 'JSON 不合法，尚未生效'
      }
    })()

  return (
    <Field label="modules JSON（留空则走默认编排）">
      <textarea
        className={`${input} min-h-28 font-mono text-xs`}
        defaultValue={text}
        placeholder={'[\n  { "type": "quote", "props": { "text": "…" } },\n  { "type": "photos" }\n]'}
        onBlur={(e) => {
          const t = e.target.value.trim()
          if (!t) return onChange({ ...m, modules: undefined })
          try {
            const v = JSON.parse(t)
            if (Array.isArray(v)) onChange({ ...m, modules: v })
          } catch {
            /* 非法 JSON 不写入，界面提示由下次渲染给出 */
          }
        }}
      />
      {error && <span className="mt-1 block text-[11px] text-red-800/80">{error}</span>}
    </Field>
  )
}
