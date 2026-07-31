import type { CSSProperties } from 'react'

export type StarTone = 'cyan' | 'orange' | 'sun' | 'mint'

const TONE_COLOR: Record<StarTone, string> = {
  cyan: 'var(--color-star-cyan)',
  orange: 'var(--color-star-orange)',
  sun: 'var(--color-summer)',
  mint: 'var(--color-lime-mint)',
}

interface Props {
  tone?: StarTone
  size?: number
  className?: string
  style?: CSSProperties
}

/**
 * 贴纸星：白填充 + 彩色描边 + 圆角接合，
 * 学酸橙 PV 里满天贴的描边星贴纸（02/06/07 帧通用小件）。
 */
export default function StickerStar({ tone = 'cyan', size = 18, className = '', style }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      className={`sticker-star ${className}`}
      style={style}
    >
      <path
        d="M12 2.8l2.8 5.8 6.4.9-4.6 4.4 1.1 6.3L12 17.2l-5.7 3-1.1-6.3L.6 9.5l6.4-.9z"
        fill="#fff"
        stroke={TONE_COLOR[tone]}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
    </svg>
  )
}
