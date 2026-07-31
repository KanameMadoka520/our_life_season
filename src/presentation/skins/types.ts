import type { Moment } from '../../types/moment'

/** 皮肤公共 props：皮肤负责外壳与头部装饰，children 为内容区 */
export interface SkinProps {
  moment: Moment
  children: React.ReactNode
}
