// moments.json 内容校验：pnpm check:moments
// 失败以非 0 退出（可挂 CI / pre-commit）
import { readFileSync } from 'node:fs'

const VALID_TYPES = new Set(['game_event', 'music', 'mv', 'video', 'other'])
const VALID_SEASONS = new Set(['spring', 'summer', 'autumn', 'winter', 'none'])
const VALID_DENSITY = new Set(['compact', 'standard', 'feature'])

const data = JSON.parse(readFileSync('src/data/moments.json', 'utf8'))
const errors = []
const ids = new Set()

if (!Array.isArray(data)) {
  console.error('moments.json 顶层必须是数组')
  process.exit(1)
}

for (const m of data) {
  const at = (m && m.id) || '(无 id 节点)'
  const need = (cond, msg) => !cond && errors.push(`${at}: ${msg}`)

  need(typeof m.id === 'string' && m.id.trim() !== '', '缺 id')
  if (ids.has(m.id)) errors.push(`${at}: id 重复`)
  ids.add(m.id)
  need(typeof m.title === 'string' && m.title.trim() !== '', '缺 title')
  need(/^\d{4}-\d{2}-\d{2}$/.test(m.date) && !Number.isNaN(Date.parse(m.date)), `date 须为 YYYY-MM-DD（当前：${m.date}）`)
  need(VALID_TYPES.has(m.type), `type 非法：${m.type}`)
  need(VALID_SEASONS.has(m.seasonTone), `seasonTone 非法：${m.seasonTone}`)
  need(Array.isArray(m.subjects) && Array.isArray(m.authors), 'subjects/authors 须为数组')
  need(typeof m.summary === 'string', '缺 summary')
  need(Array.isArray(m.embeds) && Array.isArray(m.links) && Array.isArray(m.photos), 'embeds/links/photos 须为数组')
  if (m.density !== undefined) need(VALID_DENSITY.has(m.density), `density 非法：${m.density}`)

  m.embeds?.forEach((e, i) => {
    need(['bilibili', 'youtube', 'other'].includes(e.platform), `embeds[${i}].platform 非法`)
    need(typeof e.url === 'string' && e.url.startsWith('http'), `embeds[${i}].url 须为 http 链接`)
    if (e.platform === 'bilibili' && e.bvid) need(/^BV1[\w]{9}$/.test(e.bvid), `embeds[${i}].bvid 结构非法：${e.bvid}`)
    if (e.poster !== undefined) need(e.poster.startsWith('/'), `embeds[${i}].poster 须以 / 开头（public 相对路径）`)
  })
  m.photos?.forEach((p, i) => {
    need(typeof p.id === 'string' && p.id.trim() !== '', `photos[${i}] 缺 id`)
    need(typeof p.src === 'string' && p.src.startsWith('/'), `photos[${i}].src 须以 / 开头（当前：${p.src}）`)
  })
}

if (errors.length) {
  console.error(`✗ moments.json 校验未通过（${errors.length} 处）：`)
  for (const e of errors) console.error('  - ' + e)
  process.exit(1)
}
console.log(`✓ moments.json 校验通过：${data.length} 个节点，字段齐全。`)
