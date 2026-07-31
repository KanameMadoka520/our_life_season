import { CardMeta, CardTitle } from './shared'
import type { SkinProps } from './types'

/** minimal：去装饰，只留文字与内容 */
export default function MinimalSkin({ moment, children }: SkinProps) {
  return (
    <>
      <header>
        <CardMeta moment={moment} />
        <CardTitle moment={moment} className="mt-1.5" />
      </header>
      {children}
    </>
  )
}
