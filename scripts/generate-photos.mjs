/**
 * 生成统一风格的本地相纸 SVG → public/photos/*.svg
 * 用法：pnpm gen:photos
 *
 * 初版用「渐变色块 + 极简图形 + 手写感标注」作为占位相纸，
 * 风格统一、可离线构建；替换成真实照片时只需改 moments.json 里的 src。
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'photos')
mkdirSync(outDir, { recursive: true })

// 季节调色板：每张照片 [底色起, 底色止, 点缀色, 标注文字色]
const PALETTES = {
  winter: ['#dfe8f2', '#aebfd8', '#f5f8fc', '#4a5b74'],
  spring: ['#eaf3e6', '#c4dcc0', '#f2c9d4', '#4c6b52'],
  summer: ['#fdf0d3', '#f5c97b', '#e88f6a', '#7a4f28'],
  autumn: ['#f3e2cf', '#d9a06b', '#b3543f', '#6b3f2a'],
}

/** 极简图形库：太阳/月亮、山、海、星、雪、花 —— 用基础形状拼出「那一幕」 */
function scene(kind, accent, w, h) {
  const shapes = {
    aurora: `<path d="M0 ${h * 0.42} Q ${w * 0.25} ${h * 0.18} ${w * 0.5} ${h * 0.38} T ${w} ${h * 0.3} V0 H0 Z" fill="${accent}" opacity="0.55"/>
      <path d="M0 ${h * 0.55} Q ${w * 0.3} ${h * 0.32} ${w * 0.6} ${h * 0.5} T ${w} ${h * 0.45} V0 H0 Z" fill="${accent}" opacity="0.35"/>
      <path d="M0 ${h * 0.86} L ${w * 0.3} ${h * 0.62} L ${w * 0.55} ${h * 0.86} Z" fill="#3d4a5c" opacity="0.85"/>
      <path d="M${w * 0.4} ${h * 0.86} L ${w * 0.68} ${h * 0.58} L ${w} ${h * 0.86} Z" fill="#2f3b4c" opacity="0.9"/>`,
    stars: `<g fill="${accent}">${Array.from({ length: 26 }, (_, i) => {
      const x = (i * 73) % w, y = (i * 131) % (h * 0.7), r = 1 + ((i * 7) % 3)
      return `<circle cx="${x}" cy="${y}" r="${r}" opacity="${0.4 + ((i * 13) % 60) / 100}"/>`
    }).join('')}</g>
      <path d="M0 ${h * 0.82} Q ${w * 0.5} ${h * 0.7} ${w} ${h * 0.84} V${h} H0 Z" fill="#33404f" opacity="0.9"/>`,
    sea: `<path d="M0 ${h * 0.6} Q ${w * 0.25} ${h * 0.55} ${w * 0.5} ${h * 0.6} T ${w} ${h * 0.6} V${h} H0 Z" fill="${accent}" opacity="0.5"/>
      <path d="M0 ${h * 0.72} Q ${w * 0.25} ${h * 0.68} ${w * 0.5} ${h * 0.72} T ${w} ${h * 0.72} V${h} H0 Z" fill="${accent}" opacity="0.7"/>
      <circle cx="${w * 0.72}" cy="${h * 0.3}" r="${w * 0.09}" fill="${accent}" opacity="0.85"/>`,
    lantern: `<circle cx="${w * 0.5}" cy="${h * 0.42}" r="${w * 0.13}" fill="${accent}" opacity="0.9"/>
      <rect x="${w * 0.46}" y="${h * 0.27}" width="${w * 0.08}" height="${h * 0.03}" rx="2" fill="${accent}"/>
      <path d="M0 ${h * 0.75} Q ${w * 0.5} ${h * 0.68} ${w} ${h * 0.76} V${h} H0 Z" fill="#8a5a33" opacity="0.55"/>
      <circle cx="${w * 0.22}" cy="${h * 0.6}" r="${w * 0.05}" fill="${accent}" opacity="0.6"/>
      <circle cx="${w * 0.8}" cy="${h * 0.66}" r="${w * 0.04}" fill="${accent}" opacity="0.5"/>`,
    firework: `<g stroke="${accent}" stroke-width="3" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6, cx = w * 0.5, cy = h * 0.38, r1 = w * 0.06, r2 = w * 0.17
      return `<line x1="${cx + Math.cos(a) * r1}" y1="${cy + Math.sin(a) * r1}" x2="${cx + Math.cos(a) * r2}" y2="${cy + Math.sin(a) * r2}" opacity="0.85"/>`
    }).join('')}</g>
      <g stroke="${accent}" stroke-width="2" stroke-linecap="round" opacity="0.5">${Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4 + 0.4, cx = w * 0.76, cy = h * 0.6, r1 = w * 0.03, r2 = w * 0.08
        return `<line x1="${cx + Math.cos(a) * r1}" y1="${cy + Math.sin(a) * r1}" x2="${cx + Math.cos(a) * r2}" y2="${cy + Math.sin(a) * r2}"/>`
      }).join('')}</g>`,
    snow: `<g fill="${accent}">${Array.from({ length: 34 }, (_, i) => {
      const x = (i * 97) % w, y = (i * 61) % h, r = 1.5 + ((i * 11) % 4)
      return `<circle cx="${x}" cy="${y}" r="${r}" opacity="${0.35 + ((i * 17) % 55) / 100}"/>`
    }).join('')}</g>
      <rect x="${w * 0.38}" y="${h * 0.52}" width="${w * 0.24}" height="${h * 0.2}" rx="4" fill="#5c6b80" opacity="0.9"/>
      <path d="M${w * 0.34} ${h * 0.54} L ${w * 0.5} ${h * 0.4} L ${w * 0.66} ${h * 0.54} Z" fill="#48566a"/>
      <rect x="${w * 0.46}" y="${h * 0.58}" width="${w * 0.08}" height="${h * 0.08}" rx="1" fill="#f7e3a1"/>`,
    blossom: `<g fill="${accent}">${Array.from({ length: 16 }, (_, i) => {
      const x = (i * 89) % w, y = (i * 53) % (h * 0.75)
      return `<ellipse cx="${x}" cy="${y}" rx="7" ry="4.5" transform="rotate(${(i * 37) % 180} ${x} ${y})" opacity="${0.45 + ((i * 19) % 45) / 100}"/>`
    }).join('')}</g>
      <path d="M0 ${h * 0.78} Q ${w * 0.5} ${h * 0.72} ${w} ${h * 0.8} V${h} H0 Z" fill="#7d9679" opacity="0.5"/>`,
    leaves: `<g fill="${accent}">${Array.from({ length: 14 }, (_, i) => {
      const x = (i * 83) % w, y = (i * 67) % h
      return `<path d="M${x} ${y} q 10 -14 20 0 q -10 14 -20 0" transform="rotate(${(i * 41) % 360} ${x + 10} ${y})" opacity="${0.5 + ((i * 23) % 40) / 100}"/>`
    }).join('')}</g>
      <circle cx="${w * 0.24}" cy="${h * 0.28}" r="${w * 0.08}" fill="#f2c14e" opacity="0.7"/>`,
    window: `<rect x="${w * 0.3}" y="${h * 0.22}" width="${w * 0.4}" height="${h * 0.5}" rx="6" fill="${accent}" opacity="0.35"/>
      <line x1="${w * 0.5}" y1="${h * 0.22}" x2="${w * 0.5}" y2="${h * 0.72}" stroke="${accent}" stroke-width="3" opacity="0.6"/>
      <line x1="${w * 0.3}" y1="${h * 0.47}" x2="${w * 0.7}" y2="${h * 0.47}" stroke="${accent}" stroke-width="3" opacity="0.6"/>
      <circle cx="${w * 0.42}" cy="${h * 0.36}" r="${w * 0.045}" fill="${accent}" opacity="0.8"/>`,
    classroom: `<rect x="${w * 0.14}" y="${h * 0.55}" width="${w * 0.3}" height="${h * 0.06}" rx="2" fill="${accent}" opacity="0.75"/>
      <rect x="${w * 0.56}" y="${h * 0.55}" width="${w * 0.3}" height="${h * 0.06}" rx="2" fill="${accent}" opacity="0.75"/>
      <rect x="${w * 0.3}" y="${h * 0.16}" width="${w * 0.4}" height="${h * 0.26}" rx="4" fill="${accent}" opacity="0.3"/>
      <path d="M${w * 0.3} ${h * 0.42} L ${w * 0.62} ${h * 0.72} L ${w * 0.7} ${h * 0.72} L ${w * 0.7} ${h * 0.42} Z" fill="${accent}" opacity="0.4"/>`,
  }
  return shapes[kind] ?? ''
}

// 文件名 → [季节, 图形, 标注]
const PHOTOS = {
  'aurora-1': ['winter', 'aurora', '第一缕光'],
  'aurora-2': ['winter', 'stars', '营地之夜'],
  'aurora-3': ['winter', 'stars', '黎明之前'],
  'sakura-1': ['spring', 'blossom', '站台之春'],
  'sakura-2': ['spring', 'blossom', '花信'],
  'fes-1': ['summer', 'lantern', '海灯'],
  'fes-2': ['summer', 'firework', '烟火一瞬'],
  'fes-3': ['summer', 'sea', '夏日集市'],
  'fes-4': ['summer', 'sea', '散场之前'],
  'snow-1': ['winter', 'snow', '零点直播间'],
  'snow-2': ['winter', 'window', '窗霜'],
  'snow-3': ['winter', 'snow', '雪停之后'],
  'anniv-1': ['autumn', 'stars', '回信墙'],
  'anniv-2': ['autumn', 'leaves', '三周年'],
  'anniv-3': ['autumn', 'sea', '归港'],
  'june-1': ['summer', 'classroom', '最后一节课'],
  'june-2': ['summer', 'window', '六月未央'],
}

const W = 800, H = 600

for (const [name, [season, kind, label]] of Object.entries(PHOTOS)) {
  const [from, to, accent, ink] = PALETTES[season]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.7" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  ${scene(kind, accent, W, H)}
  <text x="${W - 28}" y="${H - 26}" text-anchor="end" font-family="'Noto Serif SC', 'Songti SC', serif" font-size="26" fill="${ink}" opacity="0.75" letter-spacing="4">${label}</text>
</svg>
`
  writeFileSync(join(outDir, `${name}.svg`), svg, 'utf8')
  console.log(`✓ public/photos/${name}.svg`)
}
console.log(`\n共生成 ${Object.keys(PHOTOS).length} 张相纸`)
