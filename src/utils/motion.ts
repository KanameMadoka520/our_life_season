/**
 * 低动效模式（第 9 轮）：
 * - `?motion=low` 开启、`?motion=full` 关闭，localStorage 记忆
 * - prefers-reduced-motion: reduce 恒为低动效
 * - 开启时 documentElement 带 data-motion="low"，CSS 隐藏非关键循环动画；
 *   JS 侧（粒子/3D）读 isLowMotion() 降档或不挂载
 */
export function initMotionFromUrl() {
  const v = new URLSearchParams(window.location.search).get('motion')
  if (v === 'low' || v === 'full') {
    try {
      localStorage.setItem('ols-motion', v)
    } catch {
      /* ignore */
    }
  }
  if (isLowMotion()) document.documentElement.dataset.motion = 'low'
}

export function isLowMotion(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
  try {
    return localStorage.getItem('ols-motion') === 'low'
  } catch {
    return false
  }
}
