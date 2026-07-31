import { useMemo } from 'react'

/** 简单可复现伪随机（mulberry32），星星位置每次构建一致 */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Star {
  left: string
  top: string
  size: number
  color: string
  delay: string
  dur: string
  glow: boolean
}

/**
 * 天空旅程背景：从夏日海岸（顶）走进星夜沙滩（底）。
 * 一整块与文档等高的渐变画布 + 下半段程序生成的闪烁星野。
 * 固定的是气质，流动的是光——滚动本身就是从白昼走进星夜。
 */
export default function SkyJourney() {
  const stars = useMemo<Star[]>(() => {
    const rnd = mulberry32(20260730)
    const tones = ['255,255,255', '255,255,255', '126,200,227', '245,230,200']
    return Array.from({ length: 72 }, () => {
      const size = 1 + rnd() * 1.8
      return {
        left: `${(rnd() * 96 + 2).toFixed(2)}%`,
        top: `${(44 + rnd() * 54).toFixed(2)}%`, // 只出现在黄昏线以下
        size,
        color: tones[(rnd() * tones.length) | 0],
        delay: `${(-rnd() * 6).toFixed(2)}s`,
        dur: `${(2.4 + rnd() * 3.2).toFixed(2)}s`,
        glow: size > 2.1,
      }
    })
  }, [])

  return (
    <div className="sky-journey" aria-hidden="true">
      {stars.map((s, i) => (
        <span
          key={i}
          className="sky-star"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            background: `rgb(${s.color})`,
            boxShadow: s.glow ? `0 0 7px 1px rgb(${s.color} / 0.55)` : undefined,
            animationDelay: s.delay,
            animationDuration: s.dur,
          }}
        />
      ))}
    </div>
  )
}
