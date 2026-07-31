import type { Moment } from '../../types/moment'
import { CardMeta, SubjectsRow } from './shared'
import type { SkinProps } from './types'

/** 曲目信息区（music 类型可选字段） */
export function TrackMeta({ moment: m }: { moment: Moment }) {
  const has = m.trackTitle || m.artistName || m.album || m.duration || m.listenUrl
  if (!has) return null
  return (
    <div className="track-meta mt-3">
      <span className="track-note" aria-hidden="true">
        ♪
      </span>
      <span className="min-w-0">
        {m.trackTitle && <span className="font-medium text-ink">{m.trackTitle}</span>}
        {m.artistName && <span className="text-ink-soft"> — {m.artistName}</span>}
        {(m.album || m.duration) && (
          <span className="ml-2 text-[11px] text-ink-soft/80">
            {[m.album, m.duration].filter(Boolean).join(' · ')}
          </span>
        )}
      </span>
      {m.listenUrl && (
        <a
          href={m.listenUrl}
          target="_blank"
          rel="noreferrer"
          className="ml-auto shrink-0 text-[11px] text-ink-soft underline decoration-thread underline-offset-4 transition-colors hover:text-ink"
        >
          试听 ↗
        </a>
      )}
    </div>
  )
}

/** music-vinyl：黑胶唱片 + 曲目信息；hover 时唱片缓转 */
export default function MusicVinylSkin({ moment, children }: SkinProps) {
  return (
    <>
      <header className="flex items-center gap-4">
        <div className="vinyl-disc shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <CardMeta moment={moment} />
          <h3 className="moment-title mt-1.5 font-display text-xl leading-snug font-semibold sm:text-2xl">
            {moment.title}
          </h3>
        </div>
      </header>
      <TrackMeta moment={moment} />
      {children}
      <SubjectsRow moment={moment} />
    </>
  )
}
