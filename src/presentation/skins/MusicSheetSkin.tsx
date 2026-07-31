import { CardMeta, SubjectsRow } from './shared'
import { TrackMeta } from './MusicVinylSkin'
import type { SkinProps } from './types'

/** music-sheet：五线谱细线压题，乐谱手稿感 */
export default function MusicSheetSkin({ moment, children }: SkinProps) {
  return (
    <>
      <header>
        <CardMeta moment={moment} />
        <h3 className="moment-title mt-2 font-display text-xl leading-snug font-semibold sm:text-2xl">
          {moment.title}
        </h3>
        <div className="staff-lines mt-3" aria-hidden="true" />
      </header>
      <TrackMeta moment={moment} />
      {children}
      <SubjectsRow moment={moment} />
    </>
  )
}
