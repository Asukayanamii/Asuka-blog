import type { ProjectItem } from '@/types/project'

export const PROJECTS: ProjectItem[] = [
  {
    id: 'r-agent',
    code: 'PRJ-01',
    name: 'R-agent 通用 LLM Agent 内核与插件化图引擎',
    subtitle: 'LangGraph 执行图 × Cordis 装配图分离架构，15 个内置插件热插拔与 Agent 自改图',
    category: 'agent',
    role: '独立开发',
    period: '2026.09 — 2026.12',
    featured: true,
    badge: '核心代表作',
    problem:
      '传统 Agent 框架状态机与工具强耦合，难以按工作区动态热插拔扩展；长会话极易触发上下文爆窗，多文件读写串行往返耗时高。',
    solution:
      '构建 LangGraph 执行图 × Cordis 装配图分离架构，以 5 锚点固定骨架 + 回合边界原子换图实现 15 个同级插件热重载；实现批量原子工具（read_many / edit_many）与 asyncio 并行调度、头+摘要+尾三段式无损上下文压缩、AST 静态预检 Agent 自改图与 3 次连炸自动熔断、工作区沙箱与 interrupt/resume 人工审批。',
    impact:
      '85+ 次提交独立落地 Web + PyInstaller 桌面双端调试平台，并沉淀出开源 Python Cordis 复刻（3 Stars）与 ARC-Bench 竞赛端到端回归评测套件（覆盖卡流恢复与进程树回收）。',
    highlights: [
      '执行图 × 装配图分离：Cordis 内核提供依赖注入、provides/requires 契约校验与可逆生命周期卸载',
      '回合边界热切换：正在运行的回合不受影响，下一回合原子启用新装配图，节点连炸 3 次自动熔断摘出',
      '低往返原子工具与无损压缩：edit 工具回传行级结构化 diff 不占上下文，0.8 窗口触发三段式视图压缩',
      '配套开源生态：learn-cordis4py（3★）+ learn-langgraph 十节课 + arcbench-agent 比赛工程套件',
    ],
    techStack: ['Python 3.13', 'LangGraph', 'Cordis DI', 'FastAPI SSE', 'asyncio', 'SQLite Checkpointer', 'AST 预检'],
    githubUrl: 'https://github.com/Asukayanamii/R-agent',
    extraLinks: [
      { label: 'learn-cordis4py (3★)', url: 'https://github.com/Asukayanamii/learn-cordis4py' },
      { label: 'arcbench-agent', url: 'https://github.com/Asukayanamii/arcbench-agent' },
    ],
    coverSeed: 201,
  },
  {
    id: 'ai-pr-review',
    code: 'PRJ-02',
    name: 'AI PR Review 智能代码评审平台',
    subtitle: 'Spring Boot 4 + 两阶段异步评审 Agent 后端引擎与全链路联调',
    category: 'agent',
    role: '后端负责人（团队协作）',
    period: '2026.10 — 2026.11',
    featured: true,
    badge: '团队协作 · 后端负责',
    problem:
      '人工 Code Review 耗时且容易遗漏跨文件隐患；直接把 diff 喂给大模型缺乏仓库上下文，极易产生幻觉行号与不可追溯结论。',
    solution:
      '与前端同学协作开发（本人负责全部 Spring Boot 4 后端与 AI 评审引擎，前端由同学基于 React 19 完成）。设计两阶段异步评审 Agent（只读工具循环拉取仓库上下文 → 重点文件识别 → 候选问题提取 → 证据与行号结构化校验）；落地 GitHub OAuth 绑定、用户级 Token、OpenAI/Anthropic 多模型热配置路由，以及 Sa-Token + Redis Refresh Token 鉴权与接口缓存。',
    impact:
      '沉淀完整接口契约与 26 个后端自动化用例，与前端完成 8/8 真实 GitHub + MySQL/Redis 全链路联调，输出可追溯评审报告与 Markdown 导出。',
    highlights: [
      '两阶段评审 Agent：只读工具循环按需拉取上下文，输出经证据与行号强校验，大幅降低误报幻觉',
      '多模型与租户偏好路由：管理员配置 OpenAI / Anthropic Provider，用户级密钥隔离与偏好模型切换',
      '安全与性能：Sa-Token opaque access-token + Redis refresh-token 双令牌体系与 P0 热点查询缓存',
      '工程化联调：支持 fake / mock provider 本地零成本回归，Docker Compose + Nginx 完整部署脚本',
    ],
    techStack: ['Spring Boot 4', 'Java 17', '两阶段 Agent', 'MyBatis-Plus', 'MySQL', 'Redis', 'Sa-Token', 'Docker'],
    repoNote: '团队协作私有仓库（托管于阿里云云效平台）',
    coverSeed: 202,
  },
  {
    id: 'agricooppath',
    code: 'PRJ-03',
    name: 'AgriCoopPath 低空经济多智能体协同路径规划系统',
    subtitle: '中央高校本科生科研立项（国科）：C++ 高性能调度算法 + JNI 跨语言封装 + 双端可视化',
    category: '3d-algo',
    role: '核心成员（国科立项）',
    period: '2026.06 — 2026.08',
    featured: true,
    badge: '国科立项',
    problem:
      '智慧农业中无人机与无人车异构协同调度计算密集，Web 后端直接运行图搜索性能不足；同时算法栅格坐标系与前端渲染强耦合。',
    solution:
      '底层以 C++ 实现 K-means 区域聚类、A* 障碍规避与 TSP 路径优化引擎，封装 JNI / Native 接口完成 Java（Spring Boot）与 C++ 内存数据转换，后续演进至 FastAPI + React 工作台；设计像素 / 逻辑 / 渲染三层坐标体系彻底解耦算法计算与前端演示。',
    impact:
      '打通「建图 → 聚类 → 任务分配 → 异构协同路径规划」全闭环，支持动态调节栅格粒度与多分辨率实时调度动画演示。',
    highlights: [
      '异构多智能体调度闭环：统一建模无人机与无人车协同作业任务，融合 K-means / A* / TSP 算法',
      '跨语言高性能调用：JNI 封装 C++ DLL 完成结构化数据转换与内存安全管理',
      '三层坐标解耦架构：像素 / 逻辑 / 渲染三层分离，兼容不同分辨率栅格地图平滑缩放',
    ],
    techStack: ['C++', 'JNI', 'Spring Boot', 'FastAPI', 'Vue 3', 'K-means / A* / TSP', 'MySQL'],
    githubUrl: 'https://github.com/Asukayanamii/AgriCoopPathManagement',
    extraLinks: [{ label: 'FastAPI v2 仓库', url: 'https://github.com/Asukayanamii/agricooppath-v2' }],
    coverSeed: 303,
  },
  {
    id: 'history-atlas',
    code: 'PRJ-04',
    name: 'History Atlas · 史境三维历史沙盘与 AI 学习图谱',
    subtitle: 'AI 辅助工程实践（Vibe Coding）：驱动 AI 高效交付 Three.js 真实 DEM 高程三维沙盘',
    category: '3d-algo',
    role: '架构主导 · AI 辅助工程实践',
    period: '2026.10 — 2026.11',
    featured: true,
    badge: 'AI-Assisted 3D',
    problem:
      '复杂三维地形沙盘涉及 DEM 高程网格、战役兵棋、朝堂微缩与 360° 环视等多子系统，传统纯手写前端迭代周期长、试错成本高。',
    solution:
      '采用 AI-Native / Vibe Coding 工程工作流主导需求拆解、场景契约定义与质量验收，驱动 AI 协作完成基于真实 Mapzen / Joerd DEM 高程数据与 Three.js 的三维历史沙盘，并将引擎层（dem / map / route / scene / vr360）与 UI 层通过显式事件契约解耦，重构迁入 Vue 3 + Vite + FastAPI 架构。',
    impact:
      '验证了用 AI 辅助高质量构建复杂前端系统的工程驾驭力：完整覆盖隋唐、五代十国、宋朝 3 时期 21 个历史事件与 5 种战场预设演进。',
    highlights: [
      'AI 辅助复杂前端实践：通过清晰的需求规格、场景契约文档与分阶段验收，用 AI 高效交付大型 3D 应用',
      '真实 DEM 地形沙盘：基于开源高程瓦片派生海陆、海岸与等高线网格，叠加行军路线与态势推演',
      '引擎与 UI 解耦重构：从零依赖离线版平滑重构为 ESM + Vue 3 + Vite 模块图，规划接入 Chroma RAG 答疑',
    ],
    techStack: ['AI-Assisted Eng', 'Three.js', 'Vue 3', 'Vite', 'DEM 高程数据', 'WebGL', 'FastAPI'],
    githubUrl: 'https://github.com/Asukayanamii/history-atlas',
    extraLinks: [{ label: '离线 3D 课件版', url: 'https://github.com/Asukayanamii/history-3D-course' }],
    coverSeed: 404,
  },
  {
    id: 'campus-equipment-mgr',
    code: 'PRJ-05',
    name: '校园设备借用与维修管理平台',
    subtitle: 'FastAPI + MySQL 行锁防超借 + Redis 版本号缓存的线上多角色管理系统',
    category: 'fullstack',
    role: '后端负责人（团队协作）',
    period: '2026.07 — 2026.08',
    featured: false,
    badge: '团队协作 · 线上运行',
    problem:
      '高校实验室设备借用在高峰期易并发超借，多角色（学生/管理员/维修员/超管）工单流转缺乏审计与缓存一致性保障。',
    solution:
      '与前端同学协作落地（本人负责 FastAPI 后端架构、数据一致性与线上运维）。借用申请在事务内使用 SELECT ... FOR UPDATE 锁定设备行并校验时间冲突；设备查询采用带版本号的 Redis 缓存（事务提交后递增版本号自动失效，Redis 不可用时自动回源 MySQL）；三端 JWT 独立密钥 + 阿里云 OSS 严格校验上传。',
    impact:
      '以 Docker Compose + Nginx + Certbot HTTPS 稳定运行于生产环境 asukayanami.top/mgr，完整支撑借用、审核、报修与工单审计闭环。',
    highlights: [
      '并发防超借：数据库事务内 SELECT ... FOR UPDATE 悲观行锁 + 时间段冲突校验',
      '版本号缓存策略：避免复杂缓存键批量清理，写事务提交即原子推进版本号，支持 Redis 故障自动降级',
      '安全与运维：三端独立 JWT 密钥、邮箱验证码 bcrypt 哈希 + SET NX 防刷、HTTPS 自动化容器部署',
    ],
    techStack: ['FastAPI', 'SQLAlchemy', 'MySQL 行锁', 'Redis 版本缓存', 'Aliyun OSS', 'JWT', 'Docker / Nginx'],
    githubUrl: 'https://github.com/Asukayanamii/campus-equipment-mgr',
    demoUrl: 'https://asukayanami.top/mgr',
    coverSeed: 505,
  },
  {
    id: 'asuka-blog-and-nenu',
    code: 'PRJ-06',
    name: 'AsukaBlog 3D 博客 & NENU 选课助手',
    subtitle: 'EVA-02 3D 全栈个人门户（线上运行）与开源实用校园工具（4 Stars）',
    category: 'fullstack',
    role: '独立开发',
    period: '2026.07 — 2026.12',
    featured: false,
    badge: '线上运行 · 4★',
    problem:
      '需要一个兼具极高前端视觉辨识度与稳定内容管理的个人技术门户；同时在校园选课中解决 Wisedu CAS 频繁掉线与冲突课程手动退选痛点。',
    solution:
      'AsukaBlog 采用 Vue 3 + TypeScript + 原生 Three.js GLSL + GSAP + Spring Boot 4 + MySQL 实现单 WebGL 上下文 3D 星阵、4 档 GPU 降级、前端 KaTeX 渲染与 JWT 后台；NENU 选课助手用 Flask + Playwright 实现 CAS 长期票根自动续期、4 课程池聚合筛选与自动解析退选冲突课。',
    impact:
      'AsukaBlog 长期线上运行于 asukayanami.top；NENU 选课助手收获 4 Stars 并配套 B 站使用教程，解决真实高频痛点。',
    highlights: [
      'AsukaBlog 前台：原生 Three.js + 自定义 GLSL 菲涅尔核心与八边形 A.T. 力场、单上下文多场景状态机、Shiki 懒加载高亮',
      'AsukaBlog 后端：Spring Boot 4 + MyBatis + JWT 鉴权、单 SQL 聚合消除 N+1、Docker Compose 一键部署',
      'NENU 选课助手：Playwright 获取 CASTGC 票根后自动关闭浏览器转由请求层静默续期，极低内存占用',
    ],
    techStack: ['Vue 3', 'TypeScript', 'Three.js / GLSL', 'Spring Boot 4', 'Flask', 'Playwright', 'Docker'],
    githubUrl: 'https://github.com/Asukayanamii/Asuka-blog',
    demoUrl: 'https://asukayanami.top/',
    extraLinks: [{ label: 'nenu-course-assistant (4★)', url: 'https://github.com/Asukayanamii/nenu-course-assistant' }],
    coverSeed: 606,
  },
]

export const FEATURED_PROJECTS = PROJECTS.filter((p) => p.featured)
