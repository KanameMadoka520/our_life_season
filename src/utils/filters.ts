import type { Moment, MomentType } from '../types/moment'

export interface MomentFilters {
  subject: string | null
  author: string | null
  type: MomentType | null
}

export const EMPTY_FILTERS: MomentFilters = { subject: null, author: null, type: null }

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
  }
}

export function applyFilters(moments: Moment[], filters: MomentFilters): Moment[] {
  return moments.filter((m) => {
    if (filters.subject && !m.subjects.includes(filters.subject)) return false
    if (filters.author && !m.authors.includes(filters.author)) return false
    if (filters.type && m.type !== filters.type) return false
    return true
  })
}

/** 按日期排序（新 → 旧） */
export function sortByDateDesc(moments: Moment[]): Moment[] {
  return [...moments].sort((a, b) => b.date.localeCompare(a.date))
}

export function isFiltering(filters: MomentFilters): boolean {
  return filters.subject !== null || filters.author !== null || filters.type !== null
}

/** YYYY-MM-DD → 2023年7月22日 */
export function formatDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return `${y}年${m}月${d}日`
}
