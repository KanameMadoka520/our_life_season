# 部署到 Cloudflare Pages

Our Life Season 是纯静态 CSR 站点（React + Vite），产物 `dist/` 可直接上 CF Pages。照做即可上线，无需任何服务器。

## 1. 接入方式（二选一）

- **连接 Git 仓库（推荐）**：CF Dashboard → Workers & Pages → Create → Pages → Connect to Git，选本仓库。之后 `git push` 即自动构建部署
- **直接上传**：本地 `pnpm build` 后，把 `dist/` 拖到 Pages 的 Direct Upload

## 2. 构建配置

| 项 | 值 |
|---|---|
| Framework preset | None（或 Vite） |
| Build command | `pnpm install && pnpm build`（用 npm 则 `npm install && npm run build`） |
| Build output directory | `dist` |
| Root directory | （仓库根，默认即可） |

## 3. 环境变量

在 Pages 项目 → Settings → Environment variables 设置（Production 与 Preview 都建议加）：

| 变量 | 值 | 说明 |
|---|---|---|
| `NODE_VERSION` | `20` | 构建 Node 版本 |
| `VITE_SITE_URL` | `https://你的项目.pages.dev`（或自定义域） | og:url / og:image 输出绝对地址；不设则为相对路径 |

`VITE_SITE_URL` 在构建时被 `vite.config.ts` 的 `siteMeta` 插件注入 `index.html` 的 `%OLS_SITE_URL%` 占位。

## 4. SPA 回退（子路由刷新不 404）

仓库已带 `public/_redirects`（构建时拷入 `dist/`）：

```
/*    /index.html   200
```

因此 `/moments/某id`、`/about` 等子路径**直接打开与刷新都回退到 index.html**，由 react-router 接管渲染，不会 404。无需 `_routes.json`。

## 5. 分支策略

- `main` → Production 部署
- 其他分支 push → 自动 Preview 部署（CF 会给 `*.pages.dev` 预览域名）

## 6. 上线检查清单

- [ ] 首页 `/` 正常（Hero、挑线台、四视图）
- [ ] 子路由直接打开/刷新：`/moments/arknights-lime-pv-2026`、`/about` 不白屏、不 404
- [ ] og 标签已是绝对 URL（查看页面源码搜 `og:image`）
- [ ] 静态图可访问：`https://域名/photos/…`、`/art/hero-kv.webp`
- [ ] 分享一条节点链接到 IM/社交平台，卡片图（og-cover.jpg）能出预览
- [ ] 生产页面**没有**「✎ 编辑记忆」入口（编辑器仅本地 dev）

## 7. 常用命令

```bash
pnpm install        # 安装
pnpm dev            # 本地开发（含编辑器/上传/写盘，仅本地）
pnpm build          # 产物 dist/
pnpm preview        # 本地预览构建产物（含 SPA 回退）
pnpm check:moments  # 内容校验
```
