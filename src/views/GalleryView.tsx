import { useEffect, useMemo, useRef, useState } from 'react'
import { useWindowVirtualizer } from '@tanstack/react-virtual'
import type { Moment } from '../types/moment'
import { TYPE_LABELS } from '../types/moment'
import { getAccent } from '../presentation/accents'
import MomentDetail from './MomentDetail'
import { padNo, slashDate, useMediaQuery } from './viewMode'

interface Props {
  moments: Moment[]
  numbers: Map<string, number>
}

type Cell = { moment: Moment; units: 1 | 2 }

/** 贪心装行：每行容量 = 栏位数；每第 7 颗里的第 4 颗给双宽，制造杂志式节奏 */
function packRows(items: Moment[], capacity: number): Cell[][] {
  const rows: Cell[][] = []
  let row: Cell[] = []
  let used = 0
  items.forEach((m, i) => {
    const wantWide = capacity >= 2 && (m.layout === 'hero-media' || i % 7 === 3)
    const units: 1 | 2 = wantWide && capacity >= 2 ? 2 : 1
    if (used + units > capacity) {
      rows.push(row)
      row = []
      used = 0
    }
    row.push({ moment: m, units: units > capacity ? 1 : units })
    used += units > capacity ? 1 : units
  })
  if (row.length) rows.push(row)
  return rows
}

/** 无照片时的类型底板（生成艺术），音乐/游戏各有一张静物展画 */
const TYPE_PLATE: Partial<Record<Moment['type'], string>> = {
  music: '/art/plate-music.webp',
  mv: '/art/plate-music.webp',
  game_event: '/art/plate-game.webp',
}

/** 封面：首图 → 类型底板 → 季节艺术横幅 → 星图兜底 */
function coverOf(m: Moment): string {
  if (m.photos.length > 0) return m.photos[0].src
  const plate = TYPE_PLATE[m.type]
  if (plate) return plate
  return m.seasonTone !== 'none' ? `/art/season-${m.seasonTone}.webp` : '/art/star-chart.webp'
}

/**
 * 展廊模式：信息密度更高的杂志网格。
 * 窗口虚拟滚动 + 动态测高，几千颗贝壳也只渲染视口附近几行。
 */
export default function GalleryView({ moments, numbers }: Props) {
  const isLg = useMediaQuery('(min-width: 1024px)')
  const isSm = useMediaQuery('(min-width: 640px)')
  const capacity = isLg ? 3 : isSm ? 2 : 1
  const rows = useMemo(() => packRows(moments, capacity), [moments, capacity])

  const listRef = useRef<HTMLDivElement>(null)
  const [scrollMargin, setScrollMargin] = useState(0)
  useEffect(() => {
    if (listRef.current) setScrollMargin(listRef.current.offsetTop)
  }, [])
  const virtualizer = useWindowVirtualizer({
    count: rows.length,
    estimateSize: () => (isLg ? 460 : isSm ? 430 : 480),
    overscan: 4,
    gap: isSm ? 26 : 18,
    scrollMargin,
  })
  // react-virtual 在 ref 回调里同步测量会触发 React flushSync 警告；推迟到 rAF
  const measureRef = (el: HTMLElement | null) => {
    if (!el) return
    requestAnimationFrame(() => virtualizer.measureElement(el))
  }

  const [openId, setOpenId] = useState<string | null>(null)
  const open = moments.find((m) => m.id === openId) ?? null

  return (
    <section className="view-enter mx-auto max-w-6xl px-4 pb-24 sm:px-6" aria-label="展廊">
      <div className="view-panel">
        <div ref={listRef} style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
        {virtualizer.getVirtualItems().map((vr) => {
          const row = rows[vr.index]
          return (
            <div
              key={vr.key}
              data-index={vr.index}
              ref={measureRef}
              className="absolute top-0 left-0 w-full"
              style={{ transform: `translateY(${vr.start - virtualizer.options.scrollMargin}px)` }}
            >
              <div
                className="g-row-anim grid gap-[18px] sm:gap-[26px]"
                style={{ gridTemplateColumns: `repeat(${capacity}, minmax(0, 1fr))` }}
              >
                {row.map(({ moment: m, units }) => (
                  <GalleryCard
                    key={m.id}
                    moment={m}
                    no={numbers.get(m.id) ?? 0}
                    span={units}
                    onOpen={() => setOpenId(m.id)}
                  />
                ))}
              </div>
            </div>
          )
        })}
        </div>
      </div>
      <MomentDetail moment={open} no={open ? (numbers.get(open.id) ?? 0) : 0} onClose={() => setOpenId(null)} />
    </section>
  )
}

function GalleryCard({
  moment: m,
  no,
  span,
  onOpen,
}: {
  moment: Moment
  no: number
  span: 1 | 2
  onOpen: () => void
}) {
  return (
    <article
      className="g-card"
      data-span={span}
      style={{ gridColumn: `span ${span} / span ${span}`, '--accent': getAccent(m) } as React.CSSProperties}
      role="button"
      tabIndex={0}
      aria-label={`查看 ${m.title} 详情`}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen()
        }
      }}
    >
      <div className="g-card__cover">
        <img src={coverOf(m)} alt="" loading="lazy" decoding="async" onError={(e) => (e.currentTarget.style.opacity = '0')} />
        <span className="g-card__type">{TYPE_LABELS[m.type]}</span>
        <span className="g-card__no" aria-hidden="true">
          {padNo(no)}
        </span>
      </div>
      <div className="g-card__body">
        <div className="g-card__meta">
          <time dateTime={m.date}>{slashDate(m.date)}</time>
          <span className="g-card__by">{m.authors.join(' · ')}</span>
        </div>
        <h3 className="g-card__title">{m.title}</h3>
        <p className="g-card__summary">{m.summary}</p>
        <div className="g-card__tags">
          {m.subjects.slice(0, 3).map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      </div>
      <span className="g-card__frame" aria-hidden="true" />
    </article>
  )
}
