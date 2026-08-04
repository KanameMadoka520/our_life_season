import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import type { Moment } from '../types/moment'
import MomentPresenter from '../presentation/MomentPresenter'
import { padNo, slashDate } from '../views/viewMode'

interface Props {
  moments: Moment[]
  numbers: Map<string, number>
  /** 强制 404 模式（路由 * 兜底复用） */
  notFound?: boolean
}

/**
 * 单条记忆完整页（/moments/:id）：可独立分享。
 * 复用 MomentPresenter full 模式与全部皮肤工艺；404 有温柔小页。
 */
export default function MomentPage({ moments, numbers, notFound }: Props) {
  const { id } = useParams()
  const location = useLocation()
  const m = notFound ? undefined : moments.find((x) => x.id === id)

  useEffect(() => {
    document.title = m ? `${m.title} · Our Life Season` : '没有找到这条记忆 · Our Life Season'
  }, [m])

  // 回首页时尽量带回原来的 query（筛选/视图不丢）
  const homeSearch = location.search || ''

  if (!m) {
    return (
      <div className="moment-page">
        <div className="moment-page__panel moment-page__panel--empty">
          <p className="font-display text-2xl text-ink italic">这条记忆暂时找不到。</p>
          <p className="mt-3 text-sm leading-7 text-ink-soft">
            它可能被改名、被移出这本相册，或者链接抄错了一个字母。
          </p>
          <Link to={`/${homeSearch}`} className="brief-open mt-6 inline-block">
            ← 回到时间线，去沙滩上再走走
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="moment-page">
      <header className="moment-page__top">
        <Link to={`/${homeSearch}`} className="moment-page__back">
          ← 回到时间线
        </Link>
        <span className="moment-page__no">
          No.{padNo(numbers.get(m.id) ?? 0)} <i>//</i> {slashDate(m.date)}
        </span>
      </header>
      <main className="moment-page__panel">
        <MomentPresenter moment={m} mode="full" />
      </main>
      <p className="moment-page__share">
        这条记忆有独立地址：复制本页链接即可分享 <i>//</i> {m.id}
      </p>
    </div>
  )
}
