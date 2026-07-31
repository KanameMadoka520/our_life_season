// 艺术资产优化：art/src/*.png → public/art/*.webp（限宽 + 压缩）
// 用法：node scripts/optimize-art.mjs
import { mkdir, readdir } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const SRC = 'art/src'
const OUT = 'public/art'

/** 各类资产的最大宽度（Retina 够用即可，CF Pages 上更轻） */
const MAX_W = {
  'hero-kv': 2560,
  'star-chart': 2048,
  'season-spring': 2048,
  'season-summer': 2048,
  'season-autumn': 2048,
  'season-winter': 2048,
  'shell-garland': 1600,
  'plate-music': 1600,
  'plate-game': 1600,
  'paper-grain': 1024,
  'empty-state': 1200,
}

await mkdir(OUT, { recursive: true })
const files = (await readdir(SRC)).filter((f) => f.endsWith('.png'))
for (const f of files) {
  const name = f.replace(/\.png$/, '')
  const maxW = MAX_W[name] ?? 1600
  const img = sharp(path.join(SRC, f))
  const meta = await img.metadata
  const w = Math.min(meta.width ?? maxW, maxW)
  const out = path.join(OUT, `${name}.webp`)
  const info = await img.resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toFile(out)
  console.log(`${name}.webp  ${w}px  ${(info.size / 1024).toFixed(0)}KB`)
}

// 节点相纸：art/src/photos/*.png → public/photos/*.webp
const PHOTOS_SRC = 'art/src/photos'
const PHOTOS_OUT = 'public/photos'
try {
  const pfiles = (await readdir(PHOTOS_SRC)).filter((f) => f.endsWith('.png'))
  for (const f of pfiles) {
    const name = f.replace(/\.png$/, '')
    const info = await sharp(path.join(PHOTOS_SRC, f))
      .resize({ width: 1200, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(path.join(PHOTOS_OUT, `${name}.webp`))
    console.log(`photos/${name}.webp  ${(info.size / 1024).toFixed(0)}KB`)
  }
} catch {
  /* 还没有相纸目录就跳过 */
}
console.log('done.')
