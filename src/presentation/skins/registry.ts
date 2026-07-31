import type { ComponentType } from 'react'
import type { MomentType } from '../../types/moment'
import DefaultSkin from './DefaultSkin'
import FilmReelSkin from './FilmReelSkin'
import GamePosterSkin from './GamePosterSkin'
import LetterSkin from './LetterSkin'
import MinimalSkin from './MinimalSkin'
import MusicSheetSkin from './MusicSheetSkin'
import MusicVinylSkin from './MusicVinylSkin'
import MvCinemaSkin from './MvCinemaSkin'
import type { SkinProps } from './types'

/** 皮肤注册表：节点 skin 字段 → 外壳组件 */
export const SKINS: Record<string, ComponentType<SkinProps>> = {
  default: DefaultSkin,
  'music-vinyl': MusicVinylSkin,
  'music-sheet': MusicSheetSkin,
  'game-poster': GamePosterSkin,
  'game-badge': GamePosterSkin, // 变体别名：同海报壳
  'mv-cinema': MvCinemaSkin,
  'film-reel': FilmReelSkin,
  letter: LetterSkin,
  minimal: MinimalSkin,
}

/** 无 skin 字段时，按节点类型映射默认皮肤 */
export const TYPE_DEFAULT_SKIN: Record<MomentType, string> = {
  game_event: 'game-poster',
  music: 'music-vinyl',
  mv: 'mv-cinema',
  video: 'film-reel',
  other: 'default',
}

export function resolveSkin(moment: { skin?: string; type: MomentType }): ComponentType<SkinProps> {
  if (moment.skin && SKINS[moment.skin]) return SKINS[moment.skin]
  return SKINS[TYPE_DEFAULT_SKIN[moment.type]] ?? DefaultSkin
}

export const SKIN_NAMES = Object.keys(SKINS)
