# Our Life Season · 按 V2 设计稿落地的开发提示词

> **用法：** 在 Kimi Code 中打开仓库根目录  
> `D:\_CodeNotSync\_acgfans\OurLifeSeason`  
> 然后复制下面「可直接复制给 Kimi 的正文」整段发送。  
> 本文件本身也可作为 Kimi 的附件/上下文入口。

---

## 可直接复制给 Kimi 的正文

```
你是资深前端工程师 + UI 实现者。请在【现有】Our Life Season 仓库上，把界面落地到「V2 融合设计稿」的视觉与信息合同。不要从零重建项目。

========================
〇、工作目录与先读清单（必读，不要跳过）
========================

工作目录（仓库根）：
D:\_CodeNotSync\_acgfans\OurLifeSeason

请按顺序阅读并打开对照图（看图，不要只读文件名）：

【理念】
1. PHILOSOPHY.md
2. README.md

【V2 设计合同 — 本次实现的北极星】
3. references/codex-visual-audit/SUMMARY_v2.md
4. references/codex-visual-audit/FUSION_NOTES.md
5. references/codex-visual-audit/MOCKUP_V2_INDEX.md
6. references/codex-visual-audit/COMPARE_SITE_VS_V1.md（可选）

【V2 连续设计稿 — 必须逐张打开看】
7. references/codex-visual-audit/ideal-mockups-v2/
   - 01-hero-summer-stars.jpg
   - 02-filters-thread-stars.jpg
   - 03-moments-upper-stellar.jpg
   - 04-moments-media-stellar.jpg
   - 05-moments-lower-twilight.jpg
   - 06-footer-constellation.jpg
   这 6 张是自上而下同一长页的 6 个视口，要按顺序理解整站节奏。

【V1 设计稿 — 只当纸感/排版精致度参考，不要回退成「只有贝壳」】
8. references/codex-visual-audit/ideal-mockups/（01–06）

【现站代码 — 必须保留并升级，不要推倒】
9. src/ 全部关键实现，尤其：
   - src/fx/Hero3D.tsx, HeroScene.tsx, ParticleCanvas.tsx, SkyJourney.tsx, WindingThread.tsx
   - src/components/*（Header, FilterBar, Timeline, MomentCard, PhotoFrame, EmbedPlayer, StickerStar, Footer…）
   - src/presentation/*（skins, MomentPresenter, modules）
   - src/views/*（Timeline / Gallery / Index / StellarView / MomentDetail）
   - src/index.css
   - src/data/moments.json

【酸橙 PV 气质与关键帧（辅助，非抄立绘）】
10. references/arknights-lime-pv/design-keyframes/README.md
11. references/arknights-lime-pv/风格学习笔记.md
12. references/arknights-lime-pv/画面文案-时间轴去重版.md（文案气质参考）

【更早的审计（P0 工程问题，与 V2 一起修）】
13. references/codex-visual-audit/SUMMARY.md
14. references/codex-visual-audit/VISUAL_AUDIT.md（需要时查阅细节）

若路径读不到，先用 list_dir / 搜索确认仓库结构，再继续。

========================
一、目标一句话
========================

把现站做成：
「V2 图的精致排版 + 纸质卡片 + 长内容节奏」
×
「现站已有的深层宇宙：立体星、粒子、星轨、蜿蜒星线、贝壳/星点同源、暮色星座」
×
「静态 CF Pages 可部署的 React + Vite CSR」

禁止：
- 整站推倒重写 / 上 Next SSR
- 把整站做成只有门面的 landing
- 丢掉现站的星空/3D/粒子/WindingThread 只剩贝壳手帐
- 满屏廉价闪星、紫蓝 AI 渐变、SaaS dashboard、卡片套卡片
- 官方角色立绘/IP 大图当素材

========================
二、世界观语法（实现时必须遵守）
========================

贝壳 = 近看、可拿住的记忆节点
星点 = 远看、宇宙里的同一节点
丝线 = 白昼/纸面中的时间链
星轨/星座 = 暮色/空间中的同一条时间链

星的四层（不要混成一层乱撒）：
1) Hero：3–5 颗有厚度的立体纸星（Hero3D）— 负责空间
2) UI：StickerStar 白芯彩描边 — 负责 active/年份/状态
3) 路径：沿线微光点 — 对应 WindingThread 能量
4) 暮色/页脚：星座点线 — 主链暖金 + 支链淡青

昼夜一体：
- 上半：天蓝/暖纸/贝壳/票根
- 下半：逐渐暮蓝，星尘与星轨增强
- 页脚：夜蓝星座收束，贝壳=最后一颗星

========================
三、六屏视觉合同（对着 V2 图落地）
========================

按 ideal-mockups-v2 顺序实现整页节奏（单页长卷也可，但模块要对齐）：

01 Hero
- 夏日公路/海岸空镜气质 + 精致标题「Our Life Season / 把喜爱串成季节」
- 保留/收敛现有 Hero3D：立体星 3–5 颗、避开标题安全区；光尘与极淡星轨
- 丝线沿视觉中心向下接入内容区
- 去掉「玩具感过重」的满屏 3D 星

02 筛选 + 线
- 筛选做成被线穿过的票根/chip 系统（精致如 V2）
- active 筛选必须改变丝线与节点状态（不是只变按钮颜色）
- FilterBar 与 ViewSwitcher 尽量合成「挑线台」
- 线为可实现的缓 S（WindingThread），幅度限制在内容安全区，禁止横向溢出

03 时间线上半
- 邮票/票根卡片精致度对齐 V2
- 锚点：贝壳与发光星点交替（或按 type：音乐/影像偏星，手帐/活动偏贝壳）
- 每节点首层：summary + 仅一个 primary 模块；不要所有 embed/photos 全展开
- 取消与内容无关的随机 2–4 卡乱排；用 density: compact | standard | feature（数据可扩展字段，有默认）

04 媒体高潮
- 视频默认展开区域可见「首帧/poster」，明确不自动播放
- Embed 增加 poster 字段或兜底封面，禁止纯黑空洞
- 散落相纸有边界、主次；按 1 / 2 / 3–5 / 6+ 张切换布局
- 胶片/星点装饰克制

05 时间线下半
- 多 skin 材料差异保留（music/game/mv/letter 等）
- 背景与氛围进入暮蓝；星轨/支链增强但不抢正文
- 信息密度可高于上半，但仍可读

06 页脚
- 丝线 → 星座闭环 → 落到贝壳
- 有收束金句、记录数量/年份范围、视图导航；不要只剩版权一行

========================
四、工程与技术约束
========================

- 栈：现有 React + TypeScript + Vite + Tailwind；产物 dist，CF Pages 静态部署
- 在现有组件/fx/presentation 上改，优先改布局合同与 CSS token，而不是新造一套并行体系
- 保留：MomentPresenter + skins + modules、PhotoFrame 拖拽、EmbedPlayer 不自动播、多视图（timeline/gallery/index/stellar）
- WindingThread：修横向溢出；S 弯可保留但限幅；锚点继续连真实卡片
- Hero3D：可保留但减负、懒加载/性能友好；低端可降级
- prefers-reduced-motion：关掉非必要循环动画与 3D/视差
- 中文 UI；样例数据可微调以适配 density/primaryModule/poster
- 编辑器（dev 写 moments.json）若存在，不要破坏；新字段要向后兼容
- pnpm build 必须通过

可选但加分：
- URL 同步 view/filters/moment id（为多页扩展打底）
- index.css 过大时按 tokens / hero / timeline / skins / motion 合理拆分

========================
五、色板 token（与 V2 对齐，可微调但勿跑偏）
========================

--ols-sky: #A8D8EA
--ols-paper: #FFF9EE
--ols-paper-warm: #F6ECDD
--ols-coral: #E86F5A
--ols-mint: #8FCBB7
--ols-sun: #F3C65B
--ols-ink: #2F3A3B
--ols-dusk: #25355B
--ols-night: #182442

珊瑚=active/强调；薄荷=次级与线延续；日光黄=小高光；暮蓝/夜蓝=下半与页脚。

========================
六、验收清单（做完在回复里逐条说明）
========================

[ ] 已对照打开全部 6 张 V2 图并按六段节奏改 UI
[ ] 贝壳与星/星轨/星座共存，不是只剩贝壳手帐
[ ] Hero 精致且立体星克制（约 3–5，不玩具化）
[ ] 筛选与丝线状态联动；无线导致横向滚动
[ ] 节点首层信息预算生效；页面明显比「每卡全展开」更短更清晰
[ ] 视频有 poster/首帧语义，不自动播
[ ] 相框按数量布局，单图不再巨大空舞台
[ ] 下半暮蓝与页脚星座收束可感知
[ ] skins 仍有材料差异，但共用同一条线/星语法
[ ] pnpm build 通过；未引入 SSR
[ ] 说明改了哪些文件、如何 dev 预览

========================
七、工作方式
========================

1. 先用很短篇幅列出：将改的文件 + 与 V2 哪一屏对应
2. 直接改代码，不要只写方案
3. 优先 P0 视觉合同与布局，再打磨动效
4. 不要删除 PHILOSOPHY、references 下审计与 mockup
5. 完成后对照验收清单回复

现在开始：把 Our Life Season 按 V2 融合设计稿落地。
```

---

## 给你的使用提示

1. **用仓库根打开 Kimi**，保证它能读到 `references/codex-visual-audit/ideal-mockups-v2/` 里的图。  
2. 若 Kimi 上下文短：先发提示词，再单独说「请先只读 SUMMARY_v2 + 打开 6 张 v2 图，再改代码」。  
3. **以 V2 为验收标准**，V1 只补纸感，现站 fx 是星空深度来源。  
4. 若一次做不完，可拆两轮：  
   - 第一轮：布局合同 + 筛选/线 + 节点首层预算 + poster  
   - 第二轮：Hero 减负、暮蓝过渡、页脚星座  

## 本仓库关键路径速查

| 用途 | 路径 |
|------|------|
| V2 图 | `references/codex-visual-audit/ideal-mockups-v2/` |
| V2 说明 | `SUMMARY_v2.md` / `FUSION_NOTES.md` / `MOCKUP_V2_INDEX.md` |
| V1 图 | `references/codex-visual-audit/ideal-mockups/` |
| 酸橙关键帧 | `references/arknights-lime-pv/design-keyframes/` |
| 源码 | `src/` |
| 本提示词 | `Kimi-V2视觉落地提示词.md`（仓库根） |
