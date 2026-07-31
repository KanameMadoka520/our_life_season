import { CardMeta, CardTitle, SubjectsRow } from './shared'
import type { SkinProps } from './types'

/** letter：书信感——右上角邮票装饰 */
export default function LetterSkin({ moment, children }: SkinProps) {
  return (
    <>
      <span className="letter-stamp" aria-hidden="true">
        {moment.date.slice(0, 4)}
      </span>
      <header className="pr-16">
        <CardMeta moment={moment} />
        <CardTitle moment={moment} className="mt-2" />
      </header>
      {children}
      <SubjectsRow moment={moment} />
    </>
  )
}
