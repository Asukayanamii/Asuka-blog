export interface SkillGroup {
  code: string
  name: string
  items: string[]
}

export interface TimelineEntry {
  period: string
  tag: string
  title: string
  detail: string
}

export const PROFILE = {
  name: 'Asuka',
  handle: 'Asukayanami',
  unitCode: 'UNIT-02 // NENU-IST-2025',
  roleTitle: '全栈开发 × AI Agent 工程师',
  school: '东北师范大学 · 智能科学与技术（2025 级本科）',
  email: import.meta.env.VITE_CONTACT_EMAIL || '3184311912@qq.com',
  github: import.meta.env.VITE_CONTACT_GITHUB || 'https://github.com/Asukayanamii',
  summary:
    '专注可扩展 AI Agent 内核（LangGraph / Cordis 插件架构 / 上下文工程）与全栈系统落地（Spring Boot 4 / FastAPI / Vue 3 / TypeScript / Three.js），具备从底层算法、后端架构到 AI 辅助复杂前端与容器化部署的完整交付能力。',
  credentials: [
    { label: '核心方向', value: '全栈 + AI Agent' },
    { label: '学业排名', value: 'GPA 3.55 · 7 / 60' },
    { label: '算法竞赛', value: '蓝桥杯省二等奖' },
    { label: '科研实践', value: '国科立项核心成员' },
  ],
  highlights: [
    '算法与程序设计实践 99 分、Python 程序设计 94 分，通过大学英语四级（CET-4）',
    '第十七届蓝桥杯大赛 C/C++ 程序设计吉林赛区二等奖',
    '独立设计并开源 R-agent（LangGraph × Cordis 15 插件通用智能体内核）与 learn-cordis4py',
    '具备团队协作大型后端架构经验（Spring Boot 4 / FastAPI / MySQL 行锁 / Redis / Sa-Token）与 AI 辅助复杂前端交付能力',
  ],
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    code: 'SKL-01',
    name: 'AI Agent & 大模型工程',
    items: [
      'LangGraph 图工作流',
      'Cordis 插件依赖注入与热重载',
      '上下文压缩（三段式无损视图）',
      '渐进式 Skills 系统',
      'Human-in-the-loop 审批沙箱',
      'AST 静态预检与熔断',
      'SSE 流式事件协议',
      'DeepSeek / 通义千问 / Ollama 接入',
    ],
  },
  {
    code: 'SKL-02',
    name: '后端架构与数据层',
    items: [
      'Java 17 / Spring Boot 4',
      'Python 3.13 / FastAPI / Flask',
      'MyBatis / MyBatis-Plus / SQLAlchemy',
      'MySQL 事务与行锁防超借',
      'Redis 版本号缓存与令牌管理',
      'Sa-Token / JWT 鉴权',
      'OpenAPI / Swagger 契约设计',
      '阿里云 OSS / SMTP 集成',
    ],
  },
  {
    code: 'SKL-03',
    name: '现代前端与 3D 可视化',
    items: [
      'Vue 3 / TypeScript / Vite',
      'Three.js / WebGL / GLSL Shader',
      'GSAP / ScrollTrigger / Lenis',
      'AI-Native / Vibe Coding 工程架构验收',
      'KaTeX / Markdown 渲染管线',
      '响应式设计 & 无障碍与降级优化',
    ],
  },
  {
    code: 'SKL-04',
    name: '算法基础与容器部署',
    items: [
      'C / C++（蓝桥杯省二）',
      'JNI 跨语言集成',
      'K-means / A* / TSP 协同调度',
      'Docker Compose / Nginx / Certbot HTTPS',
      'Playwright 自动化与端到端联调',
      'Git / Linux / Pytest / Vitest',
    ],
  },
]

export const TIMELINE: TimelineEntry[] = [
  {
    period: '2026.11 — 2026.12',
    tag: 'AGENT KERNEL',
    title: 'R-agent 通用智能体内核 & AsukaBlog 3D 重构',
    detail:
      '完成 LangGraph × Cordis 15 内置插件、回合边界原子热切换、批量原子工具与 AST 自改图能力；以 EVA-02 Three.js 架构全面重构个人博客。',
  },
  {
    period: '2026.10 — 2026.11',
    tag: 'BACKEND & 3D',
    title: 'AI PR Review 后端架构 & History Atlas 三维沙盘',
    detail:
      '团队协作负责 Spring Boot 4 + 两阶段评审 Agent 后端核心与 8/8 联调验收；采用 AI 辅助工程工作流交付基于真实 DEM 高程数据的 Three.js 历史沙盘。',
  },
  {
    period: '2026.08 — 2026.10',
    tag: 'OPEN SOURCE',
    title: '开源 Agent 生态沉淀 & 线上业务部署',
    detail:
      '开源 learn-cordis4py（3★）、learn-langgraph、nenu-course-assistant（4★）及 ARC-Bench 评测套件；负责校园设备管理平台后端并稳定部署上线。',
  },
  {
    period: '2026.06 — 2026.08',
    tag: 'RESEARCH',
    title: '中央高校本科生科研立项（国科）· AgriCoopPath',
    detail:
      '核心参与低空经济多智能体协同智慧农业路径规划系统，打通 C++ 核心算法、JNI 封装与三层坐标系前后端可视化闭环。',
  },
  {
    period: '2025.09 — 至今',
    tag: 'EDUCATION',
    title: '东北师范大学 · 智能科学与技术',
    detail:
      '均绩 3.55（专业排名 7/60），算法与程序设计实践 99 分，获第十七届蓝桥杯 C/C++ 程序设计吉林赛区二等奖。',
  },
]
