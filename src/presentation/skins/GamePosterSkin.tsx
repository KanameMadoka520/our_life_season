import { CardMeta } from './shared'
import type { SkinProps } from './types'

/**
 * game-poster：EVENT 缎带角标 + 活动海报题区 + 展签色块信息条。
 * chrome 学酸橙 PV 的角色展签（04-character-cards：(*New Operator) 黑标签、
 * 大标题、底部色块 CV 条），内容换成我们自己的记忆节点。
 */
export default function GamePosterSkin({ moment, children }: SkinProps) {
  return (
    <>
      <span className="ribbon-event" aria-hidden="true">
        EVENT
      </span>
      <header className="pr-10">
        <span className="memory-tag">(*Memory)</span>
        <CardMeta moment={moment} />
        {(moment.gameTitle || moment.patch) && (
          <p className="mt-2 text-[11px] tracking-[0.22em] text-ink-soft/90 uppercase">
            {moment.gameTitle}
            {moment.patch && <span className="ml-2 normal-case tracking-normal">{moment.patch}</span>}
          </p>
        )}
        <h3 className="moment-title mt-1 font-display text-xl leading-snug font-semibold sm:text-2xl">
          {moment.eventName ?? moment.title}
        </h3>
        <div className="poster-rule mt-3" aria-hidden="true" />
      </header>
      {children}
      {/* 展签底条：色块 + 题材徽章 + 署名（对应 PV 展签的 CV 信息条） */}
      <div className="poster-foot">
        {moment.subjects.map((s) => (
          <span key={s} className="subject-badge">
            {s}
          </span>
        ))}
        <span className="poster-foot-by">by {moment.authors.join(' · ')}</span>
      </div>
    </>
  )
}
