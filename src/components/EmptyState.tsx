import StickerStar from './StickerStar'

/**
 * 空状态（绑定 07-light-effects 的 peach-glow 气质）：
 * 桃白光晕画布 + 几颗漂浮的贴纸星 + 一句温柔文案。
 */
export default function EmptyState() {
  return (
    <div className="empty-glow mx-6" role="status">
      {/* 生成插画：空绳与一枚小贝壳（multiply 融入纸面） */}
      <img className="empty-art" src="/art/empty-state.webp" alt="" loading="lazy" />
      <StickerStar tone="cyan" size={22} className="empty-star" style={{ left: '12%', top: '18%' }} />
      <StickerStar
        tone="orange"
        size={18}
        className="empty-star"
        style={{ right: '14%', top: '24%', '--delay': '-1.8s' } as React.CSSProperties}
      />
      <StickerStar
        tone="sun"
        size={14}
        className="empty-star"
        style={{ left: '22%', bottom: '16%', '--delay': '-3.1s' } as React.CSSProperties}
      />
      <StickerStar
        tone="mint"
        size={16}
        className="empty-star"
        style={{ right: '24%', bottom: '22%', '--delay': '-2.4s' } as React.CSSProperties}
      />
      <p className="font-display text-lg text-ink-soft italic">
        这个季节暂时没有拾到贝壳。
      </p>
      <p className="mt-2 text-sm text-ink-soft/80">换个筛选，或者去沙滩上再走走。</p>
    </div>
  )
}
