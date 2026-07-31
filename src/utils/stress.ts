import type { Moment } from '../types/moment'

/**
 * 开发压测：?stress=800 时把真实节点确定性克隆成 N 颗，
 * 用来验证虚拟滚动 / content-visibility 在几百几千节点下的表现。
 * 仅 DEV 生效（App 里 gate），生产构建不会被触发。
 */
export function synthesizeStressMoments(base: Moment[], target: number): Moment[] {
  if (target <= base.length) return base
  const out: Moment[] = [...base]
  const start = Date.UTC(2019, 0, 1)
  let i = 0
  while (out.length < target) {
    const src = base[i % base.length]
    const round = Math.floor(i / base.length)
    // 每个克隆错开 3 天 + 一轮错开 1 天，日期自然铺开
    const d = new Date(start + (i * 3 + round) * 86400000)
    out.push({
      ...src,
      id: `${src.id}--stress-${round}-${i % base.length}`,
      title: `${src.title} · 回响 ${String(round + 1).padStart(2, '0')}`,
      date: d.toISOString().slice(0, 10),
      // 压测时去掉重型 embed 的一半，模拟真实混合数据
      embeds: i % 2 === 0 ? src.embeds : [],
    })
    i++
  }
  return out
}
