import type { Moment } from '../../types/moment'
import { SEASON_LABELS, TYPE_LABELS } from '../../types/moment'
import { formatDate } from '../../utils/filters'
import EmbedPlayer from '../../components/EmbedPlayer'
import PhotoFrame from '../../components/PhotoFrame'

/** 类型 EN 微标（学方舟官网的双语小标签语言） */
const TYPE_EN: Record<Moment['type'], string> = {
  game_event: 'EVENT',
  music: 'MUSIC',
  mv: 'MV',
  video: 'FILM',
  other: 'NOTE',
}

/** 卡片 meta 行：日期（强调色）+ EN // 类型 · 季节 */
export function CardMeta({ moment: m }: { moment: Moment }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <time
        dateTime={m.date}
        className="font-display text-sm font-medium tracking-wide"
        style={{ color: 'var(--accent)' }}
      >
        {formatDate(m.date)}
      </time>
      <span className="text-[10px] tracking-[0.22em] text-ink-soft/80 uppercase">
        {TYPE_EN[m.type]} <i className="opacity-45 not-italic">//</i> {TYPE_LABELS[m.type]}
        {m.seasonTone !== 'none' && ` · ${SEASON_LABELS[m.seasonTone]}`}
      </span>
    </div>
  )
}

/** 题材徽章 + 署名 */
export function SubjectsRow({ moment: m }: { moment: Moment }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-soft">
      {m.subjects.map((s) => (
        <span key={s} className="subject-badge">
          {s}
        </span>
      ))}
      <span className="ml-auto font-display italic">by {m.authors.join(' · ')}</span>
    </div>
  )
}

/** 外链行 */
export function LinkRow({ moment: m }: { moment: Moment }) {
  if (m.links.length === 0) return null
  return (
    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
      {m.links.map((l) => (
        <a
          key={l.url}
          href={l.url}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-ink-soft underline decoration-thread underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
        >
          {l.label} ↗
        </a>
      ))}
    </div>
  )
}

/** 标准标题 */
export function CardTitle({ moment: m, className = '' }: { moment: Moment; className?: string }) {
  return (
    <h3 className={`moment-title font-display text-xl leading-snug font-semibold sm:text-2xl ${className}`}>
      {m.title}
    </h3>
  )
}

/**
 * 默认内容编排（无 modules 时）：
 * summary → embeds → links → 相框
 */
export function DefaultContent({ moment: m }: { moment: Moment }) {
  return (
    <>
      {m.summary && <p className="mt-3 text-sm leading-7 text-ink/90">{m.summary}</p>}
      {m.embeds.map((e, i) => (
        <EmbedPlayer key={`${e.platform}-${e.bvid ?? i}`} embed={e} fallbackPoster={m.photos[0]?.src} />
      ))}
      <LinkRow moment={m} />
      <PhotoFrame photos={m.photos} seed={m.id} />
    </>
  )
}

/**
 * V2 首层信息预算（brief）：summary + 仅一个 primary 模块 + 内容清单 + 「展开记忆 ↗」。
 * primary：首段 embed（poster 立面）或首张相纸；compact 密度不带媒体。
 */
export function BriefContent({ moment: m, onOpen }: { moment: Moment; onOpen?: () => void }) {
  const density = m.density ?? 'standard'
  const primaryEmbed = m.embeds[0]
  const primaryPhoto = m.photos[0]
  const extras: string[] = []
  if (m.photos.length > 0) extras.push(`${m.photos.length} 张相纸`)
  if (m.embeds.length > 1) extras.push(`${m.embeds.length} 段影像`)
  if (m.links.length > 0) extras.push(`${m.links.length} 条外链`)

  return (
    <>
      {m.summary && <p className="mt-3 text-sm leading-7 text-ink/90">{m.summary}</p>}
      {density !== 'compact' && primaryEmbed && (
        <EmbedPlayer embed={primaryEmbed} fallbackPoster={primaryPhoto?.src} />
      )}
      {density !== 'compact' && !primaryEmbed && primaryPhoto && (
        <figure className={`brief-cover ${density === 'feature' ? 'brief-cover--feature' : ''}`}>
          <img src={primaryPhoto.src} alt={primaryPhoto.alt} loading="lazy" decoding="async" />
          {primaryPhoto.caption && <figcaption>{primaryPhoto.caption}</figcaption>}
        </figure>
      )}
      <div className="mt-4 flex items-center gap-3">
        <button className="brief-open" onClick={onOpen}>
          展开记忆 ↗
        </button>
        {extras.length > 0 && <span className="text-[11px] tracking-[0.12em] text-ink-soft/75">{extras.join(' · ')}</span>}
      </div>
    </>
  )
}
