import { useEffect, useRef } from 'react'

const TONES = ['#dfa43c', '#7ec8e3', '#e89b5c', '#f5e6c8', '#7ec8b0']

interface Pt {
  x: number
  y: number
  accent: string
  /** 贝壳=触觉型记忆，星点=音乐/影像记忆（同源：白环 + 强调色芯） */
  kind: 'shell' | 'star'
  /** 题材支链分组键 */
  subject: string
}

/**
 * 蛇形星线（桌面端）：S 形蜿蜒向下的串线。
 * 容器里每个 [data-thread-anchor] 卡片带 data-row / data-dir，
 * 这里按「行 → 行内方向」把锚点排成牛耕式顺序，
 * 行与行之间在容器外甩一个 U 形弯，再 Catmull-Rom 平滑成一条线。
 * 串珠打在锚点上，沿途撒小星，三颗萤火用 SMIL 沿线奔跑。
 * 布局仍是文档流（ResizeObserver 监听，高度变了就重排），曲线只负责「穿线」。
 */
export default function WindingThread({ watch, boost }: { watch: unknown; boost?: boolean }) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const svg = svgRef.current
    const host = svg?.parentElement
    if (!svg || !host) return
    let raf = 0

    const build = () => {
      const hostRect = host.getBoundingClientRect()
      if (hostRect.width < 10 || hostRect.height < 10) return
      const W = hostRect.width
      const H = hostRect.height

      // 1) 实测锚点，按行分组
      const anchors = Array.from(host.querySelectorAll<HTMLElement>('[data-thread-anchor]'))
      const byRow = new Map<number, { pt: Pt; dir: number }[]>()
      for (const el of anchors) {
        const r = el.getBoundingClientRect()
        const row = Number(el.dataset.row ?? 0)
        const pt: Pt = {
          x: r.left - hostRect.left + r.width / 2,
          y: r.top - hostRect.top + Math.min(34, r.height * 0.2),
          accent: el.dataset.accent || '#cdc0a8',
          kind: el.dataset.anchorKind === 'star' ? 'star' : 'shell',
          subject: el.dataset.subject ?? '',
        }
        const dir = Number(el.dataset.dir ?? 1)
        const list = byRow.get(row) ?? []
        list.push({ pt, dir })
        byRow.set(row, list)
      }
      const rowKeys = [...byRow.keys()].sort((a, b) => a - b)
      if (rowKeys.length === 0) return

      // 2) 行内按蛇形方向排序
      const rowsPts: Pt[][] = rowKeys.map((k) => {
        const list = byRow.get(k)!
        const dir = list[0].dir >= 0 ? 1 : -1
        return list
          .map((x) => x.pt)
          .sort((a, b) => (dir > 0 ? a.x - b.x : b.x - a.x))
      })
      const beadPts = rowsPts.flat()
      if (beadPts.length < 2) return

      // 3) 组装全线：进入点 → 行 → 容器外 U 形弯 → 行 → … → 引出点
      const TURN = 74 // 弯折甩出容器外的距离
      const seq: Pt[] = []
      const firstDir = byRow.get(rowKeys[0])![0].dir >= 0 ? 1 : -1
      const first = rowsPts[0][0]
      seq.push({ x: firstDir > 0 ? -TURN : W + TURN, y: first.y - 70, accent: '', kind: 'shell', subject: '' })
      rowsPts.forEach((pts, ri) => {
        if (ri > 0) {
          const prev = seq[seq.length - 1]
          const next = pts[0]
          seq.push({ x: prev.x > W / 2 ? W + TURN : -TURN, y: (prev.y + next.y) / 2, accent: '', kind: 'shell', subject: '' })
        }
        seq.push(...pts)
      })
      const last = seq[seq.length - 1]
      seq.push({ x: last.x > W / 2 ? W + TURN : -TURN, y: last.y + 96, accent: '', kind: 'shell', subject: '' })

      // 4) Catmull-Rom → cubic Bezier
      let d = `M ${seq[0].x.toFixed(1)} ${seq[0].y.toFixed(1)}`
      for (let i = 0; i < seq.length - 1; i++) {
        const p0 = seq[Math.max(0, i - 1)]
        const p1 = seq[i]
        const p2 = seq[i + 1]
        const p3 = seq[Math.min(seq.length - 1, i + 2)]
        const c1x = p1.x + (p2.x - p0.x) / 6
        const c1y = p1.y + (p2.y - p0.y) / 6
        const c2x = p2.x - (p3.x - p1.x) / 6
        const c2y = p2.y - (p3.y - p1.y) / 6
        d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
      }

      svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
      const glow = svg.querySelector<SVGPathElement>('path.curve-glow')
      const main = svg.querySelector<SVGPathElement>('path.curve-main')
      if (!glow || !main) return
      glow.setAttribute('d', d)
      main.setAttribute('d', d)
      svg.querySelectorAll('animateMotion').forEach((am) => am.setAttribute('path', d))

      // 5) 串珠：贝壳 / 星点交替（同源：白色外环 + 强调色芯）
      const beadsG = svg.querySelector('g.beads')
      const starsG = svg.querySelector('g.stars')
      const branchesG = svg.querySelector('g.branches')
      if (!beadsG || !starsG || !branchesG) return
      beadsG.replaceChildren()
      starsG.replaceChildren()
      branchesG.replaceChildren()
      const NS = 'http://www.w3.org/2000/svg'
      const SHELL_BODY = 'M0-6.2C-4.4-6.2-6.6-3.2-6.6-0.6-6.6 2.4-4.4 4.4-1.8 5.2L0 6.6 1.8 5.2C4.4 4.4 6.6 2.4 6.6-0.6 6.6-3.2 4.4-6.2 0-6.2Z'
      const SHELL_RIDGES = 'M0-4.4V4.4M-3.4-3.6-1.4 4.2M3.4-3.6 1.4 4.2'
      const STAR4 = 'M0-7.4 1.9-1.9 7.4 0 1.9 1.9 0 7.4-1.9 1.9-7.4 0-1.9-1.9Z'
      for (const p of beadPts) {
        const ring = document.createElementNS(NS, 'circle')
        ring.setAttribute('cx', p.x.toFixed(1))
        ring.setAttribute('cy', p.y.toFixed(1))
        ring.setAttribute('r', '11.5')
        ring.setAttribute('fill', 'rgb(255 253 247 / 0.92)')
        beadsG.append(ring)
        if (p.kind === 'star') {
          const s = document.createElementNS(NS, 'path')
          s.setAttribute('d', STAR4)
          s.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(1.28)`)
          s.setAttribute('fill', p.accent)
          s.setAttribute('class', 'curve-bead')
          beadsG.append(s)
        } else {
          const g = document.createElementNS(NS, 'g')
          g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(1.22)`)
          g.setAttribute('class', 'curve-bead')
          const body = document.createElementNS(NS, 'path')
          body.setAttribute('d', SHELL_BODY)
          body.setAttribute('fill', p.accent)
          const ridges = document.createElementNS(NS, 'path')
          ridges.setAttribute('d', SHELL_RIDGES)
          ridges.setAttribute('fill', 'none')
          ridges.setAttribute('stroke', 'rgb(255 253 247 / 0.75)')
          ridges.setAttribute('stroke-width', '1')
          ridges.setAttribute('stroke-linecap', 'round')
          g.append(body, ridges)
          beadsG.append(g)
        }
      }

      // 5.5) Stellar 支链：同题材锚点之间牵淡青虚线（第二阅读层）
      const bySubject = new Map<string, Pt[]>()
      for (const p of beadPts) {
        if (!p.subject) continue
        bySubject.set(p.subject, [...(bySubject.get(p.subject) ?? []), p])
      }
      for (const list of bySubject.values()) {
        for (let i = 0; i + 1 < list.length; i++) {
          const a = list[i]
          const b = list[i + 1]
          const ln = document.createElementNS(NS, 'line')
          ln.setAttribute('x1', a.x.toFixed(1))
          ln.setAttribute('y1', a.y.toFixed(1))
          ln.setAttribute('x2', b.x.toFixed(1))
          ln.setAttribute('y2', b.y.toFixed(1))
          ln.setAttribute('class', 'curve-branch')
          branchesG.append(ln)
        }
      }

      // 6) 沿途小星：避开串珠，大小错落，明暗错相
      const len = main.getTotalLength()
      const n = Math.min(60, Math.floor(len / 200))
      for (let i = 1; i <= n; i++) {
        const pt = main.getPointAtLength((i / (n + 1)) * len)
        if (beadPts.some((p) => Math.hypot(p.x - pt.x, p.y - pt.y) < 52)) continue
        const s = document.createElementNS(NS, 'path')
        s.setAttribute('d', 'M0-6 L1.6-1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6-1.6 Z')
        s.setAttribute('fill', TONES[i % TONES.length])
        s.setAttribute('class', 'curve-star')
        s.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) scale(${(0.95 + (i % 4) * 0.22).toFixed(2)})`)
        s.style.animationDelay = `${(-((i * 0.83) % 4)).toFixed(2)}s`
        starsG.append(s)
      }
    }

    const schedule = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(build)
    }
    schedule()
    const ro = new ResizeObserver(schedule)
    ro.observe(host)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [watch])

  return (
    <svg ref={svgRef} className={`winding-thread${boost ? ' winding-thread--boost' : ''}`} aria-hidden="true">
      <defs>
        <linearGradient id="winding-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dfa43c" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#cdc0a8" stopOpacity="0.9" />
          <stop offset="0.8" stopColor="#7ec8e3" stopOpacity="0.9" />
          <stop offset="1" stopColor="#7ec8e3" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <path className="curve-glow" fill="none" stroke="url(#winding-grad)" strokeWidth="10" strokeLinecap="round" opacity="0.22" />
      <path className="curve-main" fill="none" stroke="url(#winding-grad)" strokeWidth="2.2" strokeLinecap="round" />
      <g className="branches" />
      <g className="stars" />
      <g className="beads" />
      {[0, -4.2, -8.4].map((delay) => (
        <circle key={delay} className="curve-pulse" r="3.4" fill="#ffffff">
          <animateMotion dur="14s" begin={`${delay}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </svg>
  )
}
