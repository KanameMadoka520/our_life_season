import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

/**
 * 仅开发环境的编辑器接口（apply: 'serve'，生产 build 不注册，dist 纯静态）：
 *   PUT  /__editor/moments  body: 完整 Moment[] JSON → 写回 src/data/moments.json
 *   POST /__editor/upload   body: { name, dataBase64 } → 写入 public/photos/user/，返回可访问路径
 * 安全：只允许这两个路径；上传限类型/限 5MB/文件名安全化，禁路径穿越。
 */
function editorApi(): Plugin {
  return {
    name: 'ols-editor-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__editor/moments', (req, res) => {
        if (req.method !== 'PUT' && req.method !== 'POST') {
          res.statusCode = 405
          res.end('Method Not Allowed')
          return
        }
        let body = ''
        req.on('data', (chunk) => {
          body += chunk
          if (body.length > 4_000_000) req.destroy() // 防御：限制 4MB
        })
        req.on('end', () => {
          try {
            const data: unknown = JSON.parse(body)
            if (!Array.isArray(data)) throw new Error('请求体必须是 Moment 数组')
            for (const m of data) {
              if (
                !m ||
                typeof m.id !== 'string' ||
                typeof m.title !== 'string' ||
                typeof m.date !== 'string' ||
                typeof m.type !== 'string'
              ) {
                throw new Error('节点缺少必要字段：id / title / date / type')
              }
            }
            // 只允许写这一个路径
            const file = path.resolve(server.config.root, 'src/data/moments.json')
            fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', 'utf8')
            res.setHeader('content-type', 'application/json')
            res.end(JSON.stringify({ ok: true, count: data.length }))
          } catch (err) {
            res.statusCode = 400
            res.setHeader('content-type', 'application/json')
            res.end(JSON.stringify({ ok: false, error: String(err) }))
          }
        })
      })

      /* ---- 图片上传：只写 public/photos/user/；jpg/png 自动转 webp ---- */
      const EXT_OK: Record<string, string> = {
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.webp': 'image/webp',
        '.gif': 'image/gif',
      }
      server.middlewares.use('/__editor/upload', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end('Method Not Allowed')
          return
        }
        let body = ''
        req.on('data', (chunk) => {
          body += chunk
          if (body.length > 9_500_000) req.destroy() // base64 后约 7MB 上限
        })
        req.on('end', () => {
          const fail = (msg: string) => {
            res.statusCode = 400
            res.setHeader('content-type', 'application/json')
            res.end(JSON.stringify({ ok: false, error: msg }))
          }
          void (async () => {
            try {
              const { name, dataBase64 } = JSON.parse(body) as { name?: string; dataBase64?: string }
              if (!name || !dataBase64) throw new Error('缺 name / dataBase64')
              const ext = path.extname(name).toLowerCase()
              if (!EXT_OK[ext]) throw new Error(`只支持图片：${Object.keys(EXT_OK).join(' / ')}`)
              let buf = Buffer.from(dataBase64, 'base64')
              if (buf.length > 5 * 1024 * 1024) throw new Error('图片超过 5MB')
              if (buf.length < 24) throw new Error('文件内容异常')

              // jpg/png 统一转 webp（限 1920 边长，q82）；gif 保留动画原样；已较小的 webp 原样
              let outExt = ext
              if (ext !== '.gif' && ext !== '.webp') {
                const sharp = (await import('sharp')).default
                buf = await sharp(buf).rotate().resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer()
                outExt = '.webp'
              } else if (ext === '.webp' && buf.length > 400 * 1024) {
                const sharp = (await import('sharp')).default
                buf = await sharp(buf).rotate().resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer()
              }

              // 文件名：时间戳 + 短 hash + 白名单扩展名（杜绝路径穿越）
              const hash = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8)
              const fname = `${Date.now().toString(36)}-${hash}${outExt}`
              const dir = path.resolve(server.config.root, 'public/photos/user')
              fs.mkdirSync(dir, { recursive: true })
              fs.writeFileSync(path.join(dir, fname), buf)
              res.setHeader('content-type', 'application/json')
              res.end(JSON.stringify({ ok: true, path: `/photos/user/${fname}`, bytes: buf.length }))
            } catch (err) {
              fail(String(err instanceof Error ? err.message : err))
            }
          })()
        })
      })
    },
  }
}

/** 分享元信息：VITE_SITE_URL 存在时 og:url/og:image 用绝对地址，否则保持相对（本地/预览） */
function siteMeta(): Plugin {
  return {
    name: 'ols-site-meta',
    transformIndexHtml(html) {
      const site = (process.env.VITE_SITE_URL ?? '').replace(/\/+$/, '')
      return html.split('%OLS_SITE_URL%').join(site)
    },
  }
}

// 纯静态 SPA：构建产物为 dist/，可直接丢上 Cloudflare Pages
export default defineConfig({
  plugins: [react(), tailwindcss(), editorApi(), siteMeta()],
})
