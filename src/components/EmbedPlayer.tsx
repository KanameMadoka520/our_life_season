import { useEffect, useRef, useState } from 'react'
import type { Embed } from '../types/moment'

interface Props {
  embed: Embed
}

const PLATFORM_LABELS: Record<Embed['platform'], string> = {
  bilibili: 'B 站',
  youtube: 'YouTube',
  other: '站外',
}

/** 生成内嵌播放器 URL（一律禁止自动播放） */
function embedUrl(embed: Embed): string | null {
  if (embed.platform === 'bilibili' && embed.bvid) {
    return `https://player.bilibili.com/player.html?bvid=${embed.bvid}&autoplay=0`
  }
  if (embed.platform === 'youtube') {
    const m = embed.url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/)
    if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0`
    return embed.url || null
  }
  return null
}

/**
 * 嵌入播放：【默认展开】，可见播放器首帧区域，绝不自动播放。
 * 性能：iframe 的 src 在接近视口（rootMargin 800px）时才挂载，
 * 占位框高度提前占位，避免布局跳动；iframe 本身也 loading="lazy"。
 */
export default function EmbedPlayer({ embed }: Props) {
  const [collapsed, setCollapsed] = useState(false) // 默认展开
  const [near, setNear] = useState(false)
  const holderRef = useRef<HTMLDivElement>(null)
  const url = embedUrl(embed)
  const platform = PLATFORM_LABELS[embed.platform]

  useEffect(() => {
    const el = holderRef.current
    if (!el || !url) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: '800px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [url])

  return (
    <div className="embed-shell mt-4">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5">
        <span className="min-w-0 truncate text-xs text-ink-soft">
          <span className="mr-2 rounded border border-thread px-1.5 py-0.5 text-[10px] tracking-wide">
            {platform}
          </span>
          {embed.title ?? '可内嵌重温'}
        </span>
        <div className="flex shrink-0 items-center gap-3 text-xs">
          {url && (
            <button
              onClick={() => setCollapsed((v) => !v)}
              className="text-ink underline decoration-thread underline-offset-4 transition-colors hover:decoration-ink"
            >
              {collapsed ? '展开播放' : '收起'}
            </button>
          )}
          <a
            href={embed.url}
            target="_blank"
            rel="noreferrer"
            className="text-ink-soft transition-colors hover:text-ink"
          >
            在{platform}打开 ↗
          </a>
        </div>
      </div>

      {!collapsed && url && (
        <div ref={holderRef} className="aspect-video w-full border-t border-thread/50 bg-[#17150f]">
          {near ? (
            <iframe
              src={url}
              title={embed.title ?? '内嵌播放'}
              className="h-full w-full"
              scrolling="no"
              frameBorder={0}
              loading="lazy"
              allowFullScreen
              sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-paper/50">
              <span className="text-2xl" aria-hidden="true">
                ▶
              </span>
              <span className="text-[11px] tracking-widest">播放器将在接近时加载 · 不会自动播放</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
