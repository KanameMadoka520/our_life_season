import { useEffect, useState } from 'react'

/** 三种排版模式：沉浸时间线 / 展廊网格 / 索引全量表 */
export type ViewMode = 'immersive' | 'gallery' | 'index'

export const VIEW_MODES: { id: ViewMode; zh: string; en: string; hint: string }[] = [
  { id: 'immersive', zh: '沉浸', en: 'TIMELINE', hint: '串珠时间线，慢慢看' },
  { id: 'gallery', zh: '展廊', en: 'GALLERY', hint: '网格展墙，信息更密' },
  { id: 'index', zh: '索引', en: 'INDEX', hint: '全量目录，一眼览尽' },
]

const STORAGE_KEY = 'ols-view-mode'

function readInitial(): ViewMode {
  try {
    // 分享链接里的 ?view= 优先于 localStorage
    const pv = new URLSearchParams(window.location.search).get('view')
    if (pv === 'immersive' || pv === 'gallery' || pv === 'index') return pv
    const v = localStorage.getItem(STORAGE_KEY)
    if (v === 'immersive' || v === 'gallery' || v === 'index') return v
  } catch {
    /* SSR/隐私模式忽略 */
  }
  return 'immersive'
}

export function useViewMode(): [ViewMode, (m: ViewMode) => void] {
  const [mode, setMode] = useState<ViewMode>(readInitial)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, mode)
    } catch {
      /* ignore */
    }
  }, [mode])
  return [mode, setMode]
}

/** 展示用断点（与 Tailwind sm/md/lg 对齐的极简实现） */
export function useMediaQuery(query: string): boolean {
  const [hit, setHit] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const fn = () => setHit(mq.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [query])
  return hit
}

/** 方舟式斜杠日期：2026 // 07 // 25 */
export function slashDate(iso: string): string {
  const [y, m, d] = iso.split('-')
  return `${y} // ${m} // ${d}`
}

export const padNo = (n: number) => String(n).padStart(3, '0')
