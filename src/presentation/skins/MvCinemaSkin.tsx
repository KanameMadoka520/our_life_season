import { CardMeta, SubjectsRow } from './shared'
import type { SkinProps } from './types'

/** mv-cinema：宽银幕片头字幕板（暗板 + letterbox 黑条） */
export default function MvCinemaSkin({ moment, children }: SkinProps) {
  return (
    <>
      <div className="cinema-plate">
        <CardMeta moment={moment} />
        <h3 className="moment-title mt-2 font-display text-xl leading-snug font-semibold tracking-wide sm:text-2xl">
          {moment.title}
        </h3>
        <p className="cinema-sub" aria-hidden="true">
          — a music film —
        </p>
      </div>
      {children}
      <SubjectsRow moment={moment} />
    </>
  )
}
