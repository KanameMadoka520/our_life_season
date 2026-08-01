import type { CSSProperties } from 'react'
import type { Moment } from '../types/moment'
import { getAccent } from './accents'
import ScopedCss from './ScopedCss'
import { renderModule } from './modules/renderModule'
import { BriefContent, DefaultContent } from './skins/shared'
import { SKINS, TYPE_DEFAULT_SKIN, resolveSkin } from './skins/registry'

const SAFE_CLASS = /^[\w\- ]+$/

/**
 * 节点呈现器：
 * - 选皮肤（moment.skin → 类型默认皮肤）
 * - 内容区：full = modules/默认编排；brief = 首层预算（summary + 一个 primary + 展开记忆）
 * - accent / layout / customClass / customCss 在此装配
 */
export default function MomentPresenter({
  moment: m,
  mode = 'full',
  onOpen,
}: {
  moment: Moment
  /** brief：沉浸时间线首层（V2 信息预算）；full：详情弹层等完整呈现 */
  mode?: 'full' | 'brief'
  onOpen?: () => void
}) {
  const Skin = resolveSkin(m)
  const skinName = m.skin && m.skin in SKINS ? m.skin : TYPE_DEFAULT_SKIN[m.type]

  const className = [
    'exhibit',
    `skin-${skinName}`,
    mode === 'brief' ? 'exhibit--brief' : '',
    mode === 'brief' && m.density ? `density-${m.density}` : '',
    m.layout && m.layout !== 'standard' ? `layout-${m.layout}` : '',
    m.customClass && SAFE_CLASS.test(m.customClass) ? m.customClass : '',
  ]
    .filter(Boolean)
    .join(' ')

  const style = { '--accent': getAccent(m) } as CSSProperties

  return (
    <article id={`moment-${m.id}`} className={className} style={style}>
      {m.customCss && <ScopedCss scopeId={`moment-${m.id}`} css={m.customCss} />}
      <Skin moment={m}>
        {mode === 'brief' ? (
          <BriefContent moment={m} onOpen={onOpen} />
        ) : m.modules && m.modules.length > 0 ? (
          m.modules.map((mod, i) => renderModule(mod, m, i))
        ) : (
          <DefaultContent moment={m} />
        )}
      </Skin>
    </article>
  )
}
