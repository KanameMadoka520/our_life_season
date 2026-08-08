# Our Life Season

> 把我们爱过的游戏、音乐、影像，像贝壳一样串在时间线上。

面向 **Cloudflare Pages** 的静态记忆站（粉丝向、非商业）：时间线展览 + 可分享节点页 + 本地编辑上线。

理念与边界见 **[PHILOSOPHY.md](./PHILOSOPHY.md)**。  
加内容：[docs/如何添加记忆.md](docs/如何添加记忆.md) · 部署：[docs/部署-Cloudflare-Pages.md](docs/部署-Cloudflare-Pages.md) · 视觉语法：[docs/设计语法.md](docs/设计语法.md)

仓库：https://github.com/KanameMadoka520/our_life_season

---

## 现在有什么

| 能力 | 说明 |
|------|------|
| 路由 | `/` 主展览 · `/moments/:id` 节点独立页 · `/about` 理念短页 · 温柔 404 |
| 四视图 | 沉浸时间线 TIMELINE · 展廊 GALLERY · 索引 INDEX · 星图 STELLAR |
| 筛选 | 题材 / 作者 / 类型 / 季节 / 关键字；与 `view` 等同步进 URL，可分享 |
| 内嵌 | B 站等：默认首帧 poster + 播放键，**绝不自动播放**；点播才挂 iframe |
| 皮肤 | 按 `type` 默认映射，可节点级覆盖（黑胶 / 海报 / 影院 / 胶片等） |
| 相纸 | 节点内相框散落；可 lightbox |
| 动效 | 全站循环动画受 `prefers-reduced-motion` 与 `?motion=low` 约束 |
| 内容 | `src/data/moments.json`；本地 DEV 可视化编辑 + 上传转 webp |
| 部署 | 纯静态 `dist/`；`public/_redirects` 做 SPA 回退 |

生产环境**没有**「编辑记忆」按钮，也**没有**写盘接口（仅 `pnpm dev`）。

---

## 技术栈

- React 18 + TypeScript + Vite（CSR，无 SSR）
- Tailwind CSS v4 + `src/styles/` 分层手写 CSS
- react-router-dom（BrowserRouter）
- three.js（星图 / Hero3D，动态分包，移动端与 low motion 不挂载）
- `@tanstack/react-virtual`（展廊 / 索引虚拟列表）
- sharp（仅 DEV 上传转 webp；构建不依赖线上 Node）

---

## 常用命令

```bash
pnpm install
pnpm dev            # 本地开发（含编辑器与上传写盘）
pnpm build          # tsc + vite → dist/
pnpm preview        # 预览产物（可测 SPA 回退）
pnpm check:moments  # 校验 moments.json
```

### 改内容上线

1. `pnpm dev` → 左下角「✎ 编辑记忆」→ 保存到 `moments.json`（上传图落在 `public/photos/user/`）
2. `pnpm check:moments`（建议）
3. `git commit`（**JSON + 新图一起提交**）→ `git push`
4. Cloudflare Pages 自动构建部署

手改 JSON 也可以，字段见 [docs/如何添加记忆.md](docs/如何添加记忆.md)。

### Cloudflare Pages（摘要）

| 项 | 值 |
|----|-----|
| Build command | `pnpm install && pnpm build` |
| Output | `dist` |
| `NODE_VERSION` | `20` |
| `VITE_SITE_URL` | 正式域名（og 绝对地址） |

详情与上线清单：[docs/部署-Cloudflare-Pages.md](docs/部署-Cloudflare-Pages.md)

---

## 内容模型（摘要）

数据：`src/data/moments.json`，类型：`src/types/moment.ts`。

必填：`id` · `title` · `date`(YYYY-MM-DD) · `seasonTone` · `type` · `subjects[]` · `authors[]` · `summary`  
常用可选：`density` · `skin` · `embeds[]`(含 `poster`) · `photos[]` · `links[]` · `modules[]` · 音乐/游戏字段 · `customCss`

- **density**：`compact` 简签 / `standard` 默认 / `feature` 主推（高光少用）
- **skin 缺省映射**：`game_event→game-poster` · `music→music-vinyl` · `mv→mv-cinema` · `video→film-reel` · `other→default`
- **排序**：主序按 `date`（同 date 再按 id）；编辑器拖拽二次排序仍在 backlog

---

## 路由与页面

| 路径 | 行为 |
|------|------|
| `/` | Hero + 挑线台 + 四视图时间线展览 |
| `/moments/:id` | 复用 `MomentPresenter` full + skins；`document.title` = 节点标题 |
| `/about` | 理念短页 |
| 未知路径 | 温柔 404（可回时间线） |

深链 / 刷新依赖 `public/_redirects`：`/* /index.html 200`。

---

## 目录结构（现行）

```
docs/
  如何添加记忆.md
  部署-Cloudflare-Pages.md
  设计语法.md
public/
  _redirects          SPA 回退
  art/                站级艺术 webp / og-cover
  photos/             节点相纸（含 user/ 上传）
  audio/              站内 BGM（默认关）
src/
  App.tsx             路由壳 + DEV 编辑器挂载
  main.tsx
  data/moments.json
  types/moment.ts
  pages/              HomePage / MomentPage / AboutPage
  components/         Header FilterBar Timeline MomentCard …
  views/              Timeline 沉浸 / Gallery / Index / Stellar / MomentDetail
  presentation/       MomentPresenter + skins + modules
  editor/             仅 DEV
  fx/                 SkyJourney ParticleCanvas HeroScene Hero3D WindingThread
  styles/             见下
  utils/              filters random stress motion
scripts/
  check-moments.mjs
  optimize-art.mjs
  generate-photos.mjs
vite.config.ts        siteMeta 注入 + DEV 编辑器 API（apply:'serve'）
PHILOSOPHY.md
```

### 样式分层（`src/styles/`）

入口 `styles/index.css` 统一 `@import`。约定：**改颜色 → `tokens.css`；改皮肤工艺 → `skins.css`**。

| 文件 | 职责 |
|------|------|
| `tokens.css` | V2 色板 / 字体 / 缓动 |
| `base.css` | body、选区、颗粒、溢出 |
| `hero.css` | 首屏、天幕、品牌锁 |
| `timeline.css` | 丝线、蛇形、邮票卡、年份分节 |
| `skins.css` | 展柜与皮肤材料 |
| `components.css` | 挑线台、媒体立面、相框、页脚星座… |
| `views.css` | 展廊 / 索引 / 星图 / 弹层 |
| `motion.css` | 进场、切换、降级 |

---

## 个性化能力

**皮肤**（`src/presentation/skins/registry.ts`）：  
`default` · `music-vinyl` · `music-sheet` · `game-poster` · `mv-cinema` · `film-reel` · `letter` · `minimal` …

**modules**：存在时按顺序渲染内容区，替代默认编排。类型：`quote` · `text` · `embed` · `photos` · `audio-note` · `link-row` · `divider`。

**customCss**：选择器自动加 `#moment-{id}` 前缀，只影响该节点。

**低动效**：`?motion=low`（localStorage 记忆，`?motion=full` 恢复）或系统 reduced-motion——粒子减量、关流星/萤火等、不挂载 Hero3D、reveal 直出；主线丝线保留。

**DEV 压测**：`?stress=600` 合成大量节点（生产无效）。

---

## 安全边界（编辑器）

| | `pnpm dev` | 生产 / CF Pages |
|--|------------|-----------------|
| 「✎ 编辑记忆」 | 有 | 无（`import.meta.env.DEV`） |
| 写 `moments.json` / 上传图 | Vite 中间件 `apply:'serve'` | 无接口 |
| 改线上内容 | — | 只能本地改 → git push → 重建 |

上传：jpg/png 限长边 1920 转 webp q82；过大 webp 再压；gif 原样；≤5MB；落盘 `public/photos/user/`。

---

## Backlog

- 编辑器：同 `date` 节点的拖拽二次排序（主序仍按 date）
- 样例节点批量换成真实记忆
- 上线后：分享卡片实机检查、包体 / Lighthouse 按需优化

---

## 一句话

本地编辑与上传 → git push → Cloudflare Pages 构建静态站 → 分享 `/moments/:id`。  
页面是展览，数据是手帐；生产只读，编辑只在本机。
