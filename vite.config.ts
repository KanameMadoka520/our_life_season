import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

/**
 * 仅开发环境的「保存到磁盘」接口：
 *   PUT /__editor/moments  body: 完整 Moment[] JSON
 * 校验必要字段后写回 src/data/moments.json（pretty print + 末尾换行）。
 * apply: 'serve' —— 生产 build 不会注册该中间件，dist 为纯静态。
 */
function momentsWriter(): Plugin {
  return {
    name: 'ols-moments-writer',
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
    },
  }
}

// 纯静态 SPA：构建产物为 dist/，可直接丢上 Cloudflare Pages
export default defineConfig({
  plugins: [react(), tailwindcss(), momentsWriter()],
})
