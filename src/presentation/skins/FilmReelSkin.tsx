import { CardMeta, CardTitle, SubjectsRow } from './shared'
import type { SkinProps } from './types'

/** film-reel：放映胶片——左侧齿孔条 + 轻微暗角 */
export default function FilmReelSkin({ moment, children }: SkinProps) {
  return (
    <div className="flex gap-4">
      <div className="film-sprocket shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <header>
          <CardMeta moment={moment} />
          <CardTitle moment={moment} className="mt-2" />
        </header>
        {children}
        <SubjectsRow moment={moment} />
      </div>
    </div>
  )
}
