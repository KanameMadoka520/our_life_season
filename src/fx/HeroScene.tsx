import { Suspense, lazy, useMemo } from 'react'

/** 3D 艺术层：代码分包，仅桌面端且无 reduced-motion 时挂载 */
const Hero3D = lazy(() => import('./Hero3D'))

const WORDS = ['Our', 'Life', 'Season']

function CloudSvg({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 110 64" className={className} aria-hidden="true">
      <g fill="#ffffff">
        <ellipse cx="34" cy="44" rx="22" ry="13" />
        <ellipse cx="56" cy="32" rx="18" ry="13" />
        <ellipse cx="76" cy="45" rx="17" ry="11" />
      </g>
    </svg>
  )
}

/** 标题逐字母浮现 */
function Title() {
  let idx = 0
  return (
    <h1 className="hero-title font-display">
      {WORDS.map((word, wi) => (
        <span key={word} className={`hero-word ${word === 'Season' ? 'italic' : ''}`}>
          {[...word].map((ch) => {
            idx += 1
            return (
              <span key={`${ch}${idx}`} className="hero-letter" style={{ animationDelay: `${0.12 + idx * 0.055}s` }}>
                {ch}
              </span>
            )
          })}
          {wi < WORDS.length - 1 && <span className="hero-space">&nbsp;</span>}
        </span>
      ))}
    </h1>
  )
}

/**
 * Hero 电影场景（100vh）：太阳 + 云 + 纸飞机 + 公转贴纸星 +
 * 逐字母标题 + 手绘下划线 + 垂入时间线的光丝。
 * 绑定酸橙 PV 的夏日天空气质（00/02/05），全部 SVG/CSS 绘制，无贴图。
 */
export default function HeroScene() {
  const enable3D = useMemo(
    () =>
      window.matchMedia('(min-width: 1024px)').matches &&
      window.matchMedia('(prefers-reduced-motion: no-preference)').matches,
    [],
  )
  return (
    <section className="hero-scene" aria-label="Our Life Season 页首">
      {/* 生成主视觉：夏日海岸 KV（缓慢肯·伯恩斯漂移；外层做滚动视差下坠） */}
      <div className="hero-kv-parallax" aria-hidden="true">
        <div className="hero-kv" />
      </div>

      {/* 3D 漂浮贴纸星（lazy three.js，桌面端专属） */}
      {enable3D && (
        <Suspense fallback={null}>
          <Hero3D />
        </Suspense>
      )}

      {/* 太阳神光（旋转光束） */}
      <div className="hero-rays" aria-hidden="true" />

      {/* 太阳：光球 + 双向旋转的光芒环 */}
      <div className="hero-sun" aria-hidden="true">
        <div className="hero-sun-orb" />
        <svg className="hero-sun-rays" viewBox="0 0 260 260">
          <circle
            cx="130"
            cy="130"
            r="104"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.5"
            strokeDasharray="3 17"
            strokeLinecap="round"
            opacity="0.85"
          />
        </svg>
        <svg className="hero-sun-rays hero-sun-rays-2" viewBox="0 0 260 260">
          <circle
            cx="130"
            cy="130"
            r="82"
            fill="none"
            stroke="#fff6dc"
            strokeWidth="2"
            strokeDasharray="2 11"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      </div>

      {/* 天上零星的闪烁 */}
      <span className="hero-twinkle" style={{ left: '18%', top: '22%' }} aria-hidden="true" />
      <span className="hero-twinkle" style={{ left: '32%', top: '12%', animationDelay: '-1.4s' }} aria-hidden="true" />
      <span className="hero-twinkle hero-twinkle-cyan" style={{ left: '64%', top: '30%', animationDelay: '-2.2s' }} aria-hidden="true" />
      <span className="hero-twinkle" style={{ left: '76%', top: '56%', animationDelay: '-0.8s' }} aria-hidden="true" />
      <span className="hero-twinkle hero-twinkle-gold" style={{ left: '12%', top: '58%', animationDelay: '-2.9s' }} aria-hidden="true" />
      <span className="hero-twinkle hero-twinkle-cyan" style={{ left: '44%', top: '70%', animationDelay: '-1.9s' }} aria-hidden="true" />
      <span className="hero-twinkle" style={{ left: '88%', top: '40%', animationDelay: '-3.4s' }} aria-hidden="true" />
      <span className="hero-twinkle hero-twinkle-gold" style={{ left: '55%', top: '16%', animationDelay: '-2.5s' }} aria-hidden="true" />

      {/* 三层漂移云 */}
      <CloudSvg className="hero-cloud cloud-a" />
      <CloudSvg className="hero-cloud cloud-b" />
      <CloudSvg className="hero-cloud cloud-c" />

      {/* 纸飞机：沿弧线横越天空 */}
      <div className="hero-plane" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="34" height="34">
          <path d="M2 12.5 L22 3 L13.5 21 L10.8 14.2 Z" fill="#ffffff" stroke="rgb(58 54 48 / 0.35)" strokeWidth="0.8" strokeLinejoin="round" />
          <path d="M10.8 14.2 L22 3" fill="none" stroke="rgb(58 54 48 / 0.3)" strokeWidth="0.7" />
        </svg>
      </div>

      {/* 文案主体 */}
      <div className="hero-copy">
        {/* V2 品牌锁：贝壳 × 星 同源符号 */}
        <p className="hero-eyebrow" aria-hidden="true">
          <span className="hero-brand-dash" />
          <svg viewBox="0 0 24 24" className="hero-brand-icon" aria-hidden="true">
            <path
              d="M12 3.5C7.3 3.5 4 7.4 4 11.6c0 3.1 1.7 5.5 4 6.7L12 21.5l4-3.2c2.3-1.2 4-3.6 4-6.7C20 7.4 16.7 3.5 12 3.5Z"
              fill="#f6ecdd"
              stroke="#c88f5e"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path d="M12 5.5v13.5M8 6.8 10.4 19M16 6.8 13.6 19" fill="none" stroke="#c88f5e" strokeWidth="1" strokeLinecap="round" />
          </svg>
          <span className="hero-brand-text">Shells &amp; Stars on a Thread</span>
          <svg viewBox="0 0 24 24" className="hero-brand-icon" aria-hidden="true">
            <path
              d="M12 2.5 14.3 9l6.7 2.5-6.7 2.5L12 21l-2.3-7-6.7-2.5L9.7 9Z"
              fill="#fffdf7"
              stroke="#e89b5c"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
          </svg>
          <span className="hero-brand-dash" />
        </p>
        <Title />
        {/* 手绘下划线：描边绘制动画（V2 珊瑚 → 日光黄） */}
        <svg className="hero-underline" viewBox="0 0 360 26" aria-hidden="true">
          <defs>
            <linearGradient id="hero-under-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#e86f5a" />
              <stop offset="0.6" stopColor="#ef8f63" />
              <stop offset="1" stopColor="#f3c65b" />
            </linearGradient>
          </defs>
          <path
            className="hero-underline-path"
            d="M8 15 C 100 5, 200 25, 352 9"
            fill="none"
            stroke="url(#hero-under-grad)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
        <p className="hero-sub font-display">
          <span className="hero-quote-star" aria-hidden="true">
            ✦
          </span>
          把喜爱串成季节
          <span className="hero-quote-star" aria-hidden="true">
            ✦
          </span>
        </p>
        <p className="hero-poem">
          我们爱过的东西散落在各处——游戏的活动页、B 站的官方号、深夜循环的歌。
          <br className="hidden sm:block" />
          在这里，把它们像沙滩上的贝壳一样捡起来，串成一条属于自己的时间线。
        </p>
      </div>

      {/* Hero 底部的暖沙色罩：与下方入展带同色，截面两边颜色一致 → 任何视口都无截断线 */}
      <div className="hero-bottom-warm" aria-hidden="true" />

      {/* 从页首垂下的光丝，引向时间线 */}
      <div className="hero-thread" aria-hidden="true">
        <span className="hero-thread-pulse" />
      </div>

      {/* 滚动提示 */}
      <div className="hero-cue" aria-hidden="true">
        <span className="hero-cue-text">向下 · 走进季节</span>
        <span className="hero-cue-line" />
      </div>
    </section>
  )
}
