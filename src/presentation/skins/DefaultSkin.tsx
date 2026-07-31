import { CardMeta, CardTitle, SubjectsRow } from './shared'
import type { SkinProps } from './types'

/** 默认皮肤：展签式标准卡 */
export default function DefaultSkin({ moment, children }: SkinProps) {
  return (
    <>
      <header>
        <CardMeta moment={moment} />
        <CardTitle moment={moment} className="mt-2" />
      </header>
      {children}
      <SubjectsRow moment={moment} />
    </>
  )
}
