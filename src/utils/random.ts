/**
 * 稳定伪随机：同一字符串永远得到同一个 [0, 1) 的值。
 * 用于相纸的初始位置与旋转——刷新页面不会「乱跳」，同 id 结果稳定。
 */
export function stableRandom(seed: string): number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  // 映射到 [0, 1)
  return ((h >>> 0) % 10000) / 10000
}

/** [min, max] 区间的稳定伪随机 */
export function stableRange(seed: string, min: number, max: number): number {
  return min + stableRandom(seed) * (max - min)
}
