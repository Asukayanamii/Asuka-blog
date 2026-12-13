# AsukaBlog 前台重构设计总纲 & 跨模型交接协议

> **代号**：`PROJECT UNIT-02 // TACTICAL EDITORIAL`  
> **主题风格**：EVA 明日香（Asuka Langley Soryu / 二号机 / NERV HUD）经典配色与工业美学的现代 3D 技术博客  
> **目标岗位**：全栈开发（Java Spring Boot / Python FastAPI / Vue 3 / React / TypeScript）+ AI Agent 开发（LangGraph / 插件化内核 / 响应式 AI 网关）  
> **目标受众**：
> 1. **HR / 招聘方**（10 秒内通过首屏 3D 视觉冲击 + 清晰个人定位 + 代表作品卡片 + 简历下载入口，留下“前端审美与工程功底极强”的印象）
> 2. **技术面试官**（点开文章详情、作品集详情与 GitHub 源码，看到规范的 TS/Shader 架构、无 N+1 接口、优雅的降级机制与真实的 AI Agent / 全栈落地项目）

---

## 1. 范围与红线（不可违背）

| 范围 | 规则 |
| --- | --- |
| **前台页面（重构对象）** | `/`（首页）、`/articles`（文章归档）、`/articles/:id`（文章详情）、`/projects`（**新增**作品集）、`/about`（重写关于页）、公共导航/页脚与 3D 背景引擎 |
| **管理后台（保持稳定）** | `frontend/src/views/admin/**` 与 `/login` **不推倒重写**，保留 Element Plus 业务功能，仅将 Element Plus 改为按需/异步加载并对齐暗/亮主题变量，确保后台文章/专题管理与「一键刷新 HTML」功能 100% 正常 |
| **后端（轻量增量）** | 仅新增 2 个只读用户端接口（`/user/topics/stats`、`/user/articles/graph`）并在 `ArticleListVO` 补全 `topicId` 字段；**不修改数据库表结构**（`wordCount` 直接用 SQL `CHAR_LENGTH(content_md)` 计算），保证与现有 MySQL 生产库无缝兼容 |
| **隐私安全红线** | 严禁将手机号、身份证号、真实密钥/Token 写入任何代码、配置文件或文档；公开版 `/resume.pdf` 必须为脱敏版（仅保留邮箱、GitHub、学历与项目经历） |
| **备案信息兼容** | 保留 `MainLayout` 加载 `/beian.local.html` 至 `#beian-container` 的机制，在重构页脚中平滑承接 |

---

## 2. 文档导航（按阅读顺序）

任何新接手的 AI 模型或开发者，在写第一行代码前**必须先通读**：

1. **[01-design-system.md](./01-design-system.md)** — EVA 明日香视觉与设计规范：MAGI Dark（默认）/ NERV Dossier Light 两套完整 CSS Token、字体系统、45° 切角与工业几何语法、动效曲线与无障碍基线
2. **[02-threejs-architecture.md](./02-threejs-architecture.md)** — Three.js 3D 引擎与 Shader 架构：单 WebGL 上下文架构、三大场景规格、二号机核心 → 知识星阵顶点形变 Shader、离屏生成式封面渲染器、GPU 4 档分级与节能降级矩阵
3. **[03-pages-and-content.md](./03-pages-and-content.md)** — 页面交互规格与精选求职素材：首页 4 幕叙事、文章列表刻度尺时间轴、文章详情阅读体验、6 个真实精选项目结构化数据（R-agent / AI PR Review 后端 / AgriCoopPath / History Atlas / 校园设备平台后端 / AsukaBlog & NENU 选课助手）、关于页与履历时间轴
4. **[04-backend-and-engineering.md](./04-backend-and-engineering.md)** — 后端接口契约与前端工程化：Java Controller/Service/Mapper/VO 精确定义、前端目录树、依赖版本锁定清单、Element Plus 前后台隔离方案、TypeScript / Vite / ESLint / Lighthouse CI 配置
5. **[05-roadmap-and-progress.md](./05-roadmap-and-progress.md)** — **执行清单与留痕看板**：P0–P7 拆解到文件级的任务卡片、每步验收命令、以及「跨模型交接日志」

---

## 3. 跨模型无缝交接协议（Handoff Protocol）

为保证切换不同模型（Claude / Gemini / GPT 等）后产出质量与代码风格高度一致，执行任何阶段任务时**必须遵循以下 6 条纪律**：

### 3.1 开始干活前（30 秒对齐）
1. 阅读 `docs/redesign/05-roadmap-and-progress.md`，查看 **「当前状态」** 与 **「最近一次交接日志」**，确认下一个未完成的 Task ID（例如 `T1.2`）。
2. 根据该 Task 所属阶段，回查对应的详细设计文档（`01`~`04`），**严禁凭空发挥新配色、新字体、新圆角风格或引入未列出的重型依赖**。
3. 确认当前处于功能分支 `feat/eva-redesign`（P0 首步创建，后续所有提交均在此分支完成，不直接污染 `master` / `dev`）。

### 3.2 编码纪律（质量护栏）
- **样式零硬编码**：前台组件内禁止写死 `#fff` / `#333` / `#49b1f5` 等颜色值，必须全部使用 `tokens.css` 中的语义变量（`var(--bg-surface)`、`var(--eva-red)`、`var(--ink-primary)` 等）。
- **TypeScript 优先**：所有新增文件一律使用 `.ts` / `<script setup lang="ts">`，接口响应和数据结构严格定义在 `src/types/` 下；旧后台 `.vue` 文件保持不动即可。
- **WebGL 与 Vue 解耦**：`src/gl/` 下**禁止 import `vue` 或 DOM 业务逻辑**，仅接收 `HTMLCanvasElement` 与纯数据/回调；所有 Geometry / Material / Texture / EffectComposer 必须有对应的 `dispose()`。
- **防审美退化检查**：
  - 前台默认是 **MAGI Dark**（黑曜底 `#0B090C` + 二号机朱红 `#E62E2D` + 明日香高光橙 `#FF6B1A` + 琥珀金 `#FFB020` + 极克制传感器绿 `#38E58C`），同时支持一键平滑切换 **NERV Dossier Light**（档案纸白 `#F3EFEA` + 深朱红 `#C91F25`）。
  - 不要把 EVA 做成廉价“满屏红绿闪烁乱码”！严格遵守 **「克制的工业战术杂志风」**：大留白、锐利排版、45° 微切角、1px 精密标线、只有 1 个核心 3D 签名场景，文章阅读页 3D 降至最低。
  - 每次修改 UI 后，**尽量在本地起服务并用浏览器检查桌面端（1440px）与移动端（390px）的双主题视觉效果**。

### 3.3 完成一个子任务/阶段后（强制留痕）
每完成一组关联任务（建议每 1–3 个 Task 或一个完整 Phase）后，**必须执行以下 4 步留痕**：
1. **运行验收命令**：如 `npm run type-check`、`npm run build`、`npm run test:unit`（后端改动则跑 `./mvnw test`），确保零报错。
2. **更新 `docs/redesign/05-roadmap-and-progress.md`**：
   - 将对应 Task 状态 `[ ]` 改为 `[x]`；
   - 更新顶部的「当前进度摘要」；
   - 在底部「交接日志（Session Log）」追加一条记录（含日期、完成任务 ID、新增/修改文件清单、验证结果、已知问题或给下一个模型的精确起步指令）。
3. **提交清晰 Git Commit**：遵循约定式提交，例如 `feat(redesign): [P1/T1.1-T1.3] 落地 EVA 双主题 Design Token 与字体系统`。
4. **给用户简明汇报**：说明完成了哪些 Task、验证是否通过、下一步建议从哪个 Task 继续。
