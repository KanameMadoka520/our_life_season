import type { Moment, MomentType, SeasonTone } from '../types/moment'

export interface MomentFilters {
  subject: string | null
  author: string | null
  type: MomentType | null
  /** 季节筛选（V2 挑线台的第四组票根） */
  season: SeasonTone | null
  /** 关键字搜索（标题 / 简介 / 题材 / 作者），空串为未启用 */
  q: string
}

export const EMPTY_FILTERS: MomentFilters = { subject: null, author: null, type: null, season: null, q: '' }

/** 从数据派生筛选可选项（去重、按出现频次排序，多的在前） */
export function deriveFilterOptions(moments: Moment[]) {
  const count = (list: string[]) => {
    const map = new Map<string, number>()
    for (const item of list) map.set(item, (map.get(item) ?? 0) + 1)
    return [...map.entries()].sort((a, b) => b[1] - a[1]).map(([v]) => v)
  }
  return {
    subjects: count(moments.flatMap((m) => m.subjects)),
    authors: count(moments.flatMap((m) => m.authors)),
    types: [...new Set(moments.map((m) => m.type))] as MomentType[],
    seasons: (['spring', 'summer', 'autumn', 'winter'] as SeasonTone[]).filter((s) =>
      moments.some((m) => m.seasonTone === s),
    ),
  }
}

/** 关键字命中的字段池 */
function haystack(m: Moment): string {
  return [m.title, m.summary, m.trackTitle ?? '', m.artistName ?? '', m.eventName ?? '', ...m.subjects, ...m.authors]
    .join('\n')
    .toLowerCase()
}

export function applyFilters(moments: Moment[], filters: MomentFilters): Moment[] {
  const q = filters.q.trim().toLowerCase()
  return moments.filter((m) => {
    if (filters.subject && !m.subjects.includes(filters.subject)) return false
    if (filters.author && !m.authors.includes(filters.author)) return false
    if (filters.type && m.type !== filters.type) return false
    if (filters.season && m.seasonTone !== filters.season) return false
    if (q && !haystack(m).includes(q)) return false
    return true
  })
}

/** 按日期排序（新 → 旧） */
export function sortByDateDesc(moments: Moment[]): Moment[] {
  return [...moments].sort((a, b) => b.date.localeCompare(a.date))
}

export function isFiltering(filters: MomentFilters): boolean {
  return (
    filters.subject !== null ||
    filters.author !== null ||
    filters.type !== null ||
    filters.season !== null ||
    filters.q.trim() !== ''
  )
}

/** YYYY-MM-DD → 2023年7月22日 */
export function formatDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return `${y}年${m}月${d}日`
}
