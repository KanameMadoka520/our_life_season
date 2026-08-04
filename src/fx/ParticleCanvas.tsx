import { useEffect, useRef } from 'react'
import { isLowMotion } from '../utils/motion'

interface Mote {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  rgb: string
  phase: number
  depth: number
}

interface Shoot {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
}

const MOTE_COLORS = ['245,230,200', '126,200,227', '255,255,255', '248,217,184', '232,155,92']

/**
 * 全页粒子画布：漂浮的光尘（金 / 青 / 桃白）+ 鼠标视差 + 定期流星。
 * fixed、pointer-events:none，不抢交互；reduced-motion 时只画一帧静态星尘。
 */
export default function ParticleCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const low = isLowMotion() // reduced 或 ?motion=low：粒子减半、无流星、无视差
    let w = 0
    let h = 0
    let raf = 0
    let running = true
    let motes: Mote[] = []
    let shoots: Shoot[] = []
    let nextShoot = performance.now() + 3500
    const pointer = { x: 0.5, y: 0.4 }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const seed = () => {
      let n = Math.round(Math.min(88, Math.max(46, (w * h) / 26000)))
      if (low) n = Math.round(n / 2.4)
      motes = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.7 + Math.random() * 1.9,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -(0.05 + Math.random() * 0.22),
        rgb: MOTE_COLORS[(Math.random() * MOTE_COLORS.length) | 0],
        phase: Math.random() * Math.PI * 2,
        depth: 0.3 + Math.random() * 0.9,
      }))
    }

    const drawMote = (m: Mote, alpha: number, ox: number, oy: number) => {
      ctx.beginPath()
      ctx.fillStyle = `rgba(${m.rgb},${alpha})`
      ctx.arc(m.x + ox, m.y + oy, m.r, 0, 7)
      ctx.fill()
    }

    const frame = (t: number) => {
      if (!running) return
      ctx.clearRect(0, 0, w, h)
      const px = pointer.x - 0.5
      const py = pointer.y - 0.5

      for (const m of motes) {
        m.x += m.vx
        m.y += m.vy
        m.phase += 0.02
        if (m.y < -8) {
          m.y = h + 8
          m.x = Math.random() * w
        }
        if (m.x < -8) m.x = w + 8
        else if (m.x > w + 8) m.x = -8
        const alpha = 0.16 + 0.34 * (0.5 + 0.5 * Math.sin(m.phase))
        drawMote(m, alpha, low ? 0 : px * 42 * m.depth, low ? 0 : py * 26 * m.depth)
      }

      // 流星：斜划而过的光痕（低动效关闭）
      if (!low && t > nextShoot) {
        shoots.push({
          x: w * (0.15 + Math.random() * 0.7),
          y: h * (0.04 + Math.random() * 0.4),
          vx: -(4 + Math.random() * 3),
          vy: 2.2 + Math.random() * 1.6,
          life: 0,
          max: 66,
        })
        nextShoot = t + 5200 + Math.random() * 7600
      }
      shoots = shoots.filter((s) => s.life < s.max)
      for (const s of shoots) {
        s.life += 1
        s.x += s.vx
        s.y += s.vy
        const k = 1 - s.life / s.max
        const tailX = s.x - s.vx * 9
        const tailY = s.y - s.vy * 9
        const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY)
        grad.addColorStop(0, `rgba(255,250,235,${0.85 * k})`)
        grad.addColorStop(1, 'rgba(255,250,235,0)')
        ctx.strokeStyle = grad
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.moveTo(s.x, s.y)
        ctx.lineTo(tailX, tailY)
        ctx.stroke()
      }

      raf = requestAnimationFrame(frame)
    }

    const drawStatic = () => {
      ctx.clearRect(0, 0, w, h)
      for (const m of motes) drawMote(m, 0.4, 0, 0)
    }

    const onPointer = (e: PointerEvent) => {
      pointer.x = e.clientX / w
      pointer.y = e.clientY / h
    }
    const onResize = () => {
      resize()
      seed()
      if (reduced) drawStatic()
    }
    const onVisibility = () => {
      running = !document.hidden
      if (running && !reduced) raf = requestAnimationFrame(frame)
    }

    resize()
    seed()
    if (reduced) {
      drawStatic()
    } else {
      raf = requestAnimationFrame(frame)
    }
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onPointer, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <canvas ref={ref} className="particle-canvas" aria-hidden="true" />
}
