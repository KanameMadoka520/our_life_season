import type { CSSProperties } from 'react'
import type { MomentType } from '../types/moment'
import { TYPE_LABELS } from '../types/moment'
import type { MomentFilters } from '../utils/filters'
import { isFiltering } from '../utils/filters'

interface Props {
  subjects: string[]
  authors: string[]
  types: MomentType[]
  filters: MomentFilters
  onChange: (next: MomentFilters) => void
}

/** 各筛选组的徽章色（学 03/06 帧：路牌与贴纸星的薄荷 / 金光 / 橘红） */
const GROUP_TONE = {
  subject: 'var(--color-summer)',
  author: 'var(--color-star-cyan)',
  type: 'var(--color-lime-mint)',
} as const

function Chip({
  active,
  onClick,
  delay,
  children,
}: {
  active: boolean
  onClick: () => void
  /** 首次入场的交错延迟 */
  delay?: string
  children: React.ReactNode
}) {
  return (
    <button onClick={onClick} data-active={active} className="filter-chip" style={delay ? { animationDelay: delay } : undefined}>
      {children}
    </button>
  )
}

function Group({
  label,
  en,
  tone,
  children,
}: {
  label: string
  en: string
  tone: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
      <span className="w-auto min-w-24 shrink-0 text-[10px] tracking-[0.2em] whitespace-nowrap text-ink-soft uppercase">
        {en} <i className="opacity-45 not-italic">//</i> <span className="font-display text-sm normal-case italic">{label}</span>
      </span>
      <div className="flex flex-wrap gap-2" style={{ '--chip-tone': tone } as CSSProperties}>
        {children}
      </div>
    </div>
  )
}

/** 筛选条：题材 / 作者 / 类型，像从一串串珠子里挑出一串 */
export default function FilterBar({ subjects, authors, types, filters, onChange }: Props) {
  const toggle = <K extends keyof MomentFilters>(key: K, value: MomentFilters[K]) =>
    onChange({ ...filters, [key]: filters[key] === value ? null : value })

  return (
    <section className="view-enter mx-auto max-w-3xl px-6 pb-10">
      <div className="space-y-3 rounded-2xl border border-white/50 bg-paper-warm px-5 py-4 shadow-[0_8px_30px_-14px_rgb(58_54_48/0.25)]">
        {/* 关键字搜索：标题 / 简介 / 题材 / 作者 */}
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <span className="w-auto min-w-24 shrink-0 text-[10px] tracking-[0.2em] whitespace-nowrap text-ink-soft uppercase">
            Find <i className="opacity-45 not-italic">//</i> <span className="font-display text-sm normal-case italic">搜索</span>
          </span>
          <input
            type="search"
            value={filters.q}
            onChange={(e) => onChange({ ...filters, q: e.target.value })}
            placeholder="搜标题、简介、题材、作者…"
            className="filter-search"
            aria-label="搜索记忆"
          />
        </div>
        <Group label="题材" en="Subject" tone={GROUP_TONE.subject}>
          {subjects.map((s, i) => (
            <Chip key={s} active={filters.subject === s} onClick={() => toggle('subject', s)} delay={`${i * 35}ms`}>
              {s}
            </Chip>
          ))}
        </Group>
        <Group label="作者" en="Source" tone={GROUP_TONE.author}>
          {authors.map((a, i) => (
            <Chip key={a} active={filters.author === a} onClick={() => toggle('author', a)} delay={`${subjects.length * 35 + i * 35}ms`}>
              {a}
            </Chip>
          ))}
        </Group>
        <Group label="类型" en="Type" tone={GROUP_TONE.type}>
          {types.map((t, i) => (
            <Chip key={t} active={filters.type === t} onClick={() => toggle('type', t)} delay={`${(subjects.length + authors.length) * 35 + i * 35}ms`}>
              {TYPE_LABELS[t]}
            </Chip>
          ))}
          {isFiltering(filters) && (
            <button
              onClick={() => onChange({ subject: null, author: null, type: null, q: '' })}
              className="filter-clear"
            >
              清空筛选
            </button>
          )}
        </Group>
      </div>
    </section>
  )
}
