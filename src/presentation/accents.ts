import type { Moment, SeasonTone } from '../types/moment'

export const SEASON_HEX: Record<SeasonTone, string> = {
  spring: '#7fae8b',
  summer: '#dfa43c',
  autumn: '#c47a4d',
  winter: '#7d9cbd',
  none: '#a89f92',
}

/** 节点强调色：accent 字段优先，其次季节色 */
export function getAccent(moment: Moment): string {
  return moment.accent ?? SEASON_HEX[moment.seasonTone]
}
