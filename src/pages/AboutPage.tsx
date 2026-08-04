import { useEffect } from 'react'
import { Link } from 'react-router-dom'

/**
 * 关于页（/about）：理念短页。
 * 摘 PHILOSOPHY.md 的北极星要点，纸面气质，不另起皮肤。
 */
export default function AboutPage({ count }: { count: number }) {
  useEffect(() => {
    document.title = '关于 · Our Life Season'
  }, [])

  return (
    <div className="moment-page">
      <header className="moment-page__top">
        <Link to="/" className="moment-page__back">
          ← 回到时间线
        </Link>
        <span className="moment-page__no">
          ABOUT <i>//</i> 关于
        </span>
      </header>
      <main className="moment-page__panel about-page">
        {/* 品牌锁 */}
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
          <span className="hero-brand-dash" />
        </p>

        <h1 className="mt-6 text-center font-display text-3xl font-semibold text-ink sm:text-4xl">把喜爱串成季节</h1>
        <p className="mx-auto mt-5 max-w-xl text-center text-sm leading-8 text-ink/85">
          我们喜欢的内容散落在各处——游戏的活动页、B 站的官方号、深夜循环的歌。
          在这里，把它们像沙滩上的贝壳一样捡起来，串成一条属于自己的时间线：
          不用反复打开各家的主页，就能一眼回望我们一路走过的风景。
        </p>

        <div className="mx-auto mt-10 grid max-w-2xl gap-4 sm:grid-cols-2">
          <section className="about-card">
            <h2>贝壳 × 星</h2>
            <p>近看，每段记忆是一枚能拿在手里的贝壳；远看，它们是星野里的同一颗光点。丝线是白昼的时间链，星轨与星座是暮色里的同一条链。</p>
          </section>
          <section className="about-card">
            <h2>少而精，不流水账</h2>
            <p>这不是百科，也不是收藏夹堆砌。宁可选得少一些——每一颗都要是「想再回头看一眼」的那一颗。</p>
          </section>
          <section className="about-card">
            <h2>所有季节住在一起</h2>
            <p>春的嫩绿、夏的金光、秋的琥珀、冬的雾蓝，共存于同一站点。青春不是只有一种气质，回望也是。</p>
          </section>
          <section className="about-card">
            <h2>慢下来</h2>
            <p>默认静止：视频不自动播放，先看见首帧；相纸可以拿起、挪动、再放下。回忆应该是翻相册，不是刷信息流。</p>
          </section>
        </div>

        <p className="mt-10 text-center text-[11px] leading-6 tracking-[0.14em] text-ink-soft/80">
          个人记录向站点，非商业用途 · 已串起 {count} 颗记忆
          <br />
          所引用的影像、音乐与素材版权归原权利方所有；内嵌与外链均指向官方来源
        </p>
      </main>
    </div>
  )
}
