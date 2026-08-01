import type { MomentType, SeasonTone } from '../types/moment'
import { SEASON_LABELS, TYPE_LABELS } from '../types/moment'
import type { MomentFilters } from '../utils/filters'
import { isFiltering } from '../utils/filters'
import { VIEW_MODES, type ViewMode } from '../views/viewMode'

interface Props {
  subjects: string[]
  authors: string[]
  types: MomentType[]
  seasons: SeasonTone[]
  filters: MomentFilters
  onChange: (next: MomentFilters) => void
  /** 挑线台合并排版切换 */
  view: ViewMode
  onViewChange: (v: ViewMode) => void
  count: number
}

/** 票根 chip：两侧打孔；active = 珊瑚填充（珊瑚=强调态） */
function Ticket({
  active,
  onClick,
  delay,
  children,
}: {
  active: boolean
  onClick: () => void
  delay?: string
  children: React.ReactNode
}) {
  return (
    <button onClick={onClick} data-active={active} className="ticket-chip" style={delay ? { animationDelay: delay } : undefined}>
      {children}
    </button>
  )
}

/** 季节票根：active 时变成日光黄贴纸星（V2 签名细节） */
function SeasonTicket({
  season,
  active,
  onClick,
  delay,
}: {
  season: SeasonTone
  active: boolean
  onClick: () => void
  delay?: string
}) {
  return (
    <button
      onClick={onClick}
      data-active={active}
      className="ticket-chip ticket-chip--season"
      style={delay ? { animationDelay: delay } : undefined}
      aria-label={`按季节筛选：${SEASON_LABELS[season]}`}
    >
      {SEASON_LABELS[season]}
    </button>
  )
}

/** 组标签：行李吊牌（斜切角 + 眼孔） */
function GroupTag({ label, en, children }: { label: string; en: string; children: React.ReactNode }) {
  return (
    <div className="deck-group">
      <span className="deck-tag">
        <i className="deck-tag-eye" aria-hidden="true" />
        {en} <em>//</em> {label}
      </span>
      <div className="deck-chips">{children}</div>
    </div>
  )
}

/**
 * 挑线台（V2 第 02 屏）：筛选 + 排版切换合一。
 * 票根被丝线穿过；active 不只是变色——它是路径上的发光节点。
 */
export default function FilterBar({
  subjects,
  authors,
  types,
  seasons,
  filters,
  onChange,
  view,
  onViewChange,
  count,
}: Props) {
  const toggle = <K extends keyof MomentFilters>(key: K, value: MomentFilters[K]) =>
    onChange({ ...filters, [key]: filters[key] === value ? null : value })

  let chipIndex = 0
  const nextDelay = () => `${chipIndex++ * 30}ms`

  return (
    <section className="view-enter mx-auto max-w-4xl px-6 pb-12" aria-label="挑线台">
      {/* 章节头：编号 + 大标题 + 珊瑚下划线 + 气泡注 */}
      <header className="relative mb-6">
        <p className="text-[11px] tracking-[0.3em] text-coral uppercase">
          01 <i className="opacity-50 not-italic">/</i> Pick a thread
        </p>
        <h2 className="mt-1 font-display text-3xl font-semibold tracking-[0.08em] text-ink sm:text-4xl">
          筛选这一串
          <svg className="deck-underline" viewBox="0 0 240 12" aria-hidden="true">
            <path d="M4 8 C 70 3, 160 12, 236 6" fill="none" stroke="var(--color-coral)" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </h2>
        <p className="mt-2 text-sm text-ink-soft">从题材、来源与季节里，挑出现在想重温的那一串。</p>
        <span className="deck-bubble" aria-hidden="true">
          筛选后，
          <br />
          线仍然连着。
        </span>
      </header>

      {/* 票根板 */}
      <div className="deck-board">
        <div className="deck-group">
          <span className="deck-tag">
            <i className="deck-tag-eye" aria-hidden="true" />
            Find <em>//</em> 搜索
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
        <GroupTag label="题材" en="Subject">
          {subjects.map((s) => (
            <Ticket key={s} active={filters.subject === s} onClick={() => toggle('subject', s)} delay={nextDelay()}>
              {s}
            </Ticket>
          ))}
        </GroupTag>
        <GroupTag label="来源" en="Source">
          {authors.map((a) => (
            <Ticket key={a} active={filters.author === a} onClick={() => toggle('author', a)} delay={nextDelay()}>
              {a}
            </Ticket>
          ))}
        </GroupTag>
        <div className="deck-row-2">
          <GroupTag label="类型" en="Type">
            {types.map((t) => (
              <Ticket key={t} active={filters.type === t} onClick={() => toggle('type', t)} delay={nextDelay()}>
                {TYPE_LABELS[t]}
              </Ticket>
            ))}
          </GroupTag>
          <GroupTag label="季节" en="Season">
            {seasons.map((s) => (
              <SeasonTicket key={s} season={s} active={filters.season === s} onClick={() => toggle('season', s)} delay={nextDelay()} />
            ))}
          </GroupTag>
        </div>
        {isFiltering(filters) && (
          <button onClick={() => onChange({ subject: null, author: null, type: null, season: null, q: '' })} className="filter-clear">
            清空筛选
          </button>
        )}
      </div>

      {/* 排版切换：极简文字页签，active 珊瑚下划线 */}
      <nav className="deck-views" aria-label="排版模式">
        {VIEW_MODES.map((v) => (
          <button key={v.id} role="tab" aria-selected={view === v.id} data-active={view === v.id} className="deck-view-tab" onClick={() => onViewChange(v.id)} title={v.hint}>
            <span className="deck-view-tab__zh">{v.zh}</span>
            <span className="deck-view-tab__en">{v.en}</span>
          </button>
        ))}
      </nav>

      {/* 计数：丝线上的小结 */}
      <p className="deck-count" aria-live="polite">
        <span className="deck-count-line" aria-hidden="true" />
        <b>{count}</b> 颗记忆
        <span className="deck-count-line" aria-hidden="true" />
      </p>
    </section>
  )
}
