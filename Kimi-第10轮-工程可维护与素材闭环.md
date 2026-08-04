# Our Life Season · 第 10 轮提示词（工程可维护 + 素材闭环）

> **第 9 轮已完成**（zip `OurLifeSeason-v2.2.0-3396e6a`，commit `3396e6a`）。  
> 编辑器 / `check:moments` / 动效降档 / 文档均已 OK。  
> **第 10 轮换题：让工程好维护、素材好塞进站，而不是再改 V2 视觉皮。**

---

## 阶段地图（给你自己看）

| 轮次 | 状态 |
|------|------|
| 7–8 | V2 视觉落地 + 验收补洞 ✓ |
| 9 | 内容运营字段 + 编辑器 + motion 降档 ✓ |
| **10（本提示词）** | **CSS 拆分 + DEV 图片上传 + OG 配置化** |
| 以后 | 真实节点大迁徙、真路由 `/moments/:id`、CF 上线实测 |

---

## 可直接复制给 Kimi 的正文

```
你是资深前端工程师。Our Life Season 已完成第 9 轮（内容运营与编辑器，约 commit 3396e6a / v2.2.0）。
本轮是第 10 轮：**工程可维护性 + DEV 素材闭环**。不要重做 V2 视觉，不要推倒星图/时间线/skins。

工作目录：当前仓库根（解压的 v2.2.0 或已同步到 3396e6a+ 的目录）。
先读：
- README.md（第 7–9 轮）
- PHILOSOPHY.md
- docs/如何添加记忆.md
- src/editor/*（MomentForm, EditorPanel, api.ts）
- src/index.css（体量很大，本轮要拆）
- vite.config.ts（若有 DEV 写盘中间件）
- package.json scripts
- references/codex-visual-audit/GAP_V2_IMPLEMENTATION.md（只读 backlog，勿重复视觉 P0）

硬约束：
- React + TS + Vite CSR；pnpm build 必须通过
- 生产纯静态：图片上传 / 写盘仅 DEV
- 不引入 Next/SSR、不重写表现层
- 拆 CSS 后视觉与第 8/9 轮行为应基本一致（允许像素级微调，禁止气质回退）
- 中文 UI / 文档；保留 check:moments、?motion=low、编辑器 density/poster
- 不删除 references/ 与理念文档

========================
任务 A · 拆分 index.css（P0）
========================

现状：src/index.css 体量过大（约 2k–3k 行），继续堆会难维护。

目标结构（可微调命名，原则是分层清晰）：

src/styles/
  tokens.css          # 色板、字体、阴影、间距 token（V2 色在此）
  base.css            # html/body、selection、reduced-motion 基础
  layout.css          # 页架、主列、顶栏与页脚骨架（非装饰细节）
  hero.css            # Hero / SkyJourney / 品牌锁相关
  timeline.css        # 时间线、brief 卡、齿孔、蛇形相关（非 WindingThread 逻辑）
  components.css      # FilterBar、Embed、PhotoFrame、Empty、Bgm 等
  skins.css           # .skin-* / exhibit 材料
  views.css           # gallery / index / stellar / detail 弹层
  motion.css          # 动画、particle 类名、motion=low 覆盖
  index.css           # 仅 @import 上述文件（或 main 里按序 import）

要求：
1. 从现有 src/index.css 物理拆分，禁止复制粘贴后残留双份冲突
2. 保证 Tailwind 与自定义 CSS 仍生效（注意 @import 顺序：先 tokens/base，再组件）
3. main.tsx / 入口只引入一个 styles 入口
4. 拆完后 pnpm build + 目视关键页：Hero、筛选、时间线、详情、星图、页脚
5. README 第 10 轮写明样式目录约定

可选加分：
- 用 CSS @layer 区分 tokens / components / utilities，避免覆盖混乱
- 在 docs 或 README 写「改颜色改 tokens.css、改皮肤改 skins.css」

========================
任务 B · DEV 编辑器图片上传（P0）
========================

目标工作流：
pnpm dev → 编辑器 → 上传图片 → 自动落到 public/photos/（或 public/uploads/）
→ 表单字段填入 /photos/xxx.webp → 保存 moments.json → push 后 CF Pages 可访问

实现要点：
1. 仅 DEV：Vite 中间件或现有 editor api 扩展
   - POST /__editor/upload（名称可自定）
   - multipart 或 base64；限制类型 image/jpeg|png|webp|gif
   - 限制大小（如 5MB）
   - 文件名：安全化（时间戳 + 短 hash + 原扩展名），禁止路径穿越
   - 只允许写入 public/photos/（或约定子目录 public/photos/user/）
2. MomentForm UI：
   - photos[].src、embeds[].poster 旁增加「上传」按钮
   - 上传成功回填路径，可预览缩略图
   - 失败明确报错
3. 生产构建：无上传接口、无入口
4. docs/如何添加记忆.md 增加「上传图片」一节
5. .gitignore 若需要：可忽略 public/photos/user/* 但保留 .gitkeep；或文档说明「上传的图要 commit」——二选一并写清（推荐：上传图默认要进 git 才能 Pages 有图，不 gitignore 内容，只忽略临时 tmp）

安全：
- 只允许 DEV
- 只写约定目录
- 不执行任意路径写

========================
任务 C · og:image 与分享元信息配置化（P1）
========================

现状：og:image 可能仍是占位或相对路径，待正式域名。

1. 在 index.html 或构建时注入：
   - 支持环境变量如 VITE_SITE_URL=https://xxx.pages.dev
   - og:url / og:image 使用绝对 URL（有 env 用 env，没有则文档标明本地预览用相对/缺省）
2. public/ 放一张默认分享图（可用现有 art 导出一张 1200×630 的 og.webp，或脚本从现有 KV 生成）
3. README 写：上线时设置 VITE_SITE_URL=生产域名
4. 不要假装已经有正式域名

========================
任务 D · 真实节点指引（P1，轻量）
========================

不要求本轮填入用户隐私真实数据，但要降低以后替换成本：

1. docs/如何添加记忆.md 增加「从样例迁到真实节点」清单：
   - 替换 title/date/summary
   - 换 bvid + poster
   - 换 photos 为上传路径
   - density/skin 怎么选
2. moments.json 可保留样例，但每条加可选字段 comment 或文档表「样例 id → 建议替换为什么」——不要用非法 JSON 注释；可用 docs/样例节点替换清单.md

========================
明确不做
========================

- 不重做 V2 六屏视觉大改
- 不上 react-router 完整多页（记第 11 轮）
- 不强制用户现在就填真实 BV/隐私内容
- 不删 check:moments / motion=low / 编辑器已有能力
- 不为拆 CSS 而改变交互语义

========================
验收
========================

[ ] src/styles/ 分层清晰，入口统一；原 index.css 不再是巨型单文件（或仅 re-export）
[ ] pnpm build 通过；关键视图目视无回归（Hero/筛选/时间线/媒体/页脚/星图）
[ ] DEV 可上传图片到 public 约定目录并回填表单路径
[ ] 生产无上传接口
[ ] docs 含上传与真实节点替换指引
[ ] og:image 支持绝对 URL 配置（env）
[ ] README 第 10 轮小节
[ ] 第 8/9 轮成果保留

工作方式：先列文件清单 → 实现 → 对照验收回复。
现在开始第 10 轮。
```

---

## 给 Kimi 的一句话头

```
工作目录是 OurLifeSeason v2.2.0（3396e6a 或更新）。第 9 轮已完成。请执行 Kimi-第10轮-工程可维护与素材闭环.md 里的正文：拆 CSS + DEV 图片上传 + OG 配置化。不要重做 V2 视觉。
```

---

## 第 11 轮预告（先别混进第 10）

| 方向 | 内容 |
|------|------|
| 路由 | `/moments/:id`、题材/作者页，可分享深链 |
| 上线 | CF Pages 实装、域名、og 验收 |
| 内容 | 你们批量替换真实游戏/音乐节点 |
| 性能 | three 体积、虚拟列表再压 |

---

## 为何这样排第 10 轮

- 视觉（7–8）与运营字段（9）已稳，**阻塞日常加图的是上传与样式可维护性**。  
- CSS 不拆，后面改暮区/齿孔会越来越险。  
- 图片上传接上第 9 轮编辑器，才形成「改 → 存 → 推 → 上线」闭环。  
- 真实内容只能你们拍板，第 10 轮只铺**路径与文档**，不替你们编假回忆。
