import { useEffect, useRef, useState } from 'react'
import { useWindowVirtualizer } from '@tanstack/react-virtual'
import type { Moment } from '../types/moment'
import { SEASON_LABELS, TYPE_LABELS } from '../types/moment'
import { getAccent } from '../presentation/accents'
import MomentDetail from './MomentDetail'
import { padNo, slashDate } from './viewMode'

interface Props {
  moments: Moment[]
  numbers: Map<string, number>
}

const ROW_H = 64

/**
 * 索引模式：全量目录级信息流，给「想一眼览尽」的时刻。
 * 固定行高 + 窗口虚拟滚动——几千颗贝壳也只是几百行的渲染量。
 */
export default function IndexView({ moments, numbers }: Props) {
  const listRef = useRef<HTMLDivElement>(null)
  const [scrollMargin, setScrollMargin] = useState(0)
  useEffect(() => {
    if (listRef.current) setScrollMargin(listRef.current.offsetTop)
  }, [])
  const virtualizer = useWindowVirtualizer({
    count: moments.length,
    estimateSize: () => ROW_H,
    overscan: 12,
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
    <section className="view-enter mx-auto max-w-6xl px-4 pb-24 sm:px-6" aria-label="索引">
      <div className="view-panel view-panel--flush">
        {/* 表头：sticky 吸顶，方舟式 EN 微标 */}
        <div className="idx-head" aria-hidden="true">
        <span>NO.</span>
        <span>DATE // 日期</span>
        <span>TYPE // 类型</span>
        <span>TITLE // 标题</span>
        <span className="idx-col-subjects">SUBJECTS // 题材</span>
        <span className="idx-col-authors">SOURCE // 来源</span>
      </div>

      <div ref={listRef} className="idx-body" style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
        {virtualizer.getVirtualItems().map((vr) => {
          const m = moments[vr.index]
          return (
            <div
              key={vr.key}
              data-index={vr.index}
              ref={measureRef}
              className="idx-row-wrap"
              style={{ transform: `translateY(${vr.start - virtualizer.options.scrollMargin}px)` }}
            >
              <button
                className="idx-row"
                style={{ '--accent': getAccent(m), height: ROW_H } as React.CSSProperties}
                onClick={() => setOpenId(m.id)}
                aria-label={`查看 ${m.title} 详情`}
              >
                <span className="idx-no">{padNo(numbers.get(m.id) ?? 0)}</span>
                <time className="idx-date" dateTime={m.date}>
                  {slashDate(m.date)}
                </time>
                <span className="idx-type" data-type={m.type}>
                  {TYPE_LABELS[m.type]}
                </span>
                <span className="idx-title">
                  {m.title}
                  {m.seasonTone !== 'none' && (
                    <i className="idx-season" title={SEASON_LABELS[m.seasonTone]}>
                      {SEASON_LABELS[m.seasonTone]}
                    </i>
                  )}
                </span>
                <span className="idx-subjects idx-col-subjects">{m.subjects.join('、')}</span>
                <span className="idx-authors idx-col-authors">{m.authors.join(' · ')}</span>
              </button>
            </div>
          )
        })}
      </div>
      </div>

      <p className="mt-6 text-center text-xs tracking-[0.2em] text-ink-soft/70">
        INDEX // 共 {moments.length} 条记录 · 点击任意一行展开完整记忆
      </p>
      <MomentDetail moment={open} no={open ? (numbers.get(open.id) ?? 0) : 0} onClose={() => setOpenId(null)} />
    </section>
  )
}
