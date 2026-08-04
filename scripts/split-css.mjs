// 一次性拆分脚本（第 10 轮）：src/index.css → src/styles/*.css
// 原则：按注释横幅切块 → 按内容路由到分层文件 → 同文件内保持原始先后顺序（级联不变）
// 用法：node scripts/split-css.mjs   （执行后请人工抽查 + pnpm build 验证）
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const SRC = 'src/index.css'
const lines = readFileSync(SRC, 'utf8').split('\n')

// 1) 在「行首 /* 」处切块（连续的 /* */ 头注释与其下规则视为一块）
const chunks = []
let cur = []
for (const line of lines) {
  if (line.startsWith('/*') && cur.length > 0) {
    chunks.push(cur.join('\n'))
    cur = []
  }
  cur.push(line)
}
if (cur.length) chunks.push(cur.join('\n'))

// 2) 路由表（顺序即优先级）：[目标文件, 匹配模式]
const ROUTES = [
  ['_skip', [/\.view-switch/, /\.view-tab\b/, /\.hero-orbit/, /\.orbit-star/]], // 死代码：已删组件
  ['tokens', [/@theme/]],
  ['motion', [/prefers-reduced-motion/, /data-motion/, /@keyframes (view-in|row-in|idx-in|chip-pop)/, /\.reveal\b/]],
  ['hero', [/\.hero-/, /\.sky-/, /\.particle-canvas/, /\.garland-/, /\.enter-band/, /\.enter-mist/, /\.enter-wash/]],
  [
    'timeline',
    [/\.thread-/, /\.bead\b/, /\.ghost-no/, /\.year-divider/, /\.cv-hint/, /\.winding-/, /\.curve-/, /\.row-jitter/, /\.tilt-box/, /\.exhibit--brief/, /\.density-/, /\.brief-/],
  ],
  ['views', [/\.g-card/, /\.idx-/, /\.detail-/, /\.stellar-/, /\.view-panel/]],
  [
    'skins',
    [/\.exhibit\b/, /\.skin-/, /\.subject-badge/, /\.vinyl-/, /\.track-/, /\.staff-/, /\.ribbon-/, /\.poster-/, /\.memory-tag/, /\.cinema-/, /\.film-/, /\.letter-/, /\.layout-/, /\.moment-title/],
  ],
  ['base', [/^html\s/m, /^body\s*/m, /::selection/, /overflow-x/]],
]

const out = new Map() // file → chunk[]
let routed = { total: 0 }
for (const raw of chunks) {
  const text = raw.trim()
  if (!text) continue
  // 纯注释块（轮次标题等）：并入前一块的去向；若在最前则进 base
  if (!text.includes('{')) {
    if (text.includes('@import "tailwindcss"')) continue // 入口统一处理
    const prev = out.get('_last')
    if (prev) prev.chunks.push(raw)
    else push('base', raw)
    continue
  }
  let target = 'components' // 默认层
  for (const [file, pats] of ROUTES) {
    if (pats.some((p) => p.test(text))) {
      target = file
      break
    }
  }
  if (target === '_skip') continue
  push(target, raw)
  routed[target] = (routed[target] ?? 0) + 1
  routed.total++
}
function push(file, raw) {
  if (!out.has(file)) out.set(file, [])
  out.get(file).push(raw)
  out.set('_last', { file, chunks: out.get(file) })
}

// 3) 写文件
mkdirSync('src/styles', { recursive: true })
const HEAD = {
  tokens: '/* tokens：V2 色板 / 字体 / 阴影 / 缓动（改颜色只动这里） */',
  base: '/* base：html/body/选区/纸面颗粒/全局溢出兜底 */',
  hero: '/* hero：首屏电影场景 / 天空旅程 / 入展过渡带 / 挂饰 / 品牌锁 */',
  timeline: '/* timeline：丝线串珠 / 蛇形星线 / 邮票齿孔卡 / 年份分节 / 序号 */',
  skins: '/* skins：展柜底盘与各皮肤材料工艺（改皮肤只动这里） */',
  components: '/* components：挑线台 / 内嵌媒体 / 相框 / 页脚星座 / 空状态 / BGM / 积木 */',
  views: '/* views：展廊 / 索引 / 星图 / 详情弹层 */',
  motion: '/* motion：进场 / 切换动画 / reduced-motion 与低动效降级 */',
}
const ORDER = ['tokens', 'base', 'hero', 'timeline', 'skins', 'components', 'views', 'motion']
for (const f of ORDER) {
  const body = (out.get(f) ?? []).join('\n\n')
  writeFileSync(`src/styles/${f}.css`, `${HEAD[f]}\n\n${body}\n`)
  console.log(`${f}.css  ${(out.get(f) ?? []).length} 块  ${body.split('\n').length} 行`)
}

// 4) 入口
writeFileSync(
  'src/styles/index.css',
  `/* Our Life Season 样式入口（第 10 轮拆分）
   顺序即级联：tokens → base → hero → timeline → skins → components → views → motion */
@import "tailwindcss";
${ORDER.map((f) => `@import "./${f}.css";`).join('\n')}
`,
)
console.log('index.css 入口已生成')
