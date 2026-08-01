/** 季节情绪：轻微影响节点强调色，四季共存在一个站点里 */
export type SeasonTone = 'spring' | 'summer' | 'autumn' | 'winter' | 'none'

export type MomentType = 'game_event' | 'music' | 'mv' | 'video' | 'other'

export interface Embed {
  platform: 'bilibili' | 'youtube' | 'other'
  /** B 站 BV 号（可选） */
  bvid?: string
  /** 原始链接 */
  url: string
  title?: string
  /** 首帧封面（poster 立面用）；缺省时回退节点首图 / 类型底板 */
  poster?: string
}

export interface MomentLink {
  label: string
  url: string
}

export interface Photo {
  id: string
  /** 图片路径（本地 public 资源优先） */
  src: string
  alt: string
  caption?: string
}

/** 节点版式（CSS 修饰，可选） */
export type MomentLayout = 'standard' | 'hero-media' | 'media-first' | 'compact'

/** 首层信息密度：compact 简签 / standard 标准 / feature 主推（大图或媒体优先） */
export type MomentDensity = 'compact' | 'standard' | 'feature'

/**
 * 内容积木：modules 存在时按顺序渲染内容区，替代默认编排。
 * props 为各类型自有参数（见 presentation/modules/renderModule.tsx）。
 */
export interface ContentModule {
  type: 'text' | 'quote' | 'embed' | 'photos' | 'audio-note' | 'link-row' | 'divider'
  props?: Record<string, unknown>
  // TODO: 'custom-html' 类型（需消毒，暂不支持）
}

/** 时间线节点：一颗被串起来的贝壳 */
export interface Moment {
  id: string
  title: string
  /** YYYY-MM-DD */
  date: string
  seasonTone: SeasonTone
  type: MomentType
  /** 题材 / 游戏名，可多个 */
  subjects: string[]
  /** 作者 / 厂商 / 来源 */
  authors: string[]
  /** 一两句：为什么对我们重要 */
  summary: string
  embeds: Embed[]
  links: MomentLink[]
  photos: Photo[]

  /* ---- 第 2 轮：个性化呈现（全部可选，向后兼容） ---- */
  /** 皮肤名，见 presentation/skins/registry.ts；缺省时按 type 映射默认皮肤 */
  skin?: string
  /** 覆盖季节强调色（任意 CSS 色值） */
  accent?: string
  /** 装饰开关（如 "thread" | "glow" | "stamp" | "film-sprocket"），由皮肤自行响应 */
  ornaments?: string[]
  layout?: MomentLayout
  /** 挂到 article 上的 class（仅允许字母数字、-、_ 与空格） */
  customClass?: string
  /**
   * 开发者级：作用域 CSS 片段。选择器会自动加上 #moment-{id} 前缀，
   * 防止污染全局。高级能力，谨慎使用。
   */
  customCss?: string
  /** 内容积木：存在时按顺序渲染，替代 summary/embeds/links/photos 默认编排 */
  modules?: ContentModule[]
  /** 首层密度（V2）：缺省 standard */
  density?: MomentDensity

  /* ---- 音乐向（可选） ---- */
  trackTitle?: string
  artistName?: string
  album?: string
  duration?: string
  listenUrl?: string

  /* ---- 游戏向（可选） ---- */
  gameTitle?: string
  eventName?: string
  patch?: string
}

export const TYPE_LABELS: Record<MomentType, string> = {
  game_event: '游戏活动',
  music: '音乐',
  mv: 'MV',
  video: '影像',
  other: '其他',
}

export const SEASON_LABELS: Record<SeasonTone, string> = {
  spring: '春',
  summer: '夏',
  autumn: '秋',
  winter: '冬',
  none: '',
}
