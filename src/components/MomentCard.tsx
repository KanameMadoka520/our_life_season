import { useMemo } from 'react'
import type { Moment } from '../types/moment'
import MomentPresenter from '../presentation/MomentPresenter'
import { getAccent } from '../presentation/accents'
import { padNo } from '../views/viewMode'
import Reveal from './Reveal'

interface Props {
  moment: Moment
  /** 全时间线序号（1 起），ghost 大数字用 */
  no: number
  /** 蛇形行号（WindingThread 分组用） */
  row: number
  /** 行方向：1 左→右，-1 右→左 */
  dir: 1 | -1
  /** 本行卡片数：2 → 宽卡，4 → 窄卡 */
  rowSize: number
  /** 在行内的 DOM 序位 */
  pos: number
  /** 垂直抖动（px，种子稳定） */
  jitter: number
  /** 打开完整记忆（详情弹层） */
  onOpen: (id: string) => void
  revealDelay?: string
}

const WIDTH: Record<number, string> = {
  1: 'sm:w-[38%]',
  2: 'sm:w-[46%]',
  3: 'sm:w-[30.5%]',
  4: 'sm:w-[22.5%]',
}

/** 蛇形星线上的一颗贝壳：横向铺排在行内，锚点交给 WindingThread 实测串联；首层为 V2 brief 预算 */
export default function MomentCard({ moment: m, no, row, dir, rowSize, pos, jitter, onOpen, revealDelay }: Props) {
  // 手帐感：每张卡片一个稳定的微倾角（由 id 决定，刷新不跳）
  const tilt = useMemo(() => {
    let h = 0
    for (const c of m.id) h = (h * 31 + c.charCodeAt(0)) | 0
    return (((h % 9) - 4) * 0.22).toFixed(2)
  }, [m.id])

  const accent = getAccent(m)
  // ghost 序号放在卡片「朝外」的上角：按视觉位置判断（折返行 DOM 与视觉相反）
  const visualSlot = dir > 0 ? pos : rowSize - 1 - pos
  const xFrac = rowSize <= 1 ? 0.5 : visualSlot / (rowSize - 1)
  const ghostSide = xFrac < 0.5 ? 'ghost-no--curve-l' : 'ghost-no--curve-r'

  return (
    <div role="listitem" className={`cv-hint relative pl-8 sm:pl-0 ${WIDTH[rowSize] ?? WIDTH[3]}`}>
      {/* 移动端：左轨串珠（桌面端串珠由星线 SVG 绘制） */}
      <span
        aria-hidden="true"
        className="bead top-8 left-[2.5px] sm:hidden"
        style={{ '--accent': accent } as React.CSSProperties}
      />
      <div
        className="row-jitter"
        style={{ '--jy': `${jitter.toFixed(1)}px` } as React.CSSProperties}
        data-thread-anchor
        data-row={row}
        data-dir={dir}
        data-accent={accent}
        data-subject={m.subjects[0] ?? ''}
        data-anchor-kind={m.type === 'music' || m.type === 'mv' || m.type === 'video' ? 'star' : 'shell'}
      >
        <Reveal delay={revealDelay}>
          <div className="tilt-box relative" style={{ transform: `rotate(${tilt}deg)` }}>
            <span aria-hidden="true" className={`ghost-no ${ghostSide}`} style={{ '--accent': accent } as React.CSSProperties}>
              {padNo(no)}
            </span>
            <MomentPresenter moment={m} mode="brief" onOpen={() => onOpen(m.id)} />
          </div>
        </Reveal>
      </div>
    </div>
  )
}
