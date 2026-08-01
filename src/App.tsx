import { useEffect, useMemo, useState } from 'react'
import BgmPlayer from './components/BgmPlayer'
import FilterBar from './components/FilterBar'
import Footer from './components/Footer'
import Header from './components/Header'
import Timeline from './components/Timeline'
import EditorLauncher from './editor/EditorLauncher'
import ParticleCanvas from './fx/ParticleCanvas'
import SkyJourney from './fx/SkyJourney'
import GalleryView from './views/GalleryView'
import IndexView from './views/IndexView'
import StellarView from './views/StellarView'
import { useViewMode } from './views/viewMode'
import rawMoments from './data/moments.json'
import type { Moment } from './types/moment'
import type { MomentFilters } from './utils/filters'
import { applyFilters, deriveFilterOptions, isFiltering, sortByDateDesc } from './utils/filters'
import { synthesizeStressMoments } from './utils/stress'

/** 初始数据：DEV 下 ?stress=800 可合成压测数据（生产永远读静态 JSON） */
function initialMoments(): Moment[] {
  const base = rawMoments as Moment[]
  if (import.meta.env.DEV) {
    const n = Number(new URLSearchParams(window.location.search).get('stress'))
    if (Number.isFinite(n) && n > base.length) return synthesizeStressMoments(base, n)
  }
  return base
}

const VALID_TYPES = new Set(['game_event', 'music', 'mv', 'video', 'other'])
const VALID_SEASONS = new Set(['spring', 'summer', 'autumn', 'winter'])

/** 从分享链接还原筛选：?subject=&author=&type=&season=&q= */
function initialFilters(): MomentFilters {
  const p = new URLSearchParams(window.location.search)
  const t = p.get('type')
  const s = p.get('season')
  return {
    subject: p.get('subject'),
    author: p.get('author'),
    type: t && VALID_TYPES.has(t) ? (t as MomentFilters['type']) : null,
    season: s && VALID_SEASONS.has(s) ? (s as MomentFilters['season']) : null,
    q: p.get('q') ?? '',
  }
}

export default function App() {
  // 数据状态化：dev 编辑器保存成功后同步这里（生产只读静态 JSON）
  const [moments, setMoments] = useState<Moment[]>(initialMoments)
  const [filters, setFilters] = useState<MomentFilters>(initialFilters)
  const [view, setView] = useViewMode()

  // 筛选 + 视图同步进 URL（可分享链接），replaceState 不污染历史
  useEffect(() => {
    const p = new URLSearchParams()
    if (filters.subject) p.set('subject', filters.subject)
    if (filters.author) p.set('author', filters.author)
    if (filters.type) p.set('type', filters.type)
    if (filters.season) p.set('season', filters.season)
    if (filters.q.trim()) p.set('q', filters.q.trim())
    if (view !== 'immersive') p.set('view', view)
    const stress = new URLSearchParams(window.location.search).get('stress')
    if (import.meta.env.DEV && stress) p.set('stress', stress)
    const qs = p.toString()
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname)
  }, [filters, view])

  const sorted = useMemo(() => sortByDateDesc(moments), [moments])
  const options = useMemo(() => deriveFilterOptions(sorted), [sorted])
  const visible = useMemo(() => applyFilters(sorted, filters), [sorted, filters])

  // 展品编号：按日期升序编 No.001…，筛选不改号（编号属于整条时间线）
  const numbers = useMemo(() => {
    const asc = [...moments].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
    return new Map(asc.map((m, i) => [m.id, i + 1]))
  }, [moments])

  return (
    <div className="relative min-h-screen">
      <SkyJourney />
      <ParticleCanvas />
      <Header onEnterStellar={() => setView('stellar')} />
      {/* 入展过渡带：叠进 Hero 底部的暖雾桥 + 贝壳挂饰，消灭首屏截断线 */}
      <div className="enter-band" aria-hidden="true">
        <div className="enter-mist" />
        <div className="garland-divider" />
      </div>
      <main>
        <div className="enter-wash">
          <FilterBar
            subjects={options.subjects}
            authors={options.authors}
            types={options.types}
            seasons={options.seasons}
            filters={filters}
            onChange={setFilters}
            view={view}
            onViewChange={setView}
            count={visible.length}
          />
        </div>
        {view === 'immersive' && <Timeline moments={visible} filtering={isFiltering(filters)} numbers={numbers} />}
        {view === 'gallery' && <GalleryView moments={visible} numbers={numbers} />}
        {view === 'index' && <IndexView moments={visible} numbers={numbers} />}
        {view === 'stellar' && <StellarView moments={visible} numbers={numbers} />}
      </main>
      <Footer
        moments={sorted}
        onNavigate={(v) => {
          setView(v)
          window.scrollTo({ top: window.innerHeight * 0.92, behavior: 'smooth' })
        }}
      />
      <BgmPlayer />
      {import.meta.env.DEV && <EditorLauncher moments={moments} onSaved={setMoments} />}
    </div>
  )
}
