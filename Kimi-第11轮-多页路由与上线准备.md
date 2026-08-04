# Our Life Season · 第 11 轮提示词（多页路由 + 上线准备）

> **第 10 轮已完成**（zip `OurLifeSeason-v2.3.0-f754e78`，commit `f754e78`）。  
> CSS 八层、DEV 上传、`VITE_SITE_URL` / og 均已 OK。  
> **第 11 轮换题：让记忆可单独分享，并为 CF Pages 上线铺路。**  
> **不要**重做 V2 视觉，不要把 styles 再揉回单文件。

---

## 阶段地图

| 轮次 | 状态 |
|------|------|
| 7–8 | V2 视觉 ✓ |
| 9 | 编辑器字段 / check / motion ✓ |
| 10 | CSS 拆分 / 上传 / OG 配置 ✓ |
| **11（本提示词）** | **react-router 多页 + 上传压 webp + CF Pages 文档** |
| 以后 | 真实节点批量替换、性能深压、拖拽排序增强 |

---

## 可直接复制给 Kimi 的正文

```
你是资深前端工程师。Our Life Season 已完成第 10 轮（约 commit f754e78 / v2.3.0）：
styles 八层、DEV 上传 public/photos/user/、VITE_SITE_URL、check:moments、motion=low 均可用。

本轮是第 11 轮：**多页路由（可分享节点页）+ 上传自动 webp + CF Pages 上线文档**。
不要重做 V2 视觉大改，不要合并回巨型 index.css。

工作目录：当前仓库根（v2.3.0 解压目录或已同步到 f754e78+）。
先读：
- README.md（第 7–10 轮）
- PHILOSOPHY.md
- docs/如何添加记忆.md
- src/App.tsx, src/views/*, src/views/viewMode.ts
- src/editor/*（上传与表单）
- vite.config.ts（DEV 中间件）
- index.html（og 注入方式）
- public/（_redirects 是否已有）

硬约束：
- React + TS + Vite CSR 静态；pnpm build 必须通过
- 生产无写盘、无上传接口；编辑器仅 DEV
- 保留：筛选 URL 参数、四视图、星图、skins、poster、相框、WindingThread
- 中文 UI；不引入 Next/SSR
- SPA 部署必须配置 fallback，否则刷新子路由 404
- 不删除 references/ 与理念文档

========================
任务 A · react-router 多页（P0）
========================

目标：记忆可被单独链接分享；关于页可独立打开；主展览仍在。

推荐路由（可用 react-router-dom v6/v7，与 Vite 静态兼容）：

| 路径 | 含义 |
|------|------|
| `/` | 主展览（现有 App 主界面：筛选 + 当前 view） |
| `/moments/:id` | 单条记忆完整页（非仅 modal） |
| `/about` | 关于 / 理念短页（摘 PHILOSOPHY 要点 + 版权说明） |

可选加分（时间够再做）：
| `/subjects/:slug` | 按题材过滤后的主界面深链 |
| `/seasons/:tone` | 按季节 tone 过滤深链 |

实现要求：
1. 安装并配置 react-router（BrowserRouter 或 createBrowserRouter）
2. `/` 保持现有体验：Timeline/Gallery/Index/Stellar + FilterBar + Header/Footer
3. 现有 `?subject=&author=&type=&season=&q=&view=` 继续可用；与 router 和谐共存
4. `/moments/:id`：
   - 根据 id 读 moments 数据渲染完整节点（复用 MomentPresenter / skins，勿复制一整套）
   - 找不到 id → 友好 404 小页 + 回首页
   - 「展开记忆」/ 详情入口：优先 navigate 到独立页；也可保留 modal 但提供「打开独立页」链接
   - 标题 document.title 更新为节点 title
   - 返回：浏览器后退或「← 回到时间线」链回 `/` 并尽量保留原 query
5. `/about`：静谧短页，气质贴合站点（纸面、贝壳×星），不要另起一套赛博皮
6. 顶栏/页脚导航：时间线(或首页)、关于；星图仍可从首页 view 进入
7. 生产 SPA fallback：
   - 增加 `public/_redirects`：`/*    /index.html   200`（CF Pages）
   - 或 `public/_routes.json` 若团队偏好；至少一种有效
   - README 写明 CF Pages 刷新子路径不会 404

验收：本地 `pnpm build && pnpm preview` 后，直接打开 `/moments/某id` 与刷新不白屏（preview 需确认 SPA fallback；若 preview 不读 _redirects，文档说明以 CF 为准并在 dev 测路由）。

========================
任务 B · 上传自动压 webp（P0）
========================

现状：DEV 可上传 jpg/png/webp/gif 到 public/photos/user/。
目标：上传后服务端（DEV 中间件）用已有 **sharp** 压成 webp 再落盘，表单回填 `.webp` 路径。

要求：
1. 复用/扩展 POST /__editor/upload
2. 转 webp：合理 quality（如 80–85）、最大边长限制（如 1920）避免巨图
3. 已是较小 webp 可选择直接存或再压
4. 失败时明确错误；成功返回最终 URL 路径
5. 更新 docs/如何添加记忆.md「上传」一节
6. 仅 DEV；生产无此逻辑
7. e2e 或手测：上传 png → 得到 /photos/user/xxx.webp

========================
任务 C · CF Pages 上线文档（P0）
========================

写清可复制配置（README 专节或 docs/部署-Cloudflare-Pages.md）：

1. 连接仓库或直接上传
2. Build command: `pnpm install && pnpm build`（或 npm 等价）
3. Build output: `dist`
4. 环境变量：
   - NODE_VERSION=20
   - VITE_SITE_URL=https://你的项目.pages.dev（或自定义域）
5. SPA：确认 `_redirects` 已进 dist（从 public 拷贝）
6. 预览部署与生产分支说明
7. 上线检查清单：首页 / 子路由刷新 / og 标签绝对 URL / 静态图 /photos 可访问

不要假装已经绑定了用户的 CF 账号；只交付「照做就能上」的文档与仓库内配置文件。

========================
任务 D · 编辑器列表拖拽排序（P1，可选）
========================

若 A+B+C 完成后仍有余力：
- DEV 编辑器节点列表支持拖拽调整顺序
- 保存时把顺序写入 moments.json（数组顺序 = 展示备用序；时间线主排序仍可按 date——需在 UI 标明「仅影响编辑列表序 / 或影响同日期稳定序」）
- 推荐：同 date 下用数组序做稳定二次排序；文档写清
- 不要为此重写时间线视觉

时间不够可只在 README 第 11 轮 backlog 标明「未做拖拽排序」。

========================
明确不做
========================

- 不重做 V2 六屏视觉
- 不强制替换为用户真实隐私节点（可继续样例）
- 不上 SSR
- 不合并 styles 回单文件
- 不删除 check:moments / motion=low / 上传能力

========================
验收
========================

[ ] react-router：`/`、`/moments/:id`、`/about` 可用
[ ] 节点独立页复用 Presenter/skins；404 友好
[ ] public/_redirects（或等价）存在且文档说明 CF SPA
[ ] 上传自动产出 webp 并回填路径
[ ] CF Pages 部署文档完整（含 VITE_SITE_URL）
[ ] pnpm build 通过；生产无 DEV 上传/写盘
[ ] README 第 11 轮小节
[ ] 第 8–10 轮成果保留

工作方式：先列将改文件 → 实现 → 对照验收回复。
现在开始第 11 轮。
```

---

## 给 Kimi 的一句话头

```
工作目录是 OurLifeSeason v2.3.0（f754e78 或更新）。第 10 轮已完成。请执行 Kimi-第11轮-多页路由与上线准备.md 的正文：react-router 节点独立页 + 上传 webp + CF Pages 文档。不要重做 V2 视觉，不要合并 CSS。
```

---

## 为何这样排

| 项 | 理由 |
|----|------|
| **路由优先** | 运营与上传已通，缺「一条记忆一个链接」 |
| **webp 上传** | sharp 已在依赖，接第 10 轮上传闭环 |
| **CF 文档** | 静态站下一步就是真上线，配置必须进仓库 |
| **拖拽排序** | 有余力再做，不挡上线 |

---

## 第 12 轮预告

- 真实节点批量替换  
- 自定义域 + og 实网验收  
- 性能：three chunk、虚拟列表再压  
- 拖拽排序（若 11 未做）  
