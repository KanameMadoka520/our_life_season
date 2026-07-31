import type { ContentModule, Moment } from '../../types/moment'
import EmbedPlayer from '../../components/EmbedPlayer'
import PhotoFrame from '../../components/PhotoFrame'
import { LinkRow } from '../skins/shared'

const str = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v : undefined)

/**
 * 内容积木渲染器。支持的 type：
 * - text        { text }
 * - quote       { text, cite? }
 * - embed       { platform,bvid?,url,title? } 或 { embedIndex } 引用 moment.embeds
 * - photos      {} 渲染节点相框
 * - audio-note  { track?, artist?, text } 听歌手记
 * - link-row    {} 渲染节点外链行
 * - divider     { label? } 分隔细线
 */
export function renderModule(mod: ContentModule, moment: Moment, index: number): React.ReactNode {
  const p = mod.props ?? {}
  const key = `${mod.type}-${index}`

  switch (mod.type) {
    case 'text': {
      const text = str(p.text)
      return text ? (
        <p key={key} className="mt-3 text-sm leading-7 text-ink/90">
          {text}
        </p>
      ) : null
    }

    case 'quote': {
      const text = str(p.text)
      if (!text) return null
      return (
        <blockquote key={key} className="module-quote">
          <p>{text}</p>
          {str(p.cite) && <cite>—— {p.cite as string}</cite>}
        </blockquote>
      )
    }

    case 'embed': {
      const i = typeof p.embedIndex === 'number' ? p.embedIndex : -1
      const embed =
        i >= 0
          ? moment.embeds[i]
          : {
              platform: (p.platform as 'bilibili' | 'youtube' | 'other') ?? 'other',
              bvid: str(p.bvid),
              url: str(p.url) ?? '',
              title: str(p.title),
            }
      return embed && embed.url ? <EmbedPlayer key={key} embed={embed} /> : null
    }

    case 'photos':
      return <PhotoFrame key={key} photos={moment.photos} seed={moment.id} />

    case 'audio-note': {
      const text = str(p.text)
      if (!text) return null
      return (
        <div key={key} className="audio-note">
          <span className="audio-note-icon" aria-hidden="true">
            ♫
          </span>
          <div className="min-w-0">
            {(str(p.track) || str(p.artist)) && (
              <p className="text-[11px] tracking-wider text-ink-soft/90">
                {[str(p.track), str(p.artist)].filter(Boolean).join(' · ')}
              </p>
            )}
            <p className="mt-1 text-sm leading-6 text-ink/85">{text}</p>
          </div>
        </div>
      )
    }

    case 'link-row':
      return <LinkRow key={key} moment={moment} />

    case 'divider':
      return (
        <div key={key} className="module-divider" aria-hidden="true">
          {str(p.label) && <span>{p.label as string}</span>}
        </div>
      )

    default:
      return null
  }
}
