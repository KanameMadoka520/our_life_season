import { useEffect, useRef, useState } from 'react'
import type { Embed } from '../types/moment'

interface Props {
  embed: Embed
  /** poster 缺省时的兜底封面（节点首图等） */
  fallbackPoster?: string
}

const PLATFORM_LABELS: Record<Embed['platform'], string> = {
  bilibili: 'B 站',
  youtube: 'YouTube',
  other: '站外',
}

/** 生成内嵌播放器 URL；autoplay 仅应在用户显式点击后开启 */
function embedUrl(embed: Embed, autoplay: boolean): string | null {
  if (embed.platform === 'bilibili' && embed.bvid) {
    return `https://player.bilibili.com/player.html?bvid=${embed.bvid}&autoplay=${autoplay ? 1 : 0}`
  }
  if (embed.platform === 'youtube') {
    const m = embed.url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/)
    if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0${autoplay ? '&autoplay=1' : ''}`
    return embed.url || null
  }
  return null
}

/**
 * 嵌入播放（V2 媒体合同）：
 * 有封面时先呈现「首帧立面」——poster + 播放键 + 首帧预览 · 不自动播放；
 * 只有用户按下播放键才挂载 iframe（此时 autoplay=1 是用户的明确意志）。
 * 无封面兜底：接近视口才挂 iframe（autoplay=0），占位框先占位避免跳动。
 */
export default function EmbedPlayer({ embed, fallbackPoster }: Props) {
  const [collapsed, setCollapsed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [near, setNear] = useState(false)
  const holderRef = useRef<HTMLDivElement>(null)
  const platform = PLATFORM_LABELS[embed.platform]
  const poster = embed.poster ?? fallbackPoster
  const idleUrl = embedUrl(embed, false)
  const playUrl = embedUrl(embed, true)

  useEffect(() => {
    // 无封面兜底路径：接近视口再挂 iframe
    const el = holderRef.current
    if (!el || poster || !idleUrl) return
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
  }, [idleUrl, poster])

  return (
    <div className="embed-shell mt-4">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5">
        <span className="min-w-0 truncate text-xs text-ink-soft">
          <span className="mr-2 rounded border border-thread px-1.5 py-0.5 text-[10px] tracking-wide">{platform}</span>
          {embed.title ?? '可内嵌重温'}
        </span>
        <div className="flex shrink-0 items-center gap-3 text-xs">
          {idleUrl && (
            <button
              onClick={() => {
                setCollapsed((v) => !v)
                if (collapsed) setPlaying(false) // 重新展开时回到立面，不自动播
              }}
              className="text-ink underline decoration-thread underline-offset-4 transition-colors hover:decoration-ink"
            >
              {collapsed ? '展开' : '收起'}
            </button>
          )}
          <a href={embed.url} target="_blank" rel="noreferrer" className="text-ink-soft transition-colors hover:text-ink">
            在{platform}打开 ↗
          </a>
        </div>
      </div>

      {!collapsed && idleUrl && (
        <div ref={holderRef} className="embed-stage aspect-video w-full border-t border-thread/50">
          {playing && playUrl ? (
            <iframe
              src={playUrl}
              title={embed.title ?? '内嵌播放'}
              className="h-full w-full"
              scrolling="no"
              frameBorder={0}
              loading="lazy"
              allowFullScreen
              sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
              referrerPolicy="no-referrer"
            />
          ) : poster ? (
            <button className="embed-poster" onClick={() => setPlaying(true)} aria-label={`播放：${embed.title ?? '视频'}（不会自动播放）`}>
              <img src={poster} alt="" loading="lazy" decoding="async" />
              <span className="embed-poster-play" aria-hidden="true">
                ▶
              </span>
              <span className="embed-poster-tag">首帧预览 · 不自动播放</span>
            </button>
          ) : near ? (
            <iframe
              src={idleUrl}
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
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-[#17150f] text-paper/50">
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
