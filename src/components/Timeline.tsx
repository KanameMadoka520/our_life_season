import { useMemo, useState } from 'react'
import type { Moment, SeasonTone } from '../types/moment'
import { SEASON_LABELS } from '../types/moment'
import WindingThread from '../fx/WindingThread'
import MomentDetail from '../views/MomentDetail'
import EmptyState from './EmptyState'
import MomentCard from './MomentCard'

interface Props {
  moments: Moment[]
  filtering: boolean
  /** id → 全时间线序号（1 起，按日期升序编） */
  numbers: Map<string, number>
}

const SEASON_EN: Record<Exclude<SeasonTone, 'none'>, string> = {
  spring: 'SPRING',
  summer: 'SUMMER',
  autumn: 'AUTUMN',
  winter: 'WINTER',
}

/** 一年里出现最多的季节色，决定分节插画的气质 */
function dominantSeason(yearItems: Moment[]): Exclude<SeasonTone, 'none'> {
  const count = new Map<string, number>()
  for (const m of yearItems) if (m.seasonTone !== 'none') count.set(m.seasonTone, (count.get(m.seasonTone) ?? 0) + 1)
  let best: Exclude<SeasonTone, 'none'> = 'summer'
  let max = -1
  for (const [s, c] of count) if (c > max) ((best = s as Exclude<SeasonTone, 'none'>), (max = c))
  return best
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface CardRow {
  kind: 'cards'
  row: number
  /** 1 = 左→右，-1 = 右→左（蛇形折返） */
  dir: 1 | -1
  justify: string
  items: { moment: Moment; index: number; jitter: number }[]
}
interface DividerRow {
  kind: 'divider'
  year: string
  season: Exclude<SeasonTone, 'none'>
  count: number
}

/**
 * 蛇形排布规划（种子随机、结果稳定）：
 * 每行 2~4 张卡（3 最常见），行的对齐方式也在几种之间随机，
 * 每张卡带一点垂直抖动——几百张卡也不会读出重复节奏。
 * 年份分节横幅会截断当前行（曲线在横幅带外甩弯折返）。
 */
function planRows(moments: Moment[]): (CardRow | DividerRow)[] {
  const rng = mulberry32(20260731)
  const pickSize = () => [3, 3, 3, 2, 4][Math.floor(rng() * 5)]
  const justifies = ['sm:justify-between', 'sm:justify-between', 'sm:justify-around', 'sm:justify-evenly']

  const out: (CardRow | DividerRow)[] = []
  let rowId = 0
  let cur: CardRow['items'] = []
  let curSize = pickSize()

  const flush = () => {
    if (cur.length === 0) return
    const id = rowId++
    out.push({
      kind: 'cards',
      row: id,
      dir: id % 2 === 0 ? 1 : -1,
      justify: justifies[Math.floor(rng() * justifies.length)],
      items: cur,
    })
    cur = []
    curSize = pickSize()
  }

  moments.forEach((m, index) => {
    const year = m.date.slice(0, 4)
    const prevYear = index > 0 ? moments[index - 1].date.slice(0, 4) : null
    if (year !== prevYear) {
      flush()
      const yearItems = moments.filter((x) => x.date.startsWith(year))
      out.push({ kind: 'divider', year, season: dominantSeason(yearItems), count: yearItems.length })
    }
    const jitter = (mulberry32(2026 + rowId * 131 + cur.length * 17)() - 0.5) * 30
    cur.push({ moment: m, index, jitter })
    if (cur.length >= curSize) flush()
  })
  flush()
  return out
}

/**
 * 沉浸模式：蛇形星线时间线。
 * 桌面端每行 2~4 张卡横向铺开，方向逐行折返（牛耕式），
 * WindingThread 实测锚点把全线串成一条 S 形星线；
 * 移动端退化为左侧直线轨道。
 */
export default function Timeline({ moments, filtering, numbers }: Props) {
  const rows = useMemo(() => planRows(moments), [moments])
  const [openId, setOpenId] = useState<string | null>(null)
  const open = moments.find((m) => m.id === openId) ?? null

  if (moments.length === 0) {
    return (
      <section className="mx-auto max-w-4xl px-6 pt-4 pb-24" aria-label="记忆时间线">
        <EmptyState />
      </section>
    )
  }

  return (
    <section className="view-enter relative mx-auto max-w-6xl px-6 pb-24" aria-label="记忆时间线">
      {/* 移动端：左侧直线轨道（桌面端由蛇形星线接管） */}
      <div aria-hidden="true" className="thread-silk absolute top-0 bottom-0 left-[13px] w-px sm:hidden">
        <span className="thread-pulse" />
        <span className="thread-pulse" style={{ animationDelay: '-3.2s' }} />
        <span className="thread-pulse" style={{ animationDelay: '-6.4s' }} />
      </div>
      {/* 桌面端：蛇形星线（实测锚点串联；筛选时主线加辉——线仍然连着，而且更亮） */}
      <WindingThread watch={moments} boost={filtering} />
      <div className="relative z-[1] space-y-12 sm:space-y-24">
        {rows.map((r) =>
          r.kind === 'divider' ? (
            <div key={`year-${r.year}`} className="year-divider cv-hint">
              <div
                className="year-divider__art"
                style={{ backgroundImage: `url(/art/season-${r.season}.webp)` }}
                data-season={r.season}
              >
                <span className="year-divider__year">{r.year}</span>
                <span className="year-divider__label">
                  {SEASON_EN[r.season]} <i>//</i> {SEASON_LABELS[r.season]}之章
                </span>
                <span className="year-divider__count">{r.count} 颗贝壳</span>
              </div>
            </div>
          ) : (
            <div
              key={`row-${r.row}`}
              role="list"
              className={`space-y-10 sm:flex sm:space-y-0 ${r.justify} ${r.dir < 0 ? 'sm:flex-row-reverse' : ''}`}
            >
              {r.items.map(({ moment: m, index, jitter }, ci) => (
                <MomentCard
                  key={m.id}
                  moment={m}
                  no={numbers.get(m.id) ?? 0}
                  row={r.row}
                  dir={r.dir}
                  rowSize={r.items.length}
                  pos={ci}
                  jitter={jitter}
                  onOpen={setOpenId}
                  revealDelay={`${(index % 3) * 70}ms`}
                />
              ))}
            </div>
          ),
        )}
      </div>
      <MomentDetail moment={open} no={open ? (numbers.get(open.id) ?? 0) : 0} onClose={() => setOpenId(null)} />
      {/* 线的尽头：一颗小结（移动端） */}
      <div aria-hidden="true" className="absolute bottom-6 left-[13px] h-px w-8 -translate-x-1/2 bg-thread sm:hidden" />
      {filtering && (
        <p className="mt-10 text-center">
          <span className="rounded-full bg-ink/35 px-4 py-1.5 text-xs text-paper/90 backdrop-blur-sm">
            挑出了 {moments.length} 颗贝壳 · 清空筛选可看完整的一串
          </span>
        </p>
      )}
    </section>
  )
}
