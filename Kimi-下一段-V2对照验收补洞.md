# Our Life Season · 下一段提示词（V2 对照验收 + 补洞）

> **当前阶段：** 第 7 轮「V2 融合设计稿落地」**已在代码与 README 中宣称完成**，`pnpm build` 可通过。  
> **下一段目标：** 不要再从零做 V2，而是 **对着 6 张 V2 图做验收、修差距、补 P0 残留**。  
> **用法：** 仓库根打开 Kimi → 复制下方「可直接复制给 Kimi 的正文」。

---

## 你这边先记住的状态（2026-08 快照）

| 项 | 状态 |
|----|------|
| 工程 | React 18 + TS + Vite + Tailwind 4，CSR 静态，可 CF Pages |
| 构建 | `pnpm build` **通过**（three 分包仍 ~734kB 警告） |
| 数据 | `src/data/moments.json` **9 条样例**（已有 density / poster 等字段） |
| 视图 | 时间线 / 展廊 / 索引 / **星图 STELLAR** |
| 能力 | skins、相框拖拽、视频 poster 首帧、筛选+季节+搜索、URL 同步、DEV 编辑器 |
| V2 设计稿 | `references/codex-visual-audit/ideal-mockups-v2/` 六张齐全 |
| 上一段提示词 | `Kimi-V2视觉落地提示词.md`（**已做过一轮，勿重复从零落地**） |

---

## 可直接复制给 Kimi 的正文

```
你是资深前端 + UI 验收工程师。仓库：Our Life Season。
【重要】第 7 轮 V2 落地已在 README 与代码中完成大半。本轮不是重做 V2，而是：
1) 逐屏对照 V2 设计图做视觉与交互验收；
2) 列出差距并优先修 P0 级差距；
3) 不推倒架构，不重建项目。

工作目录：D:\_CodeNotSync\_acgfans\OurLifeSeason
先 pnpm dev 自己打开页面看实际效果，再对照图。

========================
必读 / 必看
========================

【V2 设计稿 — 验收标准】
references/codex-visual-audit/ideal-mockups-v2/
  01-hero-summer-stars.jpg
  02-filters-thread-stars.jpg
  03-moments-upper-stellar.jpg
  04-moments-media-stellar.jpg
  05-moments-lower-twilight.jpg
  06-footer-constellation.jpg

【合同文字】
references/codex-visual-audit/SUMMARY_v2.md
references/codex-visual-audit/FUSION_NOTES.md
references/codex-visual-audit/MOCKUP_V2_INDEX.md

【现状说明】
README.md（尤其「第 7 轮 · V2 融合设计稿落地」）
PHILOSOPHY.md

【代码】
src/ 全部相关组件与 fx/（Hero3D, WindingThread, ParticleCanvas, StellarView, FilterBar, Timeline, EmbedPlayer, PhotoFrame, Footer…）

========================
本轮任务
========================

### A. 对照验收表（先写后改）

对照 01–06 每一屏，输出表格到：
references/codex-visual-audit/GAP_V2_IMPLEMENTATION.md

列：屏号 | V2 要求 | 现站实现 | 差距等级(P0/P1/P2/OK) | 建议改动文件

重点检查：
- Hero：立体星是否克制(约3–5)、贝壳×星品牌锁、标题层级、是否仍「玩具感」
- 筛选：票根/挑线台气质、季节筛选、active 是否改变线、结果计数
- 时间线：邮票卡精致度、首层预算(summary+一个主模块)、贝壳/星点交替锚点、S 形线无横向溢出
- 媒体：poster 首帧、不自动播、相框 1/2/3–5/6+ 布局
- 下半：暮蓝过渡、支链、多 skin 材料差
- 页脚：星座闭环、收束句、记忆数/年份、导航
- 动效：是否循环过多；reduced-motion
- 宽屏：窄卡悬空、横向滚动

### B. 只修差距表里的 P0（及必要的 P1）

在现有代码上改，禁止重写。优先：
1. 与 V2 图明显不符的排版/层级/留白/卡片材料
2. 横向溢出、布局合同(density 是否真正影响行布局)
3. 筛选与线的联动是否「看得见」
4. 视频 poster 全链路（数据缺省时的兜底图）
5. 页脚收束是否够 V2（若只有弱版权条则加强）
6. 性能：Hero3D/three 是否仅在需要时加载；避免一进页就拖垮

不要做：
- 全面重做 skins / 新框架 / SSR
- 为了像图而抄官方立绘
- 无意义再加满屏粒子

### C. 验收

- pnpm build 通过
- 在回复中：差距表摘要 + 本轮实际改动列表 + 仍未做的 P1/P2  backlog
- 更新 README 增加「第 8 轮」短说明（对照验收补洞）

========================
世界观提醒（勿回退）
========================

贝壳=近看节点；星点=远看同一节点；
丝线=白昼时间链；星轨/星座=暮色同一条链。
V2 精致度 + 现站星空深度，缺一不可。

现在开始：先写 GAP 表，再改 P0 代码。
```

---

## 可选：再下一段（内容向，第 9 轮思路）

若第 8 轮验收补洞做完、视觉够接近 V2，下一轮应换题，例如：

**真实内容入库**：替换 9 条虚构样例为真实游戏活动/B 站 BV/海报；完善 DEV 编辑器字段（density/poster/primary）；写「如何加一条记忆」短文档。  
（提示词可届时再写，不必与第 8 轮混做。）

---

## 路径速查

| 文件 | 用途 |
|------|------|
| 本文件 | **现在该给 Kimi 的** |
| `Kimi-V2视觉落地提示词.md` | 上一段（已基本做完，别重复整轮） |
| `下一轮开发提示词.md` | 更早的 Phase 编辑器轮，已过时 |
| `references/codex-visual-audit/ideal-mockups-v2/` | 设计标准图 |
