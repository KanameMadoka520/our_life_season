import { Link } from 'react-router-dom'
import HeroScene from '../fx/HeroScene'

interface Props {
  /** 点击顶栏「3D 星图」→ 切到星图排版 */
  onEnterStellar: () => void
}

/** 页头：顶栏（站名 + 3D 星图入口）+ 100vh 电影级 Hero 场景 */
export default function Header({ onEnterStellar }: Props) {
  return (
    <header className="relative">
      {/* 顶栏：浮在 Hero 场景之上 */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-5">
        <Link to="/" className="font-display text-sm tracking-[0.2em] text-ink-soft uppercase">Our Life Season</Link>
        <span className="flex items-center gap-2">
          <Link
            to="/about"
            className="rounded-full border border-white/70 bg-white/40 px-3 py-1 text-xs text-ink-soft/80 shadow-[0_1px_6px_rgb(58_54_48/0.08)] backdrop-blur-sm transition-all duration-300 hover:bg-ink hover:text-paper"
          >
            关于
          </Link>
          <button
            onClick={onEnterStellar}
            className="group rounded-full border border-white/70 bg-white/40 px-3 py-1 text-xs text-ink-soft/80 shadow-[0_1px_6px_rgb(58_54_48/0.08)] backdrop-blur-sm transition-all duration-300 hover:bg-ink hover:text-paper"
            title="切换到 3D 星图排版"
          >
            3D 星图 <span className="opacity-50 transition-opacity group-hover:opacity-100">✦</span>
          </button>
        </span>
      </div>
      <HeroScene />
    </header>
  )
}
