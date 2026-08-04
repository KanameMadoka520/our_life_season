import { useMemo, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import EditorLauncher from './editor/EditorLauncher'
import HomePage from './pages/HomePage'
import MomentPage from './pages/MomentPage'
import AboutPage from './pages/AboutPage'
import rawMoments from './data/moments.json'
import type { Moment } from './types/moment'
import { synthesizeStressMoments } from './utils/stress'
import { useEffect } from 'react'

/** 初始数据：DEV 下 ?stress=800 可合成压测数据（生产永远读静态 JSON） */
function initialMoments(): Moment[] {
  const base = rawMoments as Moment[]
  if (import.meta.env.DEV) {
    const n = Number(new URLSearchParams(window.location.search).get('stress'))
    if (Number.isFinite(n) && n > base.length) return synthesizeStressMoments(base, n)
  }
  return base
}

/** 路由切换回到页首（query 变化不影响） */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

/** 应用壳：数据状态 + 路由；编辑器（DEV）与加载层全局常驻 */
export default function App() {
  const [moments, setMoments] = useState<Moment[]>(initialMoments)

  // 展品编号：按日期升序编 No.001…（整条时间线的编号，全局共用）
  const numbers = useMemo(() => {
    const asc = [...moments].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
    return new Map(asc.map((m, i) => [m.id, i + 1]))
  }, [moments])

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage moments={moments} />} />
        <Route path="/moments/:id" element={<MomentPage moments={moments} numbers={numbers} />} />
        <Route path="/about" element={<AboutPage count={moments.length} />} />
        <Route path="*" element={<MomentPage moments={moments} numbers={numbers} notFound />} />
      </Routes>
      {import.meta.env.DEV && <EditorLauncher moments={moments} onSaved={setMoments} />}
    </>
  )
}
