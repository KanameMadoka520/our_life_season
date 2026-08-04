# Our Life Season

> 把我们爱过的游戏、音乐、影像，像贝壳一样串在时间线上。

一个面向 **Cloudflare Pages 静态部署** 的优雅记录站（粉丝向、非商业）。
理念与数据哲学见 **[PHILOSOPHY.md](./PHILOSOPHY.md)**（北极星文档）。

## 技术栈

- React 18 + TypeScript + Vite（CSR 纯静态，无 SSR / 后端）
- Tailwind CSS v4（`@tailwindcss/vite` 插件）
- 数据：`src/data/moments.json`，类型见 `src/types/moment.ts`

## 本地开发

```bash
pnpm install      # 或 npm install
pnpm dev          # 或 npm run dev → http://localhost:5173
```

## 构建

```bash
pnpm build        # tsc 类型检查 + vite build → dist/
pnpm preview      # 本地预览构建产物
```

## 部署到 Cloudflare Pages

| 配置项 | 值 |
|--------|----|
| Build command | `pnpm install && pnpm build`（或 `npm install && npm run build`） |
| Build output directory | `dist` |
| Node 版本（环境变量） | `NODE_VERSION=20` 或以上 |
| 站点 URL（环境变量） | `VITE_SITE_URL=https://你的项目.pages.dev`（og 标签输出绝对地址） |

本站使用 react-router 多页路由，`public/_redirects`（`/* /index.html 200`）已随构建进入 dist，
子路由（`/moments/:id`、`/about` 等）直接打开与刷新均回退到 index.html，不会 404。

完整部署文档（接入方式 / 环境变量 / 分支策略 / 上线检查清单）：
[docs/部署-Cloudflare-Pages.md](docs/部署-Cloudflare-Pages.md)

---

## 第 11 轮 · 多页路由 + 素材 webp 闭环 + 上线文档

- **react-router 多页**（BrowserRouter）：`/` 主展览（体验不变）、`/moments/:id` 节点独立页（复用 MomentPresenter full + skins，document.title 同步，404 温柔小页，「← 回到时间线」带回原 query）、`/about` 理念短页（摘 PHILOSOPHY 要点，纸面气质）。沉浸时间线「展开记忆 ↗」直达独立页；详情弹层新增「打开独立页 ↗」；页脚星座的星星可点击进节点页；顶栏新增「关于」。`public/_redirects`（`/* /index.html 200`）保证 CF Pages 子路由刷新不 404；`pnpm preview` 实测回退生效
- **上传自动转 webp**：DEV 上传中间件接 sharp——jpg/png 限 1920 边长转 webp q82，超大 webp 再压，gif 原样保留；回填 `.webp` 路径（e2e：2400px PNG → 1920×1280 webp）
- **部署文档**：[docs/部署-Cloudflare-Pages.md](docs/部署-Cloudflare-Pages.md)——构建配置、`VITE_SITE_URL`、SPA 回退、分支策略、上线检查清单

---

## 第 10 轮 · 工程可维护性 + DEV 素材闭环

- **样式分层**：`src/index.css`（3114 行巨文件）拆为 `src/styles/`——`tokens.css`（V2 色板/字体/缓动）→ `base.css`（body/选区/颗粒/溢出兜底）→ `hero.css`（首屏/天幕/过渡带）→ `timeline.css`（丝线/蛇形/邮票卡/年份分节）→ `skins.css`（展柜与皮肤工艺）→ `components.css`（挑线台/媒体/相框/页脚/积木）→ `views.css`（展廊/索引/星图/弹层）→ `motion.css`（进场/降级），入口 `styles/index.css` 统一 `@import`。约定：**改颜色去 tokens.css，改皮肤去 skins.css**。拆分用 `scripts/split-css.mjs` 完成并人工修补（死代码 .view-switch/.hero-orbit 同步清除）；回归截图逐区核对无走样
- **DEV 图片上传**：编辑器 photos src / embeds poster 旁有「上传图片」——`POST /__editor/upload`（仅 dev，apply:'serve'）落盘 `public/photos/user/`（时间戳+hash 安全名、jpg/png/webp/gif、5MB 上限、禁路径穿越），成功自动回填路径并出缩略图。**上传的图要随 git commit 才能上 Pages**
- **分享元信息配置化**：`vite.config.ts` 的 `siteMeta` 插件在构建时注入 `%OLS_SITE_URL%`——设 `VITE_SITE_URL=https://你的域名` 则 og:url/og:image 输出绝对地址，不设则相对路径；默认分享图 `public/art/og-cover.jpg`（1200×630，由 Hero KV 裁出）
- **运营文档**：[docs/如何添加记忆.md](docs/如何添加记忆.md) 新增「本地上传」「从样例迁到真实节点」清单（含样例 id 对照表）

---

## 第 9 轮 · 内容运营与编辑器

- **编辑器补全**：density（compact/standard/feature）下拉、embeds 的 poster 字段、复制节点、id 可编辑、保存前校验（缺标题/日期错/id 重复阻止保存）；e2e 实测新增→编辑→保存→落盘→校验拦截全通
- **运营样板**：非法占位 bvid（`BV1snow2024demo`）换成结构合法的可播放演示号；9 条节点 density/poster 齐全；新增 `pnpm check:moments` 校验脚本（必填/日期/枚举/bvid 结构/路径约定，失败非 0 退出）
- **运营文档**：[docs/如何添加记忆.md](docs/如何添加记忆.md)——字段对照、density 选用、poster/图片约定、bvid 与不自动播说明
- **低动效模式**：`?motion=low`（localStorage 记忆，`?motion=full` 恢复）或系统 reduced-motion——粒子数量降至 ~40%、关流星/萤火/光带/纸飞机、Hero3D 不挂载、reveal 直出；WindingThread 主线与必要入场保留。至此「循环动画总量审计」完成：全站循环动画均在三档（完整 / low / reduce）之一下运行

---

## 第 8 轮 · V2 对照验收补洞

逐屏对照六张设计稿验收（表：`references/codex-visual-audit/GAP_V2_IMPLEMENTATION.md`），修掉 P0/P1：

- **P0 邮票齿孔**：孔径 3.6px→2.4px 细孔密排——暮区不再呈波点相框，读作邮票齿
- **P1 锚点可辨**：贝壳/星点 glyph 放大 ~1.3 倍，类型交替（贝壳=触觉 / 星点=音乐影像）正常视距可辨
- **P1 页脚星座成形**：散点改鹦鹉螺螺旋——时间由外圈旋向中心（现在），尾端落到发光贝壳，呼应「贝壳=最后一颗星」
- **P2 品牌锁可读性**：Hero 品牌锁文字加柔光 text-shadow

实测确认：筛选时 `winding-thread--boost` 主线加辉切换生效；`scrollWidth === innerWidth` 无横向溢出。

---

## 第 7 轮 · V2 融合设计稿落地

对照 `references/codex-visual-audit/ideal-mockups-v2/` 六屏连续设计稿逐段落地（世界观语法：贝壳=近看的节点，星点=远看的同一节点；丝线=白昼的时间链，星轨/星座=暮色里的同一条链）：

- **01 Hero**：3D 立体星收敛到 5 颗（一近两中两远、避开标题安全区）；新增「贝壳 × 星」品牌锁（Shells & Stars on a Thread）；珊瑚→日光黄下划线；移除公转星环（去玩具感）
- **02 挑线台**：筛选 + 排版切换合一——「01 / PICK A THREAD · 筛选这一串」章节头、打孔票根 chip、行李吊牌组标（带眼孔）、新增**季节筛选**（active 变成日光黄贴纸星）、active=珊瑚填充、极简文字页签、丝线上的计数小结；V2 色板 token 全站替换（珊瑚 `#E86F5A` / 薄荷 `#8FCBB7` / 日光黄 `#F3C65B` / 暮蓝 `#25355B` / 夜蓝 `#182442`）
- **03 上半**：首层信息预算生效——卡片 = 邮票齿孔 brief 卡（summary + 一个 primary 模块 + 内容清单 + 「展开记忆 ↗」开详情弹层），页面显著变短；锚点按类型交替：**贝壳（触觉型）/ 星点（音乐影像）**，同源白环+强调色芯
- **04 媒体**：`Embed.poster` 字段 + 首帧立面（poster + 播放键 + 「首帧预览 · 不自动播放」），点击播放才挂 iframe（autoplay=1=用户明确意志）；相框按张数分版式（1 单幅 / 2 成双 / 3–5 散落 / 6+ 深台）
- **05 下半**：WindingThread 同题材**青色虚线支链**（Stellar 第二阅读层）；筛选激活时主线**加辉**（线仍然连着，而且更亮）
- **06 页脚**：丝线 → 数据驱动星座（暖金主链 + 青色支链 + 白环节点）→ 落到发光贝壳（最后一颗星）；收束句 + 纸条 + 视图导航 + 「N 颗记忆 · 年份范围」+ 版权
- 数据新增字段（向后兼容）：`density: compact | standard | feature`、`Embed.poster`

---

## 第 6 轮 · Phase 3 星图 STELLAR

第四种排版模式（顶栏页签或 Hero 右上角「3D 星图 ✦」进入）：所有节点映射成 3D 星野里的恒星——**x=日期、y=类型星层（游戏活动最高、音乐、MV、影像依次下沉）、z=稳定伪随机纵深**，颜色随季节；日期主链串成主星座线，同题材之间牵青色细线；年份 sprite 刻度 + 双层星尘 + 光晕呼吸。拖拽旋转 / 滚轮缩放（OrbitControls + damping + 慢速自转），hover 显编号 tooltip，点击星星开完整详情弹层。three.js 动态分包仅在进入星图时加载；`InstancedMesh` 渲染恒星，千级节点无压力；reduced-motion 关自转与呼吸。顶栏不再有「即将到来」占位——全部功能均已落地。

---

## 第 5.5 轮 · 外发评审修复

- **修 gitignore 事故**：`art/` 不带前导斜杠会匹配任意层级目录，`public/art/`（Hero KV、四季横幅、星图等 11 张 webp）曾被误排除在仓库/压缩包外；已锚定为 `/art/`、`/references/`
- **FIND // 搜索**：关键字过滤标题 / 简介 / 题材 / 作者，与 chip 筛选叠加
- **可分享链接**：筛选与排版模式同步进 URL（`?subject=明日方舟&q=酸橙&view=gallery`），打开即还原；`replaceState` 不污染历史
- **favicon + 分享元信息**：SVG favicon（串珠星）、OG 标签、theme-color（og:image 待正式域名后换绝对 URL）
- **细节修复**：`overflow-x: clip` 兜住蛇形甩出容器的 U 形弯（消除横向溢出）；虚拟列表测量推迟到 rAF，消除 React flushSync 警告

---

## 第 5 轮 · 展览级视觉系统 + 三排版模式 + 生成艺术

这一轮把「页面」升级成「展览」：学明日方舟 / 终末地官网的 CSS 章法（大序号、斜切、角框、EN//中文 双语微标、细分隔线），但保持浅色的夏日展览气质；艺术元素由本机 codex（gpt-image-2）生成，`scripts/gen-art.sh` / `scripts/gen-photos.sh` 可复跑，`scripts/optimize-art.mjs` 压成 webp。

**三种排版模式**（`src/views/`，选择存 localStorage）：

- **沉浸 TIMELINE**：蛇形星线时间线——每行 2~4 张卡横向铺开、方向逐行折返（牛耕式 S 形），SVG 星线实测锚点串联、行尾在容器外甩 U 形弯；行宽/卡数/对齐/垂直抖动种子随机（`mulberry32` 稳定不重复），几百张卡也读不出节奏重复；年份季节插画分节 + ghost 大序号；窄卡（4 卡行）用 CSS 容器查询自动紧凑
- **展廊 GALLERY**：杂志式网格（每 7 颗有 1 颗双宽主打），封面 = 节点首图 / 类型底板画 / 季节艺术，点开详情弹层看完整卡片
- **索引 INDEX**：全量目录表（NO. / 2026 // 07 // 25 斜杠日期 / 类型色签 / 题材 / 来源），给「想一眼览尽」的时刻

**性能（按千级节点设计）**：

- 展廊 / 索引用 `@tanstack/react-virtual` 窗口虚拟滚动——压测 600 颗节点只渲染 13 行 DOM
- 沉浸模式用 `content-visibility: auto` + `contain-intrinsic-size`，屏外卡片浏览器直接跳过渲染
- DEV 下 `?stress=600` 可合成压测数据验证（`src/utils/stress.ts`，生产不生效）
- three.js 单独分包（动态 import），仅桌面端且非 reduced-motion 时加载

**生成艺术**（`art/src/*.png` → `public/art/*.webp`，全部为 gpt-image-2 产物）：Hero 海岸 KV、四季分节横幅、星图页脚、纸纹理（卡片底盘）、贝壳挂饰、音乐/游戏类型底板、空状态插画；12 张节点「真照片」相纸（`public/photos/*.webp`）替换初版 SVG 占位图。

**Hero 3D 艺术层**（`src/fx/Hero3D.tsx`）：vanilla three.js 漂浮立体贴纸星 + 星尘，鼠标视差，离屏/切页自动暂停；移动端与 reduced-motion 不挂载。

**皮肤工艺升级**：卡片底盘叠纸纹理 + 分型色顶刻线 + hover 对角 HUD 括号；music-vinyl 卡底排五线谱暗纹 + 唱片锥面高光、game-poster 半调网点题区 + 缎带缝线、mv-cinema 黑条开胶片齿孔、letter 航空信缘、film-reel 暗角。

---

## 第 4 轮 · 「从夏日海岸走进星夜沙滩」大改

整页是一条**垂直光线旅程**：滚动即从薄荷天蓝走进公路金光、桃色黄昏、暮紫，最终沉入星夜（`fx/SkyJourney.tsx` 与文档等高的渐变画布 + 黄昏线以下 72 颗程序生成的闪烁星野）。

- **100vh 电影级 Hero**（`fx/HeroScene.tsx`，全部 SVG/CSS 绘制）：呼吸太阳 + 双向旋转光芒环 + 旋转神光束轮盘、三层漂移云、纸飞机沿 `offset-path` 弧线横越、贴纸星绕标题公转（反向自转保持 upright）、标题逐字母浮现（blur→清晰）、手绘渐变描边下划线、8 颗闪烁小星、垂入时间线的光丝与滚动提示
- **全页粒子画布**（`fx/ParticleCanvas.tsx`）：金/青/桃白光尘漂浮 + 鼠标视差 + 定期流星；DPR≤2、页面隐藏时暂停；reduced-motion 只画一帧静态星尘
- **时间线发光**：丝线渐变色随旅程由金入青，3 颗光点持续沿串线奔跑（萤火下行）
- **卡片**：进场 blur+微旋转+上移，hover 一道光扫过卡面；串珠在夜色里更亮
- **页脚沉入夜色**：浅色文字 + 一排小星；筛选提示改为暗玻璃 pill，任何光区都可读
- 移动端收敛：太阳缩小、纸飞机隐藏、公转半径收紧；全部动画仍受 `prefers-reduced-motion` 总控

酸橙 PV 元素（第 3 轮的贴纸星 / 徽章 / 展签 chrome / 和纸胶带 / 桃光空状态）保留在这个更大的舞台之上。

---

## 第 3 轮 · 酸橙 PV 气质注入

学习 `references/arknights-lime-pv/design-keyframes/`（SideStory「直到大地变成一颗酸橙」宣传 PV 的设计关键帧，README 有多页面映射）。
**只学色彩 / 构图 / 字效 / 组件节奏，不把官方立绘当素材贴图。** 各模块绑定不同帧气质，全站不是单一模板：

| OLS 模块 | 绑定帧 | 落点 |
|----------|--------|------|
| 全局背景 | 00 夏日天空 | 薄荷天蓝 / 桃白过曝 / 公路金光的氛围层 + `DoodleLayer` 线稿涂鸦（星 / 贝壳 / 云 / 四叶草 / 音符 / 纸飞机） |
| Hero 页头 | 02 金句字效 | 标题缀白底描边贴纸星（`StickerStar`）、副标「把喜爱串成季节」金句化 |
| 筛选条 | 03/06 徽章贴纸 | chip 徽章化：彩描边、交替微旋转、选中填色带 ✦；清空筛选是虚线小路牌 |
| game-poster 皮肤 | 04 角色展签 | `(*Memory)` 黑底小标签 + 底部色块信息条（题材徽章 + 署名），内容仍是我们的记忆节点 |
| 相框 | 01 手帐桌面 | 两条和纸胶带角贴（纯 CSS） |
| 空状态 / Lightbox | 07 光效 | `EmptyState` 桃白光晕画布 + 漂浮贴纸星；大图遮罩带暖光 |

新增 token（`index.css` `@theme`）：`--color-lime-sky / lime-mint / lime-sun / lime-coral / star-cyan / star-orange / kraft / peach`。
另有可复用件：`StickerStar`（贴纸星组件）、`.quote-stars`（居中金句样式，customCss 可引用）。

---

## 第 2 轮能力

- **视频内嵌默认展开**：可见播放器首帧区域，`autoplay=0` 绝不自动播放；iframe 的 src 在接近视口时才挂载（占位框先占位，无布局跳动）
- **展览级视觉**：柔光氛围层、光感丝线 + 呼吸串珠、展签式卡片、滚动进场、亚麻相框；全部遵守 `prefers-reduced-motion`
- **类型皮肤系统**：music / mv / game_event / video 各有默认外观（黑胶、宽银幕、活动海报、胶片齿孔）
- **节点个性化**：skin / accent / layout / customClass / customCss / modules 积木
- **本地编辑器**：dev 下可视化管理节点，保存直接写回 `src/data/moments.json`
- **音乐 & 游戏元素双在场**：曲目信息区（曲名/艺术家/专辑/时长/试听）、EVENT 缎带与版本号
- **站内 BGM**：右下角开关播放「直到大地变成一颗酸橙」PV曲（无人声）（`public/audio/bgm-lime-pv.mp3`，本地文件、默认关闭、记住偏好、循环、音量 45%）

## 节点个性化（skin / modules / customCss）

数据字段见 `src/types/moment.ts` 的 `Moment`（全部可选，向后兼容）。

### skin（皮肤）

不写 `skin` 时按 `type` 自动映射（music→music-vinyl，mv→mv-cinema，game_event→game-poster，video→film-reel）。
内置皮肤见注册表 `src/presentation/skins/registry.ts`：

`default · music-vinyl · music-sheet · game-poster · game-badge · mv-cinema · film-reel · letter · minimal`

新增皮肤：在 `src/presentation/skins/` 加一个组件并注册进 `SKINS` 即可。

### modules（内容积木）

`modules` 存在时按顺序渲染内容区，替代默认编排（summary → embeds → links → 相框）：

```json
"modules": [
  { "type": "quote", "props": { "text": "…", "cite": "…" } },
  { "type": "audio-note", "props": { "track": "…", "artist": "…", "text": "…" } },
  { "type": "embed", "props": { "embedIndex": 0 } },
  { "type": "photos" },
  { "type": "link-row" },
  { "type": "divider", "props": { "label": "…" } },
  { "type": "text", "props": { "text": "…" } }
]
```

样例见 `june-unended-2025` 节点。`custom-html` 类型预留为 TODO（需要消毒，暂不支持）。

### customCss（开发者级）

```json
"customCss": ".photo-frame { background-color: #f6e9d8 }"
```

选择器会**自动加上 `#moment-{id}` 前缀**，只影响该节点（样例见 `stardust-3rd-anniv-2024`）。
这是高级能力：写错了最多毁掉自己这张卡片，但请保持克制。

其他：`accent`（覆盖季节强调色）、`layout`（`standard / hero-media / media-first / compact`）、`customClass`（安全 class）、音乐向 `trackTitle / artistName / album / duration / listenUrl`、游戏向 `gameTitle / eventName / patch`。

## 本地编辑器（仅开发环境）

工作流：`pnpm dev` → 左下角「✎ 编辑记忆」→ 新增 / 复制 / 编辑 / 删除 → **保存到 moments.json** → `git commit && push` → CF Pages 自动构建上线。

- 可编辑：全部基础字段、**density**、皮肤/版式/强调色、音乐与游戏字段、embeds（含 **poster**）/ links / photos 条目、customCss 与 modules JSON；id 可改（保存前校验唯一性）
- 保存前校验：缺标题 / 日期格式错 / id 空或重复时阻止保存并提示
- 「导出备份」可下载当前 JSON；「放弃改动」回到磁盘上的状态
- 实现：`vite.config.ts` 里的 dev-only 中间件 `PUT /__editor/moments`（校验必要字段后 pretty-print 写入，**只允许写这一个路径**，`apply: 'serve'` 保证生产构建不注册）
- 编辑器 UI 只在 `import.meta.env.DEV` 下渲染，**生产产物不含编辑入口与写盘能力**
- 保存成功后页面状态即时同步；HMR 也会感知 JSON 变化
- 完整运营文档：[docs/如何添加记忆.md](docs/如何添加记忆.md)；保存前可跑 `pnpm check:moments` 自检

## 相纸素材

占位相纸由 `scripts/generate-photos.mjs` 生成（`pnpm gen:photos`），风格统一的季节渐变 + 极简图形 SVG，无外部图床依赖。
换真实照片：放入 `public/photos/` 并改 JSON 里的 `src`（建议 4:3 左右比例）。

### 关于样例数据中的 bvid

`aurora-timelapse-2021` 使用真实可嵌的公开 BV 号（`BV1GJ411x7h7`）仅作嵌入结构演示；
其余节点的 bvid 是**结构完整的占位符**（展开会 404 属预期），替换成想记录的 BV 号即可。

## 文件结构

```
public/photos/            相纸（本地统一风格 SVG 占位，可替换为真实照片）
scripts/generate-photos.mjs   占位相纸生成脚本（初版 SVG，已被生成艺术替代）
scripts/gen-art.sh            第 5 轮：codex + gpt-image-2 批量生图（艺术元素）
scripts/gen-photos.sh         第 5 轮：codex 批量生成节点相纸
scripts/optimize-art.mjs      sharp 压缩：art/src → public/art + public/photos（webp）
art/src/                      生成艺术原图（png，webp 由 optimize-art.mjs 产出）
src/
  styles/                 样式分层（第 10 轮拆分；入口 index.css 统一 @import）
    tokens.css            V2 色板/字体/缓动（改颜色只动这里）
    base.css              body/选区/颗粒/溢出兜底
    hero.css              首屏电影场景/天幕/过渡带/品牌锁
    timeline.css          丝线/蛇形星线/邮票齿孔卡/年份分节/序号
    skins.css             展柜底盘与皮肤材料工艺（改皮肤只动这里）
    components.css        挑线台/媒体立面/相框/页脚星座/空状态/BGM/积木
    views.css             展廊/索引/星图/详情弹层
    motion.css            进场/切换动画/reduced-motion 与低动效降级
  types/moment.ts         Moment 数据模型（含 skin / modules / 音乐 / 游戏字段）
  data/moments.json       节点数据（编辑器保存即写这里）
  utils/                  筛选派生 / 稳定伪随机 / stress 压测 / 低动效
  views/                  排版系统（第 5/6/7 轮）
    viewMode.ts           四模式 + localStorage/URL 同步 + 断点/斜杠日期/序号工具
    GalleryView.tsx       展廊网格（@tanstack/react-virtual 窗口虚拟滚动）
    IndexView.tsx         索引全量表（虚拟滚动）
    StellarView.tsx       星图 STELLAR（three.js 星野星座，动态分包）
    MomentDetail.tsx      详情弹层（复用 MomentPresenter full 模式）
  presentation/
    MomentPresenter.tsx   选皮肤 + 装配 accent / layout / customCss
    accents.ts            季节强调色
    ScopedCss.tsx         customCss 作用域注入
    skins/                registry + 8 个皮肤 + 共享部件
    modules/renderModule.tsx  内容积木渲染器
  editor/                 本地编辑器（仅 DEV）
    EditorLauncher.tsx / EditorPanel.tsx / MomentForm.tsx / api.ts
  fx/                     SkyJourney（旅程渐变+星野）/ ParticleCanvas（光尘+流星）
                          HeroScene（100vh 电影场景）/ Hero3D（lazy three.js 漂浮星）
                          WindingThread（蛇形星线：实测锚点 Catmull-Rom 串联）
  components/             Header / FilterBar（挑线台）/ Timeline / MomentCard（薄包装）
                          PhotoFrame / PhotoLightbox / EmbedPlayer / Reveal / Footer
                          StickerStar / EmptyState（第 3 轮 PV 气质件）
```

## 路线

- [x] Phase 1 — 可读的时间线（筛选 / 内嵌 / 外链）
- [x] Phase 2 — 相框与把玩 + 展览级视觉 + 皮肤系统 + 本地编辑器
- [x] Phase 3 — 3D 星图 STELLAR（第 6 轮已落地：星野星座 + 交互拾取）
- [ ] Phase 4 — 更轻松的图片上传与内容运营
