import { useMemo } from 'react'

/**
 * 把开发者写的 CSS 片段作用域到指定节点：
 * 每条规则的选择器若未以 scope 开头，则自动加上 `#moment-{id} ` 前缀。
 * 有意保持简单的文本变换——这是高级能力，README 中有说明。
 */
export function scopeCss(css: string, scope: string): string {
  return css
    .split('}')
    .map((rule) => {
      const brace = rule.indexOf('{')
      if (brace < 0) return ''
      const sel = rule.slice(0, brace)
      const body = rule.slice(brace + 1)
      const selectors = sel
        .split(',')
        .map((s) => {
          const t = s.trim()
          if (!t) return ''
          return t.startsWith(scope) ? t : `${scope} ${t}`
        })
        .filter(Boolean)
        .join(', ')
      return selectors ? `${selectors} {${body}}` : ''
    })
    .filter(Boolean)
    .join('\n')
}

export default function ScopedCss({ scopeId, css }: { scopeId: string; css: string }) {
  const scoped = useMemo(() => scopeCss(css, `#${scopeId}`), [scopeId, css])
  return <style>{scoped}</style>
}
