# 03 · 全页面交互规格、文案与精选求职作品集数据

> 本文件提供**可直接编码落地的页面布局、真实个人履历文案与 6 个高含金量精选项目数据**（全部核实自本人 GitHub 自创仓库与 `D:\project` 本地项目，并严格区分独立开发、团队后端负责与 AI 辅助工程实践角色），确保任意模型开发时无需编造占位文本。

---

## 1. 全局外壳：`MainLayout.vue`

### 1.1 顶部战术导航栏（`SiteNav.vue`）
- 高度：`68px`（移动端 `58px`），`position: fixed; inset: 0 0 auto; z-index: 50;`
- 顶部未滚动时背景透明，滚动 `> 24px` 后过渡为 `--bg-glass` + `backdrop-filter: blur(14px)` + 底部 `1px solid var(--border-hairline)`。
- 左侧品牌标识：`[■] ASUKA // UNIT-02`（点击返回首页，悬停红橙微光）。
- 中部导航项（等宽大写编号 + 中文）：
  - `01 首页`（`/`）
  - `02 作品`（`/projects`）— **求职核心入口，放第二位**
  - `03 文章`（`/articles`，支持专题下拉快速筛选）
  - `04 关于`（`/about`）
- 右侧工具区：
  - **简历快捷入口**：`[ 简历 ↓ ]`（直接打开/下载 `/resume.pdf`，若未放置则跳转 `/about#resume` 提示）
  - **主题切换键**：`MAGI`（暗）/ `DOSSIER`（亮）图标切换，点击触发八边形 View Transition
  - **GitHub 图标**：外链 `https://github.com/Asukayanamii`
- 移动端（`< 768px`）：右侧双横线汉堡键，展开全屏深色磨砂战术抽屉菜单。

### 1.2 页脚（`SiteFooter.vue`）
- 左：个人定位 + 邮箱一键复制按钮（`VITE_CONTACT_EMAIL`，默认 `3184311912@qq.com`）+ GitHub + 微信二维码弹窗（自写轻量 `<TacticalModal>`，**不再用 `el-dialog`**）。
- 右：快捷导航（首页 / 作品集 / 文章归档 / 关于我 / 简历下载）+ 当前系统状态 `SYS:ONLINE · VUE3 + THREE.JS + SPRING BOOT 4`。
- 底栏：保留 `#beian-container` 并在 `MainLayout` 中继续加载 `/beian.local.html`，样式适配双主题。

---

## 2. 首页（`/` — `views/home/HomeView.vue`）

四幕结构，把 HR 最看重的 **视觉冲击 → 技术深度 → 精选项目 → 思考沉淀** 串成一条清晰动线：

```text
┌──────────────────────────────────────────────────────────────────────┐
│ [■] ASUKA // UNIT-02     01首页  02作品  03文章  04关于   [简历] ◐ GH │
├──────────────────────────────────────────────────────────────────────┤
│  ACT 1: HERO (100vh)                                                 │
│  ● SYS:ONLINE · FULL-STACK & AI AGENT ENGINEER                       │
│                                                                      │
│  构建可扩展的                      [  Three.js UNIT-02 核心晶体  ]    │
│  Agent 内核与全栈系统              [  + 三层 A.T. 八边形力场环    ]    │
│                                    [  + 4500 GPU 红橙轨道粒子    ]    │
│  Asuka · 东北师范大学智能科学与技术                                   │
│  专注 LangGraph 插件化 Agent、高并发后端与现代 3D 前端。               │
│                                                                      │
│  [ 浏览代表作品 → ]  [ 阅读技术文章 ]  [ 下载简历 ]                    │
│  ────────────────────────────────────────────                        │
│  R-agent 插件内核 │ 蓝桥杯省二等奖 │ GPA 3.55 (7/60) │ 6+ 落地项目    │
│                                                      ↓ SCROLL 01/04  │
├──────────────────────────────────────────────────────────────────────┤
│  ACT 2: 知识星阵 KNOWLEDGE MATRIX (Sticky 220vh，滚动驱动 3D 形变)    │
│  [■] SEC-02 // KNOWLEDGE TOPOLOGY          [ 跳过至作品集 ↓ ]         │
│  • 鼠标悬停 3D 星点 → SVG 45° 牵引线浮出文章摘要卡                     │
│  • 点击星点 → 相机推进聚焦 → View Transition 跳转文章详情              │
│  • 底部专题胶囊条（与 3D 同步高亮，移动端/无障碍等价交互入口）          │
├──────────────────────────────────────────────────────────────────────┤
│  ACT 3: 精选代表作品 FEATURED PROJECTS (4 张硬核大卡)                 │
│  [■] SEC-03 // FEATURED OPERATIONS                 查看全部 6 个 →   │
│  ┌──────────────────────────┐  ┌──────────────────────────┐          │
│  │ PRJ-01 · AI AGENT 内核    │  │ PRJ-02 · BACKEND + AGENT │          │
│  │ R-agent 通用智能体内核    │  │ AI PR Review 评审后端    │          │
│  ├──────────────────────────┤  ├──────────────────────────┤          │
│  │ PRJ-03 · MULTI-AGENT+C++ │  │ PRJ-04 · AI-ASSISTED 3D  │          │
│  │ AgriCoopPath 智慧农业    │  │ History Atlas 三维沙盘    │          │
│  └──────────────────────────┘  └──────────────────────────┘          │
├──────────────────────────────────────────────────────────────────────┤
│  ACT 4: 最新技术文章 RECENT LOGS (非对称 6 篇，首篇跨两列)             │
│  [■] SEC-04 // FIELD LOGS                            全部文章 →      │
│  ┌──────────────────────────────┐ ┌────────────────┐                 │
│  │ [WebGL 生成式战术封面]        │ │ [生成式封面]    │                 │
│  │ 最新置顶文章（横版宽卡）       │ │ 文章卡片 2      │                 │
│  └──────────────────────────────┘ └────────────────┘                 │
│  ┌────────────────┐ ┌────────────────┐ ┌────────────────┐            │
│  │ 文章卡片 3      │ │ 文章卡片 4      │ │ 文章卡片 5      │            │
│  └────────────────┘ └────────────────┘ └────────────────┘            │
├──────────────────────────────────────────────────────────────────────┤
│  FOOTER（邮箱一键复制 · 微信弹窗 · GitHub · 简历 · 备案信息）          │
└──────────────────────────────────────────────────────────────────────┘
```

- **彻底移除原右侧边栏**（旧的资料卡、专题卡、友链卡），释放大空间给 3D 与作品/文章内容。
- **消除 N+1 请求**：改用新增的 `GET /user/topics/stats` + `GET /user/articles/graph` + `GET /user/articles/list?pageNum=1&pageSize=6` 三个并行请求完成整页数据加载。

---

## 3. 精选作品集数据（`src/data/projects.ts`）

> 所有项目均经核实来自本人 GitHub 原创仓库及 `D:\project` 真实参与项目，严格注明个人真实分工。项目按 **全栈 + AI Agent 求职含金量** 排序；前 4 个在首页「精选代表作品」展示，全部 6 个在 `/projects` 展示（支持按分类筛选：`全部` / `AI Agent` / `全栈与后端` / `3D 与算法`）。

```ts
// frontend/src/types/project.ts
export type ProjectCategory = 'agent' | 'fullstack' | '3d-algo'

export interface ProjectItem {
  id: string
  code: string            // PRJ-01 .. PRJ-06
  name: string
  subtitle: string
  category: ProjectCategory
  role: string            // 独立开发 / 后端负责（团队协作） / 核心成员（国科立项） / AI 辅助工程实践
  period: string
  featured: boolean       // true 表示上首页
  badge?: string          // 如 "代表作" / "团队协作" / "国科立项" / "Vibe Coding" / "线上运行"
  problem: string         // 痛点
  solution: string        // 架构与核心方案
  impact: string          // 量化成果 / 工程验证
  highlights: string[]    // 3–4 条面试官可追问的硬核设计细节
  techStack: string[]     // 5–8 个标签
  githubUrl?: string
  demoUrl?: string
  repoNote?: string       // 例如 "团队私有仓库（阿里云云效）"
  coverSeed: number       // 传给 TacticalCover 生成专属工程蓝图底纹
}
```

### 6 个精选项目最终清单（核实版）

| 编号 | 项目名称 | 分类 | 角色 / 徽标 | 仓库 / 线上地址 | 核心「问题 → 方案 → 成果」与硬核技术亮点 |
| --- | --- | --- | --- | --- | --- |
| **PRJ-01** | **R-agent 通用 LLM Agent 内核与插件化图引擎** | `agent` | 独立开发 · **代表作** | [GitHub](https://github.com/Asukayanamii/R-agent)（衍生生态：[learn-cordis4py](https://github.com/Asukayanamii/learn-cordis4py) / [arcbench-agent](https://github.com/Asukayanamii/arcbench-agent)） | **问题**：传统 Agent 框架耦合死板，难热插拔扩展、长对话爆窗、多工具串行慢。<br/>**方案**：设计 **LangGraph 执行图 × Cordis 装配图分离架构**，5 锚点固定骨架 + 回合边界原子热切换 + 15 个内置插件同级装配；实现 `read_many`/`edit_many` 批量原子工具与 asyncio 并行调度、头+摘要+尾三段式无损上下文压缩、AST 预检 Agent 自改图与 3 次连炸熔断、工作区沙箱与 `interrupt`/`resume` 人工审批；FastAPI SSE 流式接口驱动 Web + PyInstaller 桌面双端。<br/>**成果**：85+ 次提交独立落地并沉淀出开源 Python Cordis 复刻（3 Stars）与 ARC-Bench 竞赛端到端评测套件（含卡流回归与进程树回收验证）。<br/>**技术栈**：`Python 3.13` `LangGraph` `Cordis DI` `FastAPI SSE` `asyncio` `SQLite Checkpointer` `AST 预检` |
| **PRJ-02** | **AI PR Review 智能代码评审平台** | `agent` | 后端负责人 · **团队协作** | 团队私有仓库（阿里云云效平台托管） | **问题**：人工 Code Review 耗时且易漏关键缺陷，普通大模型直接读 diff 缺乏仓库上下文且容易编造行号。<br/>**方案**：与同学协作开发（**本人负责全部后端与评审 Agent 引擎，同学负责 React 前端**）。基于 Spring Boot 4 + Java 17 构建异步评审服务，设计**两阶段评审 Agent**（只读工具循环拉取仓库上下文 → 重点文件识别 → 候选问题提取 → 证据/行号强校验）；实现 GitHub OAuth 绑定、用户级 Token、OpenAI / Anthropic 多模型配置路由，以及 Sa-Token + Redis Refresh Token 鉴权与接口缓存。<br/>**成果**：沉淀完整接口契约与 26 个后端测试用例，与前端完成 8/8 真实 GitHub + MySQL/Redis 全链路浏览器联调，支持可追溯评审报告、人工反馈与 Markdown 导出。<br/>**技术栈**：`Spring Boot 4` `Java 17` `两阶段 Agent` `MyBatis-Plus` `MySQL` `Redis` `Sa-Token` `Docker / Nginx` |
| **PRJ-03** | **AgriCoopPath 低空经济多智能体协同路径规划系统** | `3d-algo` | 核心成员 · **国科立项** | [Java 版](https://github.com/Asukayanamii/AgriCoopPathManagement) / [FastAPI v2](https://github.com/Asukayanamii/agricooppath-v2) | **问题**：智慧农业中无人机与无人车异构协同调度计算密集，Web 服务层直接计算性能不足，且算法坐标系与前端可视化渲染强耦合。<br/>**方案**：中央高校本科生科研立项（国科），以 **C++ 实现 K-means 区域聚类 + A* 避障 + TSP 路径优化**核心引擎，通过 **JNI / Native 接口**封装给 Spring Boot（后演进至 FastAPI + React 工作台），并设计**像素 / 逻辑 / 渲染三层坐标体系**解耦计算与可视化。<br/>**成果**：打通「建图 → 聚类 → 任务分配 → 异构协同路径规划」完整闭环，支持动态调节栅格粒度与实时动画演示。<br/>**技术栈**：`C++` `JNI` `Spring Boot` `FastAPI` `Vue 3` `K-means / A* / TSP` `MySQL` |
| **PRJ-04** | **History Atlas · 史境三维历史沙盘与 AI 学习图谱** | `3d-algo` | AI 辅助工程实践 · **Vibe Coding** | [history-atlas](https://github.com/Asukayanamii/history-atlas) / [3D 课件版](https://github.com/Asukayanamii/history-3D-course) | **问题**：传统历史学习缺乏时空框架，复杂 3D 地形沙盘与多场景交互用传统手写模式开发周期极长。<br/>**方案**：采用 **AI-Native / Vibe Coding 工程工作流**主导架构拆解、契约约束与迭代验收，驱动 AI 协作完成基于 **真实 Mapzen / Joerd DEM 高程数据** 与 **Three.js** 的三维地形沙盘，并将引擎层（`dem/map/route/scene/vr360`）与 UI 层通过显式事件契约解耦、重构迁入 **Vue 3 + Vite + FastAPI** 架构。<br/>**成果**：展示驾驭 AI 辅助高效交付复杂前端工程的能力——覆盖隋唐、五代十国、宋朝 3 个时期 21 个历史事件，支持 5 种战场预设、省域兵棋推演、朝堂议政与 360° 全景环视。<br/>**技术栈**：`AI-Assisted Eng` `Three.js` `Vue 3` `Vite` `DEM 高程地形` `WebGL` `FastAPI` |
| **PRJ-05** | **校园设备借用与维修管理平台** | `fullstack` | 后端负责人 · **团队协作 · 线上运行** | [GitHub](https://github.com/Asukayanamii/campus-equipment-mgr) · [在线访问](https://asukayanami.top/mgr) | **问题**：高校实验室设备借用高并发易超借，多角色工单流转缺乏审计追踪与缓存一致性保障。<br/>**方案**：与同学协作完成（**本人负责 FastAPI 后端架构、数据库事务、Redis 缓存与线上部署**）。事务内用 **`SELECT ... FOR UPDATE` 行锁**杜绝并发超借；设备列表采用**带版本号的 Redis 缓存**（事务提交递增版本号自动失效，Redis 故障自动回源 MySQL）；实现四角色（学生/管理员/维修员/超管）三端独立 JWT 鉴权、阿里云 OSS 校验上传与操作日志审计。<br/>**成果**：以 Docker Compose + Nginx + Certbot HTTPS 稳定运行于线上生产环境 `asukayanami.top/mgr`。<br/>**技术栈**：`FastAPI` `SQLAlchemy` `MySQL 行锁` `Redis 版本缓存` `Aliyun OSS` `JWT` `Docker / Nginx` |
| **PRJ-06** | **AsukaBlog 3D 技术博客 & NENU 选课助手** | `fullstack` | 独立开发 · **线上运行 / 4★** | [AsukaBlog](https://github.com/Asukayanamii/Asuka-blog) / [选课助手 (4★)](https://github.com/Asukayanamii/nenu-course-assistant) | **问题**：既需要一个展示前端审美与全栈架构能力的个人技术门户，也在校园真实场景中面临 CAS 单点登录掉线与抢课冲突痛点。<br/>**方案**：AsukaBlog 采用 Vue 3 + TypeScript + Three.js GLSL + GSAP + Spring Boot 4 + MySQL 实现 EVA-02 3D 交互体验与完整内容管理后台；NENU 选课助手用 Flask + Playwright 实现 Wisedu CAS 长期票根自动续期、多课程池聚合与自动退选替换冲突课。<br/>**成果**：AsukaBlog 长期稳定运行于 `asukayanami.top`；NENU 选课助手收获 4 Stars 与 B 站教程落地，具备扎实的工程实用性。<br/>**技术栈**：`Vue 3` `TypeScript` `Three.js / GLSL` `GSAP` `Spring Boot 4` `Flask` `Playwright` |

---

## 4. 文章列表页（`/articles` — `views/articles/ArticleListView.vue`）

- **3D 背景**：自动切换至 `TacticalDriftScene`（低干扰缓动星尘与精密空间网格）。
- **顶部专题筛选条**：
  - 使用 `GET /user/topics/stats`，每个专题标签显示真实篇数（例如 `ALL [24]`、`AI AGENT [06]`、`SPRING BOOT [08]`）；
  - 当前选中项显示 `--eva-amber` 底部高亮条 + 左侧方块光标；
  - 集成极简实时标题搜索框（防抖 300ms，复用后端 `title` 参数）；
  - 筛选切换时使用 `gsap/Flip` 做平滑列表重排动画。
- **蓝图/战术刻度尺时间轴**：
  - 左侧纵向 `1px solid var(--border-strong)` 标尺，按 `YYYY // MM` 分组打刻度；
  - 每条文章卡片内嵌紧凑版 `<TacticalCover>`（`180 × 112`）、编号 `LOG-0XX`、专题 Tag、标题（点击时动态设置 `view-transition-name: article-title`）、摘要与更新时间。
- **自研分页器（`TacticalPagination.vue`）**：
  - 彻底移除 `el-pagination`，实现键盘友好、切角样式的分页组件，前台彻底剥离 Element Plus。

---

## 5. 文章详情页（`/articles/:id` — `views/articles/ArticleDetailView.vue`）

> **原则：阅读至上，零视觉干扰。**

- **3D 背景**：切换至 `SubtleGridScene`（静止/极低频微粒暗纹，鼠标静止 2s 后自动冻结帧）。
- **顶部阅读同步进度条（`ReadingProgress.vue`）**：
  - 紧贴导航栏底部的 `2px` 进度条（`--grad-progress` 红→橙→金渐变），最右侧附微型等宽同步百分比（如 `SYNC 64%`）。
- **文章头图区**：
  - 返回按钮 `← ARCHIVE` + 专题标签 + 大号宋体 H1（承接 `view-transition-name: article-title`）+ 摘要 + 元数据条（发布日期 / 更新日期 / 预估阅读时长，按正文纯文本字数 `÷ 350 字/分钟` 计算）。
- **正文排版（`styles/prose.css`）**：
  - 最佳阅读宽度 `max-width: 68ch`（桌面外框 `820px`），字号 `16.5px`，行高 `1.88`；
  - `h2` / `h3` 左侧自动前缀等宽红色符号 `§` 与锚点复制交互；
  - 引用块 `blockquote` 左侧 `3px solid var(--eva-orange)` + `--eva-orange-soft` 微底纹；
  - KaTeX 数学公式保持完整兼容，横溢时支持横向平滑滚动；
  - 表格圆角清零，使用精密 1px 网格线 + 表头等宽字体。
- **代码块增强（`useCodeHighlight.ts` + Shiki 懒加载）**：
  - 文章挂载后异步扫描 `.article-body pre > code`，按需动态 `import('shiki')` 高亮（支持 `java / python / ts / js / vue / bash / sql / json / yaml / glsl / cpp` 等常用语言），自动跟随 Dark（`vitesse-dark` 或 `github-dark-default`）与 Light（`github-light`）双主题；
  - 自动注入顶部工业代码栏：左侧语言标签 + 右侧「复制代码」按钮（点击反馈绿色 `COPIED ✓`）。
- **目录导轨（`TocRail.vue`，取代原可拖拽浮窗）**：
  - 桌面宽屏（`≥ 1180px`）：文章右侧 `position: sticky; top: 96px; width: 240px;` 固定导轨，左侧纵向刻度线，当前阅读章节指示滑块用 `--eva-amber` 平滑移动。
  - 窄屏 / 移动端：右下角悬浮切角按钮 `INDEX`，点击滑出底部抽屉目录。

---

## 6. 关于我与简历页（`/about` — `views/about/AboutView.vue`）

面向 HR 和面试官快速完成“背景背调”：
1. **身份档案头（Profile Dossier）**：
   - 头像（切角装甲框 + 在线翠绿指示灯）+ 昵称 **Asuka** + **东北师范大学 · 智能科学与技术（2025 级）**
   - 硬核标签：`GPA 3.55 (专业 7/60)` · `第十七届蓝桥杯 C/C++ 吉林赛区二等奖` · `CET-4` · `国科立项核心成员`
   - 定位简介（求职版，脱敏）：专注 **AI Agent 系统架构（LangGraph / 插件化内核 / 上下文工程）** 与 **全栈工程落地（Spring Boot / FastAPI / Vue 3 / React / Three.js）**，具备从算法原型、高并发网关到 Docker/Nginx 生产部署的端到端交付能力。
2. **分层技能矩阵（严禁使用虚假的“90% 进度条”！）**：
   - **AI Agent & LLM**：LangGraph 图工作流编排、Cordis 插件依赖注入与热重载、上下文压缩与渐进式 Skills、Human-in-the-loop 审批沙箱、SSE 流式协议、DeepSeek / 通义千问 / Ollama 多模型路由
   - **后端与中间件**：Java 17 / Spring Boot 4、Python 3.13 / FastAPI / SQLAlchemy / Flask、MyBatis-Plus、MySQL（`SELECT ... FOR UPDATE` 行锁事务与索引优化）、Redis（版本号缓存与令牌管理）、Sa-Token / JWT、阿里云 OSS
   - **前端与 AI 辅助可视化**：Vue 3 / TypeScript / Vite、Three.js / WebGL / GLSL Shader、GSAP / Lenis 动效编排、AI-Native 复杂前端构建与架构验收
   - **算法与运维**：C/C++、JNI 跨语言集成、K-means / A* / TSP、Docker Compose、Nginx、Certbot HTTPS、Git / Linux
3. **成长与工程时间轴（倒序）**：
   - `2026.11 – 2026.12` · **R-agent 通用 Agent 内核**：独立完成 LangGraph × Cordis 15 插件架构、回合边界热切换、批量原子工具与 AST 自改图能力。
   - `2026.10 – 2026.11` · **AI PR Review 后端 & History Atlas 3D**：团队协作负责 Spring Boot 4 + 两阶段评审 Agent 后端核心与联调；通过 AI 辅助工程（Vibe Coding）落地 Three.js + 真实 DEM 高程三维历史沙盘。
   - `2026.08 – 2026.10` · **ARC-Bench / 开源生态 & 线上部署**：开源 `learn-cordis4py`、`learn-langgraph`、`nenu-course-assistant`；负责校园设备管理平台后端与线上部署，并上线 `AsukaBlog`。
   - `2026.06 – 2026.08` · **国科立项 · AgriCoopPath**：核心参与无人机与无人车异构协同路径规划系统（C++ 算法 + JNI + 前后端可视化）。
   - `2025.09 – 至今` · **东北师范大学 · 智能科学与技术**：GPA 3.55（7/60），算法与程序设计实践 99 分，获第十七届蓝桥杯 C/C++ 省级二等奖。
4. **简历下载与联系方式（`#resume`）**：
   - 邮箱：`VITE_CONTACT_EMAIL`（默认 `3184311912@qq.com`，一键复制）
   - GitHub：`https://github.com/Asukayanamii`
   - 微信：展示 `/img/wx.png`（卡片内清晰展示）
   - 简历按钮：指向 `/resume.pdf`；**安全提醒**：需由本人将 `D:\project\简历\简历.pdf` 删去手机号并更新最新项目经历后，放置为 `frontend/public/resume.pdf`（代码里做 HEAD 探测或优雅降级，如果文件暂未放置则提示“联系邮箱获取最新简历”而不报 404）。

---

## 7. SEO 与社交卡片（`@unhead/vue`）

- 路由切换自动更新 `document.title`（如 `R-agent 架构设计 | Asuka // UNIT-02`）与 `<meta name="description">`。
- 制作一张静态高颜值 `frontend/public/og-cover.png`（1200×630，黑曜底 + 二号机红橙几何 + 姓名与全栈/AI Agent 定位），在 `index.html` 写入 `og:title`、`og:description`、`og:image`，确保简历链接贴进微信/飞书/Boss直聘时自带高级预览卡片！
