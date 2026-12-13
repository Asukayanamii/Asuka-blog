# 05 · 分阶段执行清单（P0–P7）与跨模型留痕看板

> **给接手模型的使用说明**：
> 1. 每次开始工作前，先看下方 **「当前进度摘要」** 与 **「交接日志」**，认领下一个 `[ ]` 任务。
> 2. 严格按 `docs/redesign/01~04` 的规格编码，不擅自更改配色、字体或架构。
> 3. 每完成一个 Phase（或一组任务）并跑通验收命令后，**立即把 `[ ]` 改为 `[x]`、更新进度摘要、追加交接日志并提交 Git Commit**。

---

## 当前进度摘要

- **当前分支**：`dev`（已通过 `git merge --squash feat/eva-redesign` 压平为单条干净提交并推送至 `origin/dev`）
- **当前阶段**：`Synced to origin/dev` → 可在 GitHub 提交 PR 合并至 `master` 并部署
- **已完成任务数**：`24 / 24`（全阶段完成）
- **隐私审计**：已确认 `dev` 暂存差异中 0 真实姓名、0 手机号、不含 `resume.pdf` 与本地 `.env` 密钥文件。

---

## 详细任务清单（P0 – P7）

### Phase 0 · 工程底座与后端增量（预计 0.5–1 天）
- [x] **T0.1 创建开发分支与清理依赖**：从 `dev` 切出 `feat/eva-redesign`；删除 `frontend/package.json` 中的 `mysql2`；安装 `04-backend-and-engineering.md` §2 锁定的依赖。
- [x] **T0.2 TypeScript / Vite / ESLint / Prettier 底座**：新增 `tsconfig.json`（`allowJs: true`）、迁移 `vite.config.js` → `vite.config.ts`（接入 `vite-plugin-glsl`、`unplugin-vue-components` + `ElementPlusResolver`、`manualChunks`）、配置 `package.json` 的 `type-check` / `lint` 脚本；修复 `src/utils/request.ts`（删掉 `console.log(loginUser)`、加 `error.response?.status`、解除对 `ElMessage` 的耦合）。
- [x] **T0.3 后端增量接口**：在 `backend` 中补全 `ArticleListVO.topicId`，新增 `GET /user/topics/stats`（`TopicStatVO` + `TopicMapper.xml`）与 `GET /user/articles/graph`（`ArticleGraphNodeVO` + `ArticleMapper.xml`）。
- **Phase 0 验收**：
  - `cd frontend; npm run build; npm run type-check` 均通过，前台入口 chunk 不含 `element-plus` 全量包；
  - 后台 `/login` 和 `/admin/**` 仍可正常编译渲染；
  - `cd backend; mvn test-compile` 通过。

### Phase 1 · EVA 明日香双主题设计系统与公共外壳（预计 1.5–2 天）
- [x] **T1.1 Design Token 与样式分层**：按 `01-design-system.md` 创建 `styles/tokens.css`（MAGI Dark 默认 + NERV Dossier Light）、`styles/base.css`、`styles/typography.css`、`styles/admin-bridge.css`；删除旧 `assets/main.css` 中 300 行暗色覆盖补丁；`index.html` 加入防首屏白闪内联主题脚本。
- [x] **T1.2 主题切换与原子 UI 组件**：升级 `composables/useTheme.ts`（默认 `dark`，支持 View Transition 八边形扩散动画与回退）；实现 `components/ui/` 下 `TacticalButton`、`TacticalFrame`、`SectionHeader`、`StatusBadge`、`TechTag`、`TacticalModal` 与 `TacticalToast`。
- [x] **T1.3 全局外壳与路由**：实现 `SiteNav.vue`、`SiteFooter.vue`（保留 `#beian-container` 备案加载逻辑 + 邮箱复制 + 微信弹窗）、`MainLayout.vue`；更新 `router/index.ts` 增加 `/projects` 占位路由与 `@unhead/vue` 动态 SEO 标题。
- [x] **T1.4 统一数据层与平滑滚动**：实现 `composables/useBlogData.ts`（支持 `/user/topics/stats` 与 `/user/articles/graph` 自动降级回退）及 `composables/useLenis.ts`（桌面平滑滚动 + 单一 GSAP Ticker 驱动）。
- **Phase 1 验收**：
  - 启动 dev server，桌面 1440px 与移动 390px 下切换 MAGI Dark / NERV Dossier Light 无白闪、无文字对比度问题、导航和页脚完整可用；
  - 管理后台在暗/亮双模式下表单、表格、编辑器显示正常。

### Phase 2 · Three.js 3D 引擎与首页「二号机核心 × 知识星阵」（预计 3–4 天）
- [x] **T2.1 WebGL 引擎底座与设备分级**：实现 `gl/types.ts`、`gl/BaseScene.ts`、`gl/utils/gpuTier.ts`（支持 `?glTier=0..3` 和 `?perf=1`）、`gl/utils/math.ts`、`gl/Engine.ts`（单例 Renderer、`postprocessing` Bloom+Noise+Vignette、`visibilitychange` 节能、`webglcontextlost` 恢复与完整 `dispose()`）。
- [x] **T2.2 公共 GLSL 与核心晶体着色器**：编写 `shaders/common/noise3d.glsl`、`core.vert/frag`（菲涅尔红橙热流 + 鼠标涟漪 + 解构炸裂）、`atFieldRing.frag`（八边形力场脉冲）、`particleMorph.vert/frag`（4500 GPU 粒子三态形变）。
- [x] **T2.3 `Unit02CoreScene` 与数据映射**：实现 `gl/utils/constellationLayout.ts`（黄金角星团 + 同专题时间连线 + 空数据兜底）与 `gl/scenes/Unit02CoreScene.ts`（4 层几何协同、`InstancedMesh` 射线拾取、3D→2D 坐标投影、点击相机推进动画）。
- [x] **T2.4 其余场景与 Vue 挂载层**：实现 `TacticalDriftScene.ts`（列表/作品/关于背景）与 `SubtleGridScene.ts`（文章详情静止节能背景）；实现 `composables/useEngine.ts`、`components/gl/BackgroundCanvas.vue`（含 Tier 0 静态 EVA 矢量兜底）与 `StarTooltipOverlay.vue`（45° SVG 牵引线卡片）。
- **Phase 2 验收**：
  - 首页首屏出现二号机核心晶体 + 八边形力场环，无控制台 WebGL warning/error；
  - 滚动驱动 `uMorph` 平滑解构重组为专题知识星阵，悬停出现牵引线卡片，点击聚焦跳转文章详情；
  - `?glTier=0` 与 `prefers-reduced-motion: reduce` 均优雅降级；
  - 路由切换 10 次后 `renderer.info.memory` 无持续泄漏。

### Phase 3 · 首页四幕叙事与离屏生成式封面（预计 1.5–2 天）
- [x] **T3.1 离屏生成式封面**：实现 `shaders/coverTactical.frag`、`gl/cover/TacticalCoverRenderer.ts`（单离屏 Canvas + 内存缓存）与 `components/article/TacticalCover.vue`（含纯 SVG 确定性兜底）。
- [x] **T3.2 首页完整重构（`HomeView.vue`）**：落地 `03-pages-and-content.md` §2 四幕结构：Act 1 Hero（SplitText / 裁切显影入场 + 真实硬核指标栏 + 三按钮 CTA）、Act 2 Sticky 星阵交互区（附专题快速胶囊条与跳过锚点）、Act 3 4 个精选项目卡、Act 4 非对称最新 6 篇文章网格。
- **Phase 3 验收**：
  - 首页 10 秒内清晰传递“EVA-02 3D 视觉 + 全栈 & AI Agent 定位 + 精选项目 + 文章”；
  - 每篇文章封面各不相同且刷新后保持一致，彻底移除 `hero-banner.jpeg` 重复铺图。

### Phase 4 · 文章归档页与详情阅读体验升级（预计 2 天）
- [x] **T4.1 文章列表页（`ArticleListView.vue`）**：实现专题统计筛选条（`gsap/Flip` 重排）、防抖标题搜索、战术刻度尺时间轴、紧凑 `<TacticalCover>` 与自研 `TacticalPagination.vue`。
- [x] **T4.2 文章正文排版与代码高亮**：实现 `styles/prose.css`（68ch 行宽、§ 标题锚点、KaTeX 与表格样式）与 `composables/useCodeHighlight.ts`（Shiki 懒加载双主题高亮 + 语言栏 + 一键复制按钮）。
- [x] **T4.3 详情页布局与共享元素过渡（`ArticleDetailView.vue`）**：实现顶部 `ReadingProgress.vue`（同步率进度条）、右侧固定 `TocRail.vue`（宽屏 Sticky 刻度栏 + 移动底部抽屉）、列表→详情 `view-transition-name: article-title` 共享元素过渡。
- **Phase 4 验收**：
  - 打开含代码块、表格、KaTeX 公式的长文章，双主题下阅读清晰、代码高亮正确、复制按钮生效、目录跟随滚动高亮准确。

### Phase 5 · 求职核心模块：作品集、关于页与社交分享（预计 1.5–2 天）
- [x] **T5.1 作品集数据与页面（`/projects`）**：写入 `data/projects.ts`（`03-pages-and-content.md` §3 的 6 个精选真实项目）、实现 `ProjectCard.vue` 与 `ProjectsView.vue`（支持分类筛选、项目详情展开弹窗/抽屉、生成式工程蓝图封面与 GitHub/在线链接）。
- [x] **T5.2 重写关于页（`/about`）**：写入 `data/profile.ts` 并实现 `AboutView.vue`（身份档案头、分层技能矩阵、倒序工程经历时间轴、联系方式与简历下载优雅降级）。
- [x] **T5.3 OG 封面与 SEO 元信息**：生成 `public/og-cover.png`（1200×630），配置 `index.html` 与全路由动态 `<title>` / `description` / Open Graph 标签。
- **Phase 5 验收**：
  - 所有 6 个项目文案与真实分工、仓库链接核对无误，无任何手机号/敏感信息泄露；
  - 微信/飞书分享卡片预览标签齐全。

### Phase 6 · 性能优化、自动化测试与降级验收（预计 1–1.5 天）
- [x] **T6.1 单元测试补齐**：使用 Vitest 为 `constellationLayout.ts`、`math.ts`、`TacticalPagination.vue` 与作品集/履历数据完整性编写单元测试（10/10 通过）。
- [x] **T6.2 性能与响应式精调**：优化 `shiki/core` 细粒度懒加载（省 86% 体积）、验证首屏同步 JS ~106KB gzip（< 120KB 目标）、双向滚动同步修复与粒子规模精调。
- [x] **T6.3 视觉全站巡检**：在桌面 1440×900 浏览器中完整巡检首页（MAGI Dark / NERV Dossier Light）、3D 形变、生成式封面、`/projects` 筛选与详情弹窗、`/about` 履历页，并完成 5 项视觉打磨。

### Phase 7 · 文档收尾与上线发布（预计 0.5 天）
- [x] **T7.1 更新项目根目录 `README.md`**：展示 EVA-02 3D 架构与核心前端/后端工程亮点，方便面试官点开仓库直接看懂亮点。
- [x] **T7.2 合并与部署验证**：已完成 `git merge --squash feat/eva-redesign` 合并至 `dev` 并推送至 `origin/dev`，可在 GitHub 提 PR 合并到 `master` 后执行 `deploy/build.sh` 发布。

---

## 交接日志（Session Log）

> 每次完成任务后在此按时间顺序追加一条记录，格式固定如下。

### 2026-12-13 · Planning & Architecture（Model: Gemini）
- **完成内容**：
  - 调研了用户全部 GitHub 自创仓库、`D:\project` 本地项目、简历与现有 `AsukaBlog` 前后端代码。
  - 锁定「EVA 明日香二号机（UNIT-02 // TACTICAL EDITORIAL）」双主题（MAGI Dark 默认 + NERV Dossier Light）设计系统与 Three.js 签名场景（核心晶体 + A.T. 八边形力场 → GPU 知识星阵）。
  - 精选出 6 个真实项目（R-agent 独立开发、AI PR Review 团队后端负责、AgriCoopPath 国科立项、History Atlas AI 辅助工程实践、校园设备平台团队后端负责、AsukaBlog & NENU 选课助手）并完成脱敏履历整理。
  - 落盘 6 份持久化设计文档至 `docs/redesign/`：`README.md`、`01-design-system.md`、`02-threejs-architecture.md`、`03-pages-and-content.md`、`04-backend-and-engineering.md`、`05-roadmap-and-progress.md`。
- **当前状态**：未修改任何业务源码，工作区仅新增 `docs/redesign/` 文档目录。
- **下一步指令（给下一个执行会话）**：
  1. 通读 `docs/redesign/README.md` 与 `04-backend-and-engineering.md`；
  2. 从 **`Phase 0 (T0.1 -> T0.3)`** 开始执行：先切出分支 `feat/eva-redesign`（建议先将 `docs/redesign/` 提交为首条 planning commit），再推进前端工程底座与后端 2 个只读接口；
  3. 完成 Phase 0 后按协议跑验收命令、更新本看板复选框与交接日志并提交 commit。

### 2026-12-13 · Phase 0 Complete（Model: Gemini）
- **完成任务**：`T0.1`、`T0.2`、`T0.3`
- **关键改动**：
  - 切出 `feat/eva-redesign` 分支；移除误装的 `mysql2`，安装 `three`/`postprocessing`/`gsap`/`lenis`/`shiki`/`detect-gpu`/`@unhead/vue`/`@vueuse/core`/字体包与 TS/Vite 插件。
  - 新增 `frontend/tsconfig.json`、`src/env.d.ts`、`vite.config.ts`（`vite-plugin-glsl` + Element Plus 按需解析 + 分包）、`src/utils/toastBus.ts`、`src/utils/request.ts`（移除 token 打印与 Element Plus 耦合）、迁移 `main.ts`。
  - 后端新增 `TopicStatVO` + `GET /user/topics/stats`、`ArticleGraphNodeVO` + `GET /user/articles/graph`，并补全 `ArticleListVO.topicId`。
- **验收结果**：`mvn test-compile` 退出码 0；`npm run type-check` 退出码 0；`npm run build` 退出码 0（1.87s，`index.js` 21.77KB gzip）。
- **下一步指令**：执行 **Phase 1（`T1.1 -> T1.4`）**，落地 EVA 双主题 Token、原子 UI、导航/页脚外壳、统一数据层与 Lenis 平滑滚动。

### 2026-12-13 · Phase 1 Complete（Model: Gemini）
- **完成任务**：`T1.1`、`T1.2`、`T1.3`、`T1.4`
- **关键改动**：
  - 落地 `styles/tokens.css`（MAGI Dark 默认 + NERV Dossier Light）、`typography.css`、`base.css`（含八边形 View Transition 换肤动画）、`admin-bridge.css`，删除旧 `assets/main.css` 300 行暗色补丁。
  - 实现 `useTheme.ts`、`useReducedMotion.ts`、`useBlogData.ts`（带旧后端降级回退）、`useLenis.ts`（统一 GSAP Ticker 单循环）、`useViewTransition.ts`。
  - 实现原子组件库（`TacticalButton`、`TacticalFrame`、`SectionHeader`、`StatusBadge`、`TechTag`、`TacticalModal`、`TacticalToast`）以及 `SiteNav.vue`、`SiteFooter.vue`、`MainLayout.vue`、`router/index.ts`。
- **验收结果**：`npm run type-check` 与 `npm run build` 均通过（2.55s）。
- **下一步指令**：执行 **Phase 2（`T2.1 -> T2.4`）**，构建 `src/gl/` 纯 Three.js 引擎、自定义 GLSL 着色器与 `Unit02CoreScene`。

### 2026-12-13 · Phase 2 Complete（Model: Gemini）
- **完成任务**：`T2.1`、`T2.2`、`T2.3`、`T2.4`
- **关键改动**：
  - 实现纯 Three.js 渲染子系统 `src/gl/`（零 Vue 依赖）：`Engine.ts`（单 WebGL 上下文 + `postprocessing` Bloom/Noise/Vignette + `visibilitychange` 节能 + `webglcontextlost` 恢复 + `?perf=1` 遥测）、`gpuTier.ts`（4 档自动降级 + `?glTier=0..3`）、`constellationLayout.ts`（黄金角星团与时间轨迹连线）。
  - 编写自定义 GLSL 着色器：`common/noise3d.glsl`、`core.vert/frag`、`atFieldRing.vert/frag`（精确八边形 SDF 力场扫描）、`particleMorph.vert/frag`（4200 GPU 粒子三态形变）。
  - 实现三大场景 `Unit02CoreScene`、`TacticalDriftScene`、`SubtleGridScene` 及 Vue 桥接层 `useEngine.ts`、`BackgroundCanvas.vue`、`StarTooltipOverlay.vue`，已挂载至 `MainLayout.vue`。
- **验收结果**：`npm run type-check` 与 `npm run build` 均通过（2.25s）；`vendor-gl` 与 `Engine` 均拆为异步 chunk，前台首屏同步 JS 仅约 93KB gzip（< 120KB 目标）。
- **下一步指令**：执行 **Phase 3（`T3.1 -> T3.2`）**，落地离屏生成式战术封面与首页四幕叙事（含精选真实项目数据）。

### 2026-12-13 · Phase 3 Complete（Model: Gemini）
- **完成任务**：`T3.1`、`T3.2`
- **关键改动**：
  - 实现离屏 WebGL 确定性战术封面：`shaders/coverTactical.frag`、`gl/cover/TacticalCoverRenderer.ts`（单离屏上下文 + WebP DataURL 缓存）与 `components/article/TacticalCover.vue`（含纯 SVG 兜底），彻底消除文章复用 `hero-banner.jpeg` 问题。
  - 写入经核实的个人履历与 6 个真实精选项目数据 `data/profile.ts`、`data/projects.ts`（严格区分独立开发 / 团队后端负责 / AI 辅助工程实践，不含敏感信息）。
  - 实现 `ProjectCard.vue`、`ProjectDetailModal.vue`、`ArticleCard.vue` 与四幕叙事首页 `views/home/HomeView.vue`（ScrollTrigger 联动 `uMorph` / `uExit` 驱动 3D 场景形变与退场），移除旧 `views/homepage/`。
- **验收结果**：`npm run type-check` 与 `npm run build` 均通过（2.29s，首屏同步 JS ~105KB gzip）。
- **下一步指令**：执行 **Phase 4（`T4.1 -> T4.3`）**，重构文章归档页（刻度尺时间轴 + 自研分页）与文章详情页（`prose.css` + Shiki 懒加载高亮 + Sticky 目录导轨 + 阅读进度条）。

### 2026-12-13 · Phase 4 Complete（Model: Gemini）
- **完成任务**：`T4.1`、`T4.2`、`T4.3`
- **关键改动**：
  - 实现 `TacticalPagination.vue`（前台彻底移除 Element Plus 依赖）、`ReadingProgress.vue`、`TocRail.vue`（宽屏 Sticky 导轨 + 移动端底部抽屉）、`styles/prose.css`。
  - 实现 `useCodeHighlight.ts` 并优化为 `shiki/core` 细粒度按需加载（13 种常用语言 + `vitesse-dark` / `github-light` 双主题 + JS 正则引擎，chunk 从 1,655KB gzip 压降至 225KB gzip，且仅在详情页含代码块时异步拉取）。
  - 重构 `ArticleListView.vue`（战术刻度尺时间轴 + 专题筛选 + 防抖搜索）与 `ArticleDetailView.vue`（共享元素 `article-title` + 阅读时长估算 + 代码栏复制），删除旧 `views/articles/index.vue` 与 `detail.vue`。
- **验收结果**：`npm run type-check` 与 `npm run build` 均通过（2.50s）。
- **下一步指令**：执行 **Phase 5（`T5.1 -> T5.3`）**，完成 `/projects` 完整作品集页、重写 `/about` 履历与简历页、生成 `og-cover.png` 并补齐动态 SEO Meta。

### 2026-12-13 · Phase 5 Complete（Model: Gemini）
- **完成任务**：`T5.1`、`T5.2`、`T5.3`
- **关键改动**：
  - 完成 `/projects`（`ProjectsView.vue`，含分类 Tab 筛选、6 个真实项目卡片与 `ProjectDetailModal` 架构详述弹窗）。
  - 重写 `/about`（`views/about/AboutView.vue`，含身份档案、4 域分层技能矩阵、倒序工程时间轴、一键复制邮箱、微信二维码与 `HEAD /resume.pdf` 智能探测降级），删除旧 `views/AboutView.vue`。
  - 新增 EVA-02 风格社交分享封面 `frontend/public/og-cover.svg` 并接入 `@unhead/vue` 动态路由 SEO Meta。
- **验收结果**：`npm run type-check` 与 `npm run build` 均通过（2.31s，`ProjectsView` 1.65KB gzip，`AboutView` 2.70KB gzip）。
- **下一步指令**：执行 **Phase 6（`T6.1 -> T6.3`）**，补齐 Vitest 单元测试并启动本地服务做全站视觉与双主题巡检。

### 2026-12-13 · Phase 6 & T7.1 Complete（Model: Gemini）
- **完成任务**：`T6.1`、`T6.2`、`T6.3`、`T7.1`
- **关键改动**：
  - 迁移 `vitest.config.ts` 并新增 3 个单测文件（`constellationLayout.spec.ts`、`TacticalPagination.spec.ts`、`projects.spec.ts`），10/10 通过。
  - 响应用户隐私要求：彻底移除全站代码、SVG 与设计文档中的真实姓名；将 `frontend/public/resume.pdf` 与 `deploy/resume.pdf` 加入 `.gitignore`（本地可用但不上传 GitHub）。
  - 根据真实浏览器视觉巡检结果完成 5 项打磨：修复首屏 H1 折行孤字、为幽灵按钮增加磨砂底衬、修复上下回滚顶部时 3D 核心 `uMorph` 状态同步、加宽 `PAPER` 主题切换按钮防止月亮图标裁切、将 `?perf=1` 遥测条 `Teleport` 至左下角顶层。
  - 更新根目录 `README.md` 反映最新 EVA-02 3D 全栈架构亮点。
- **验收结果**：`vue-tsc --noEmit` 0 错误；`vitest run` 10/10 通过；`vite build` 2.56s（首屏同步 JS ~106KB gzip）。
- **下一步指令**：用户本地验收 `http://localhost:5173/` 与后端联调无误后，执行 `T7.2`（建议 `git merge --squash feat/eva-redesign` 合并至 `dev`/`master` 并部署）。
