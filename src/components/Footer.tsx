import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Moment } from '../types/moment'
import { getAccent } from '../presentation/accents'
import type { ViewMode } from '../views/viewMode'

interface Props {
  moments: Moment[]
  onNavigate: (v: ViewMode) => void
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const NAV: { id: ViewMode; zh: string }[] = [
  { id: 'immersive', zh: '时间线' },
  { id: 'gallery', zh: '展廊' },
  { id: 'index', zh: '索引' },
  { id: 'stellar', zh: '星图' },
]

/**
 * 页脚（V2 第 06 屏）：丝线 → 星座 → 贝壳的闭环。
 * 星座由真实节点数据生成（最多 10 颗，色随季节）：
 * 暖金主链按日期相连，同题材牵青色支链；线收拢落下，贝壳是最后一颗星。
 */
export default function Footer({ moments, onNavigate }: Props) {
  const navigate = useNavigate()
  const { stars, goldLinks, cyanLinks } = useMemo(() => {
    const picked = [...moments].sort((a, b) => a.date.localeCompare(b.date)).slice(-10)
    const rnd = mulberry32(20260730)
    // 鹦鹉螺螺旋星座：最旧的在外圈，时间旋向中心（现在），再落向贝壳
    const stars = picked.map((m, i) => {
      const t = picked.length > 1 ? i / (picked.length - 1) : 0.5
      const angle = 0.6 + t * Math.PI * 2.3
      const radius = 150 - t * 128 + (rnd() - 0.5) * 14
      return {
        m,
        x: 400 + Math.cos(angle) * radius * 1.52,
        y: 142 + Math.sin(angle) * radius * 0.8,
        r: 4 + t * 2.2 + rnd() * 1.1, // 越近现在越亮
        color: getAccent(m),
      }
    })
    const goldLinks: [number, number][] = stars.slice(1).map((_, i) => [i, i + 1])
    const cyanLinks: [number, number][] = []
    const bySubject = new Map<string, number[]>()
    stars.forEach((s, i) => {
      const k = s.m.subjects[0] ?? ''
      bySubject.set(k, [...(bySubject.get(k) ?? []), i])
    })
    for (const idx of bySubject.values()) for (let i = 0; i + 1 < idx.length; i++) cyanLinks.push([idx[i], idx[i + 1]])
    return { stars, goldLinks, cyanLinks }
  }, [moments])

  const years = moments.map((m) => m.date.slice(0, 4))
  const range = years.length ? `${Math.min(...years.map(Number))}—${Math.max(...years.map(Number))}` : ''

  return (
    <footer className="relative overflow-hidden border-t border-white/10 pt-16 pb-10 text-center">
      {/* 生成星图：夜色沙滩的底（顶部渐隐融入页面夜空） */}
      <div className="footer-sky" aria-hidden="true" />

      <div className="relative">
        {/* 星座画布：丝线从时间线落下，分叉成星座 */}
        <svg className="footer-constellation" viewBox="0 0 800 420" aria-hidden="true">
          {/* 自上而下的主丝线：接入螺旋外圈第一颗星 */}
          {stars.length > 0 && (
            <path
              d={`M400 -10 C 392 30, ${stars[0].x - 24} ${stars[0].y - 52}, ${stars[0].x} ${stars[0].y}`}
              fill="none"
              stroke="#f0cf8a"
              strokeWidth="1.4"
              opacity="0.75"
            />
          )}
          {/* 支链（青） */}
          {cyanLinks.map(([a, b], i) => (
            <line
              key={`c${i}`}
              x1={stars[a].x}
              y1={stars[a].y}
              x2={stars[b].x}
              y2={stars[b].y}
              stroke="#7ec8e3"
              strokeWidth="1"
              strokeDasharray="2 6"
              opacity="0.4"
            />
          ))}
          {/* 主链（暖金） */}
          {goldLinks.map(([a, b], i) => (
            <line
              key={`g${i}`}
              x1={stars[a].x}
              y1={stars[a].y}
              x2={stars[b].x}
              y2={stars[b].y}
              stroke="#f0cf8a"
              strokeWidth="1.2"
              opacity="0.65"
            />
          ))}
          {/* 恒星节点：白环 + 季节色芯（与线上锚点同源）；点击开独立页 */}
          {stars.map((s) => (
            <g
              key={s.m.id}
              className="footer-star"
              role="link"
              aria-label={s.m.title}
              onClick={() => navigate(`/moments/${s.m.id}`)}
            >
              <circle cx={s.x} cy={s.y} r={s.r + 4.5} fill="rgb(255 253 247 / 0.14)" />
              <circle cx={s.x} cy={s.y} r={s.r + 2} fill="rgb(255 253 247 / 0.85)" />
              <circle cx={s.x} cy={s.y} r={s.r} fill={s.color}>
                <title>{s.m.title}</title>
              </circle>
            </g>
          ))}
          {/* 星座收拢：螺旋中心（最新一颗）落向贝壳 */}
          {stars.length > 0 && (
            <path
              d={`M${stars[stars.length - 1].x} ${stars[stars.length - 1].y} C ${stars[stars.length - 1].x - 18} ${stars[stars.length - 1].y + 56}, 396 262, 400 300`}
              fill="none"
              stroke="#f0cf8a"
              strokeWidth="1.4"
              opacity="0.75"
            />
          )}
        </svg>

        {/* 收束句 */}
        <p className="mt-2 text-[11px] tracking-[0.3em] text-star-orange/90 uppercase">
          05 <i className="opacity-50 not-italic">/</i> Afterglow
        </p>
        <p className="mt-1 text-[10px] tracking-[0.42em] text-paper/40 uppercase">The thread becomes a constellation</p>
        <h2 className="mx-auto mt-5 max-w-2xl px-6 font-display text-3xl leading-snug font-semibold text-paper sm:text-4xl">
          原来我们真的一起走过这么多季节。
        </h2>
        <p className="mx-auto mt-4 max-w-md px-6 text-sm leading-7 text-paper/60">
          不用再一个个寻找。那些光点，本来就该被串在一起。
        </p>
        <p className="footer-note" aria-hidden="true">
          下一次想起时，再回来翻一页。✦
        </p>

        {/* 贝壳：最后一颗星（落在线的尽头，发着光） */}
        <div className="footer-shell" aria-hidden="true">
          <div className="footer-shell-thread" />
          <svg viewBox="0 0 24 24" className="footer-shell-icon">
            <path
              d="M12 3.5C7.3 3.5 4 7.4 4 11.6c0 3.1 1.7 5.5 4 6.7L12 21.5l4-3.2c2.3-1.2 4-3.6 4-6.7C20 7.4 16.7 3.5 12 3.5Z"
              fill="#f6ecdd"
              stroke="#f0cf8a"
              strokeWidth="1"
              strokeLinejoin="round"
            />
            <path d="M12 5.5v13.5M8 6.8 10.4 19M16 6.8 13.6 19" fill="none" stroke="#c88f5e" strokeWidth="0.9" strokeLinecap="round" />
          </svg>
        </div>

        {/* 导航 + 统计 + 版权 */}
        <nav className="mt-10 flex items-center justify-center gap-5 text-[13px] tracking-[0.2em] text-paper/70" aria-label="页脚导航">
          {NAV.map((n) => (
            <button key={n.id} className="footer-nav-btn" onClick={() => onNavigate(n.id)}>
              {n.zh}
            </button>
          ))}
        </nav>
        <p className="mt-5 text-[11px] tracking-[0.26em] text-paper/45">
          {moments.length} 颗记忆 · {range}
        </p>
        <p className="mx-auto mt-6 max-w-md px-6 text-[11px] leading-6 text-paper/35">
          个人记录向站点，非商业用途。所引用的影像、音乐与素材版权归原权利方所有；内嵌与外链均指向官方来源。
        </p>
      </div>
    </footer>
  )
}
