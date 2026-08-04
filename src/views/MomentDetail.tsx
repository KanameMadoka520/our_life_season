import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import type { Moment } from '../types/moment'
import MomentPresenter from '../presentation/MomentPresenter'
import { padNo } from './viewMode'

interface Props {
  moment: Moment | null
  /** 节点在时间线全集中的序号（1 起），无则 0 */
  no: number
  onClose: () => void
}

/**
 * 节点详情弹层（展廊 / 索引模式共用）：
 * 直接复用 MomentPresenter 的完整皮肤与内容，Esc / 点击遮罩关闭。
 */
export default function MomentDetail({ moment, no, onClose }: Props) {
  useEffect(() => {
    if (!moment) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [moment, onClose])

  if (!moment) return null

  return createPortal(
    <div className="detail-scrim" onClick={onClose} role="dialog" aria-modal="true" aria-label={moment.title}>
      <div className="detail-panel" onClick={(e) => e.stopPropagation()}>
        <header className="detail-head">
          <span className="detail-no">
            No.{padNo(no)} <i>//</i> MEMORY
          </span>
          <span className="flex items-center gap-3">
            <Link to={`/moments/${moment.id}`} className="detail-page-link" onClick={onClose}>
              打开独立页 ↗
            </Link>
            <button className="detail-close" onClick={onClose} aria-label="关闭详情">
              ✕
            </button>
          </span>
        </header>
        <div className="detail-body">
          <MomentPresenter moment={moment} />
        </div>
      </div>
    </div>,
    document.body,
  )
}
