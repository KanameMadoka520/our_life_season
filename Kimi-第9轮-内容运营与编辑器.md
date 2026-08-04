# Our Life Season · 第 9 轮提示词（内容运营 + 编辑器 + 轻性能）

> **第 8 轮已完成**（zip `OurLifeSeason-v2.1.0-3d1d535`，commit `3d1d535`）。  
> 视觉 V2 合同大体达标，GAP 表在 `references/codex-visual-audit/GAP_V2_IMPLEMENTATION.md`。  
> **第 9 轮换题：让站点真正好用——加真实记忆、编辑器补字段、动效可降档。**  
> **不要**再整轮重做 V2 视觉落地。

---

## 阶段定位（给你自己看）

| 轮次 | 状态 |
|------|------|
| 1–6 | 骨架 / 展览 / 星图 |
| 7 | V2 六屏落地 |
| **8** | **V2 对照验收补洞 ✓** |
| **9（本提示词）** | **内容运营闭环 + 编辑器 + 动效降档** |
| 以后 | 真路由、拆 CSS、上线域名/OG、更多真实节点 |

---

## 可直接复制给 Kimi 的正文

```
你是资深前端工程师。仓库 Our Life Season 已完成第 8 轮 V2 视觉验收补洞（commit 3d1d535 量级）。
本轮是第 9 轮：**内容运营与编辑器**，不是重做视觉系统。

工作目录：打开当前仓库根（可能是 OurLifeSeason 或解压后的 v2.1.0 目录）。
先读：
- README.md（第 7、8 轮说明）
- PHILOSOPHY.md
- references/codex-visual-audit/GAP_V2_IMPLEMENTATION.md（只读 backlog，勿重复修已 OK 项）
- src/types/moment.ts
- src/data/moments.json
- src/editor/*（EditorPanel, MomentForm, api.ts, EditorLauncher）
- src/components/EmbedPlayer.tsx, presentation/skins/shared.tsx

硬约束：
- 在现有 React+Vite CSR 上改；pnpm build 必须通过
- 不推倒 skins / 星图 / 时间线架构
- 不引入 SSR / Next
- 生产仍静态：编辑器仅 DEV；保存仍写 src/data/moments.json（现有中间件/API 若在则复用）
- 保留中文 UI、筛选 URL 同步、视频不自动播、相框逻辑
- 不要删除 references/ 与理念文档

========================
任务 A · DEV 编辑器补全字段（P0）
========================

当前 density / poster 等要手写 JSON。请扩展编辑器表单，使本地可完整编辑并保存：

必填/常用：
- id（新建可自动生成 slug，允许改）
- title, date, seasonTone, type
- subjects[], authors[]（tag 输入或逗号分隔）
- summary
- density: compact | standard | feature
- skin（下拉 registry 中的名字 + 按 type 默认提示）

媒体：
- embeds[]：platform, bvid, url, title, **poster**（路径字符串，如 /photos/xxx.webp）
- photos[]：id, src, alt, caption
- links[]：label, url

可选高级（可折叠面板）：
- modules（JSON 文本域，校验合法 JSON 数组）
- customCss（文本域）
- 音乐字段 trackTitle / artistName / listenUrl 等
- 游戏字段 gameTitle / eventName / patch

交互：
- 新增 / 复制节点 / 删除（确认）
- 列表按日期排序
- 保存 → 现有写盘 API；成功 toast + 同步 App state
- 导出 JSON 下载备份
- 表单校验：缺 title/date/type 时禁止保存并提示
- 仅 import.meta.env.DEV 显示编辑入口（已有则保持）

完成后 README 补一小节：「如何用编辑器加一条记忆（含 density 与 poster）」

========================
任务 B · 内容运营样板（P0）
========================

1) 写短文档：docs/如何添加记忆.md 或 README 专节
   - 字段含义（对照 moment.ts）
   - density 何时用 compact/standard/feature
   - poster 图放 public/ 的约定
   - B 站 bvid 与不自动播说明
   - skin 不写时按 type 映射

2) 把 moments.json 整理成「可演示的运营样板」：
   - 保持或略增至 8–12 条
   - 每条补齐合理 density
   - 有 embed 的尽量有 poster（可用现有 /photos 或 /art）
   - 类型覆盖 game_event / music / mv / video
   - 文案保持「我们」的温度；可用虚构节点，但结构要像真实运营
   - 删除明显坏掉的占位 bvid 或标成可替换并给有效结构

3) （加分）scripts/ 增加校验脚本 npm/pnpm script `check:moments`：
   - 读 moments.json
   - 检查必填字段、date 格式、density 枚举、embed.poster 路径是否以 / 开头
   - 失败非 0 退出

========================
任务 C · 动效降档（P1，轻量）
========================

在不伤 V2 气质前提下：

1) 审计循环动画：粒子 / 流星 / 挂饰 / Hero 漂浮
2) 增加「低动效」策略（二选一或都做）：
   - 已有 prefers-reduced-motion：确认全覆盖
   - 可选：`?motion=low` 或 localStorage 开关，弱化 ParticleCanvas 数量、流星、非关键循环
3) 不要关掉 WindingThread 主线与必要入场
4) 在 README 或 GAP backlog 勾掉「循环动画总量审计」并写清做了什么

========================
明确不做（本轮）
========================

- 不重做六屏 V2 视觉大改
- 不拆 index.css 全量工程（可记入第 10 轮）
- 不上 react-router 完整多页（可记入第 10 轮）
- 不配正式域名 og:image（文档里留 TODO 即可）
- 不强制用户提供真实 BV（结构正确即可）

========================
验收
========================

[ ] DEV 编辑器可编辑 density、poster、embeds/photos/links 并保存到 moments.json
[ ] 文档说明如何加一条记忆
[ ] moments 样板字段齐全、build 通过
[ ] 动效有降档路径或 reduced-motion 审计说明
[ ] README 增加「第 9 轮」小节
[ ] 不破坏第 8 轮视觉验收成果
[ ] pnpm build 通过

工作方式：先列将改文件 → 直接实现 → 对照验收回复。
现在开始第 9 轮。
```

---

## 第 10 轮预告（先别做，心里有数）

视觉与内容运营都稳之后，再考虑：

1. **真路由**：`/moments/:id`、题材页（可分享深度链接）  
2. **CSS 拆分**：`index.css` tokens / hero / timeline / skins / motion  
3. **上线包**：CF Pages 实装、og:image 绝对 URL、性能报告  
4. **真实内容大迁徙**：你们自己的游戏/音乐节点批量导入  

---

## 给 Kimi 时的一句话头

```
工作目录是解压后的 OurLifeSeason（v2.1.0 / 3d1d535）。第 8 轮已完成，请执行仓库内 Kimi-第9轮-内容运营与编辑器.md 的「可直接复制」正文，不要重做 V2 视觉。
```
