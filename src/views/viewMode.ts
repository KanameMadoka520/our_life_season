import { useEffect, useState } from 'react'

/** 四种排版模式：沉浸时间线 / 展廊网格 / 索引全量表 / 3D 星图 */
export type ViewMode = 'immersive' | 'gallery' | 'index' | 'stellar'

export const VIEW_MODES: { id: ViewMode; zh: string; en: string; hint: string }[] = [
  { id: 'immersive', zh: '沉浸', en: 'TIMELINE', hint: '蛇形星线，慢慢看' },
  { id: 'gallery', zh: '展廊', en: 'GALLERY', hint: '网格展墙，信息更密' },
  { id: 'index', zh: '索引', en: 'INDEX', hint: '全量目录，一眼览尽' },
  { id: 'stellar', zh: '星图', en: 'STELLAR', hint: '3D 星野里的记忆星座' },
]

const STORAGE_KEY = 'ols-view-mode'
const VALID: ViewMode[] = ['immersive', 'gallery', 'index', 'stellar']

function readInitial(): ViewMode {
  try {
    // 分享链接里的 ?view= 优先于 localStorage
    const pv = new URLSearchParams(window.location.search).get('view') as ViewMode | null
    if (pv && VALID.includes(pv)) return pv
    const v = localStorage.getItem(STORAGE_KEY) as ViewMode | null
    if (v && VALID.includes(v)) return v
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
