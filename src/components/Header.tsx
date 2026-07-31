import HeroScene from '../fx/HeroScene'

/** 页头：顶栏（站名 + 未来 3D 入口）+ 100vh 电影级 Hero 场景 */
export default function Header() {
  return (
    <header className="relative">
      {/* 顶栏：浮在 Hero 场景之上 */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-5">
        <span className="font-display text-sm tracking-[0.2em] text-ink-soft uppercase">
          Our Life Season
        </span>
        <span
          className="cursor-not-allowed rounded-full border border-white/70 bg-white/40 px-3 py-1 text-xs text-ink-soft/80 shadow-[0_1px_6px_rgb(58_54_48/0.08)] backdrop-blur-sm select-none"
          title="第二阶段：与 2D 数据同源的 3D 串线 / 星座视图"
        >
          3D 星图 · 即将到来
        </span>
      </div>
      <HeroScene />
    </header>
  )
}
