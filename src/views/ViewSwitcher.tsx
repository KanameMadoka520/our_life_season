import { VIEW_MODES, type ViewMode } from './viewMode'

interface Props {
  mode: ViewMode
  onChange: (m: ViewMode) => void
  /** 当前筛选后的节点数 */
  count: number
}

/**
 * 排版模式切换：沉浸 / 展廊 / 索引。
 * 视觉学方舟官网的页签语言：EN 微标 + 斜切角 + 细线框。
 */
export default function ViewSwitcher({ mode, onChange, count }: Props) {
  return (
    <div className="view-switch" role="tablist" aria-label="排版模式">
      <span className="view-switch__label">
        VIEW <i>//</i> 排版
      </span>
      <div className="view-switch__tabs">
        {VIEW_MODES.map((v) => (
          <button
            key={v.id}
            role="tab"
            aria-selected={mode === v.id}
            data-active={mode === v.id}
            className="view-tab"
            onClick={() => onChange(v.id)}
            title={v.hint}
          >
            <span className="view-tab__en">{v.en}</span>
            <span className="view-tab__zh">{v.zh}</span>
          </button>
        ))}
      </div>
      <span className="view-switch__count">
        {count} <i>/</i> 颗贝壳
      </span>
    </div>
  )
}
