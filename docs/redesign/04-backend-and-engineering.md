# 04 · 后端增量接口、前端目录架构与工程化规范

> 本文件锁定**后端精确接口契约**、**前端目录结构**、**npm 依赖版本**与**构建/性能/质量基线**，确保后续执行零返工。

---

## 1. 后端轻量增量接口（零数据库表结构变更）

现有用户端控制器位于 `backend/src/main/java/com/asuka/backend/controller/user/`，前端代理前缀 `/api` 会重写去掉 `/api`。所有响应继续使用 `Result<T>` 包装。

### 1.1 接口一：`GET /user/topics/stats`（消除首页 N+1 查询）
- **目的**：一次 SQL 返回所有专题及对应文章总数，替代旧首页循环调用 `N` 次 `/user/articles/list`。
- **新增 VO**：`com.asuka.backend.pojo.vo.TopicStatVO`
  ```java
  @Data @Builder @NoArgsConstructor @AllArgsConstructor
  public class TopicStatVO {
      private Integer id;
      private String topicName;
      private String description;
      private Long articleCount;
  }
  ```
- **SQL（`TopicMapper.xml` 新增 `getAllWithCount`）**：
  ```xml
  <select id="getAllWithCount" resultType="com.asuka.backend.pojo.vo.TopicStatVO">
      SELECT t.id, t.topic_name, t.description, COUNT(a.id) AS article_count
      FROM blog_topic t
      LEFT JOIN blog_article a ON a.topic_id = t.id
      GROUP BY t.id, t.topic_name, t.description
      ORDER BY t.id ASC
  </select>
  ```
- **Controller**：`TopicController.java` 新增 `@GetMapping("/stats")` → `Result<List<TopicStatVO>>`。

### 1.2 接口二：`GET /user/articles/graph`（首页 3D 知识星阵专用轻量接口）
- **目的**：一次性返回全部文章的轻量化节点元数据（不含 `content_md` / `content_html` 大字段），并用 `CHAR_LENGTH(a.content_md)` 实时给出字数供前端估算阅读时长与节点权重。
- **新增 VO**：`com.asuka.backend.pojo.vo.ArticleGraphNodeVO`
  ```java
  @Data @Builder @NoArgsConstructor @AllArgsConstructor
  public class ArticleGraphNodeVO {
      private Integer id;
      private String title;
      private String summary;
      private Integer topicId;
      private String topicName;
      private LocalDateTime createTime;
      private LocalDateTime updateTime;
      private Integer wordCount;
  }
  ```
- **SQL（`ArticleMapper.xml` 新增 `selectGraphNodes`）**：
  ```xml
  <select id="selectGraphNodes" resultType="com.asuka.backend.pojo.vo.ArticleGraphNodeVO">
      SELECT a.id, a.title, a.summary, a.topic_id, t.topic_name,
             a.create_time, a.update_time,
             COALESCE(CHAR_LENGTH(a.content_md), 0) AS word_count
      FROM blog_article a
      LEFT JOIN blog_topic t ON a.topic_id = t.id
      ORDER BY a.create_time DESC
  </select>
  ```
- **Controller**：`ArticleController.java` 新增 `@GetMapping("/graph")` → `Result<List<ArticleGraphNodeVO>>`。

### 1.3 既有 VO 补全：`ArticleListVO` 增加 `topicId`
- `ArticleMapper.xml` 的 `pageQuery` 已经执行 `SELECT blog_article.*, blog_topic.topic_name`，但 `ArticleListVO` 之前漏映射了 `topicId`；补上 `private Integer topicId;` 即可零 SQL 成本支持 `<TacticalCover :topic-id="post.topicId" />`！
- **前端向后兼容策略**：在后端未更新时（如直接连旧线上 API 调试），前端 `useBlogData.ts` 对 `/user/topics/stats` 与 `/user/articles/graph` 做优雅回退（404 时降级调用现有 `/user/topics/list` 和 `/user/articles/list?pageNum=1&pageSize=100`），确保前后端可独立分步部署！

---

## 2. 前端依赖清单（基于当前 Node v24.13 / Vite 8 实测）

### 2.1 移除脏依赖
- **移除 `mysql2`**（当前误装在 `frontend/package.json` 的 `dependencies` 中，前端绝不该引入数据库驱动）。

### 2.2 新增运行时依赖
```json
{
  "three": "^0.187.0",
  "postprocessing": "^6.39.6",
  "gsap": "^3.15.1",
  "lenis": "^1.3.30",
  "shiki": "^4.6.1",
  "detect-gpu": "^5.0.70",
  "@unhead/vue": "^3.5.5",
  "@vueuse/core": "^15.1.0",
  "@fontsource/oswald": "^5.3.1",
  "@fontsource/jetbrains-mono": "^5.3.1"
}
```
> **关于中文字体包体积控制**：`@fontsource/noto-serif-sc` 和 `@fontsource/noto-sans-sc` 全量包较大，但 Vite 会按 CSS `unicode-range` 自动拆分上百个小 woff2 分片，浏览器只按页面实际出现的汉字按需加载（首屏仅加载约 60–120KB）；如需进一步极致控制 `dist/` 体积，优先用 Google Fonts / 国内 CDN（如 `fonts.loli.net` 或自托管常用字子集 woff2）+ `font-display: swap`，并在 P0 阶段实测选定最快方案。

### 2.3 新增开发依赖
```json
{
  "@types/three": "^0.187.0",
  "vite-plugin-glsl": "^1.6.4",
  "typescript": "^5.8.0",
  "vue-tsc": "^3.4.1",
  "unplugin-vue-components": "^32.1.0",
  "unplugin-auto-import": "^21.1.0",
  "eslint": "^10.17.0",
  "@vue/eslint-config-typescript": "^14.9.0",
  "prettier": "^3.10.2"
}
```
> 注：TypeScript 建议锁定 `^5.8.x` 或 `^5.9.x`（稳定且与 `vue-tsc` / `@vue/eslint-config-typescript` 完全兼容，暂不盲目升刚发布的 TS 7.0 避免插件生态踩坑）。

---

## 3. 前后台依赖隔离方案（砍掉前台 300KB+ 冗余包）

原 `frontend/src/main.js` 全局 `app.use(ElementPlus)` + `import 'element-plus/dist/index.css'`，且 `src/utils/request.js` 直接 `import { ElMessage } from 'element-plus'`，导致前台首屏被迫打包完整 Element Plus。

### 重构方案
1. **`main.ts` 移除全局 `ElementPlus` 与其 CSS**：
   - 使用 `unplugin-vue-components` + `ElementPlusResolver()` 自动按需导入，**仅在 `views/admin/**` 与 `LoginView.vue` 被路由懒加载时**才加载对应的 Element Plus 组件和样式。
2. **修复 `src/utils/request.ts`**：
   - 移除 `console.log(localStorage.getItem('loginUser'))`（消除生产环境泄露 token 日志的安全隐患！）；
   - 修复 `error.response?.status === 401` 空指针风险；
   - 401 提示改为触发轻量自定义事件或自研 `<TacticalToast>`，彻底切断前台请求层对 `element-plus` 的依赖。
3. **Vite 分包策略（`vite.config.ts`）**：
   ```ts
   build: {
     rollupOptions: {
       output: {
         manualChunks: {
           'vendor-vue': ['vue', 'vue-router', '@vueuse/core', '@unhead/vue'],
           'vendor-gl': ['three', 'postprocessing', 'detect-gpu'],
           'vendor-motion': ['gsap', 'lenis'],
           'vendor-markdown': ['markdown-it', 'katex', '@vscode/markdown-it-katex'],
         }
       }
     }
   }
   ```
   - `vendor-gl` 通过动态 `import('@/gl/Engine')` 按需加载；
   - `shiki` 仅在进入 `/articles/:id` 且正文包含 `<pre><code>` 时动态加载；
   - `md-editor-v3` 和 `element-plus` 仅在进入 `/admin/**` 或 `/login` 时加载。

---

## 4. 重构后的前端目标目录结构

```text
frontend/
├── index.html                     # 补全 lang="zh-CN"、防闪烁内联主题脚本、OG meta、#beian-container
├── tsconfig.json                  # allowJs: true（平滑兼容旧后台 js/vue），strict: true 应用于新 ts 代码
├── vite.config.ts                 # glsl() + ElementPlusResolver 按需 + manualChunks
├── eslint.config.ts               # ESLint flat config + Vue/TS 规则
├── .prettierrc.json
├── public/
│   ├── avatar.jpg
│   ├── favicon.svg / favicon.ico
│   ├── og-cover.png               # 新增：1200x630 EVA-02 社交分享封面
│   ├── resume.pdf                 # 用户放置脱敏版简历（可选，缺失时优雅降级）
│   └── img/wx.png
└── src/
    ├── main.ts
    ├── App.vue
    ├── types/
    │   ├── blog.ts                # ArticleListItem, ArticleDetail, TopicStat, ArticleGraphNode
    │   └── project.ts             # ProjectItem, ProjectCategory
    ├── styles/
    │   ├── tokens.css             # MAGI Dark + NERV Dossier Light 全量 Token
    │   ├── base.css               # Reset、Focus 样式、View Transition 八边形动画、切角工具类
    │   ├── typography.css         # 字体声明与排版类
    │   ├── prose.css              # 文章详情专用长文排版 + KaTeX + 代码块容器样式
    │   └── admin-bridge.css       # 将 --el-* 变量映射到 tokens.css（取代原 300 行暗色补丁）
    ├── data/
    │   ├── projects.ts            # 7 个精选真实项目完整数据
    │   └── profile.ts             # 个人信息、技能分层矩阵、经历时间轴
    ├── gl/                        # 纯 Three.js / GLSL 渲染子系统（零 Vue 依赖）
    │   ├── Engine.ts
    │   ├── BaseScene.ts
    │   ├── types.ts
    │   ├── scenes/
    │   │   ├── Unit02CoreScene.ts
    │   │   ├── TacticalDriftScene.ts
    │   │   └── SubtleGridScene.ts
    │   ├── shaders/
    │   │   ├── common/noise3d.glsl
    │   │   ├── core.vert / core.frag
    │   │   ├── particleMorph.vert / particleMorph.frag
    │   │   ├── atFieldRing.frag
    │   │   └── coverTactical.frag
    │   ├── cover/TacticalCoverRenderer.ts
    │   └── utils/{gpuTier,constellationLayout,math}.ts
    ├── composables/
    │   ├── useTheme.ts            # 默认 dark + View Transition 八边形脉冲切换
    │   ├── useEngine.ts           # 异步加载 gl/Engine、监听路由/主题/滚动并注入数据
    │   ├── useLenis.ts            # 桌面端平滑滚动 + 统一 GSAP Ticker / Engine 渲染循环
    │   ├── useViewTransition.ts   # 路由共享元素过渡工具
    │   ├── useCodeHighlight.ts    # Shiki 懒加载高亮 + 复制按钮注入
    │   ├── useBlogData.ts         # 封装文章、专题统计、星阵图接口（带降级回退）
    │   ├── useAdmin.js            # 保留（后台用）
    │   ├── useArticle.js          # 保留兼容或桥接至 useBlogData.ts
    │   └── useTopics.js           # 保留兼容或桥接至 useBlogData.ts
    ├── components/
    │   ├── layout/
    │   │   ├── SiteNav.vue
    │   │   ├── SiteFooter.vue
    │   │   └── TacticalToast.vue
    │   ├── ui/
    │   │   ├── TacticalButton.vue
    │   │   ├── TacticalFrame.vue
    │   │   ├── SectionHeader.vue
    │   │   ├── StatusBadge.vue
    │   │   ├── TechTag.vue
    │   │   └── TacticalModal.vue
    │   ├── gl/
    │   │   ├── BackgroundCanvas.vue   # 承载全局 fixed canvas + ?perf=1 遥测条 + Tier0 兜底
    │   │   └── StarTooltipOverlay.vue # 3D 星点悬停 2D SVG 45° 牵引线浮窗
    │   ├── article/
    │   │   ├── ArticleCard.vue
    │   │   ├── TacticalCover.vue      # WebGL 生成式封面 + SVG 兜底
    │   │   ├── TacticalPagination.vue
    │   │   ├── ReadingProgress.vue
    │   │   └── TocRail.vue
    │   └── project/
    │       └── ProjectCard.vue
    ├── views/
    │   ├── main/MainLayout.vue        # 前台主壳（挂 BackgroundCanvas + SiteNav + router-view + SiteFooter）
    │   ├── home/HomeView.vue
    │   ├── articles/
    │   │   ├── ArticleListView.vue
    │   │   └── ArticleDetailView.vue
    │   ├── projects/ProjectsView.vue  # 新增：作品集页
    │   ├── about/AboutView.vue        # 重写：求职档案与技能/经历/简历页
    │   └── admin/                     # 保持不动，确保所有后台 CRUD 正常
    ├── router/index.ts                # 新增 /projects 路由 + View Transition 钩子 + SEO meta
    └── utils/
        ├── request.ts                 # 修复 token 日志泄漏 & 解除 Element Plus 耦合
        └── markdown.js                # 保持不动（确保管理端一键刷新 HTML 规则完全一致）
```

---

## 5. 量化性能与质量验收门禁（写进简历的硬指标）

| 指标 | 目标基线 | 验证手段 |
| --- | --- | --- |
| **Lighthouse（移动端）** | Performance ≥ 90 / Accessibility ≥ 95 / Best Practices ≥ 95 / SEO = 100 | `lighthouse` / GitHub Actions Lighthouse CI |
| **首屏 LCP（4G，桌面端）** | < 1.8s（`vendor-gl` 异步加载，首屏主文案立刻可见） | Chrome DevTools Network / Performance |
| **前台首页首屏 JS（gzip，不含异步 GL 包）** | < 120 KB（旧版因全量 Element Plus 远超 400 KB） | `npm run build` 产物分析 |
| **渲染帧率** | 集显笔记本稳定 60 fps；中端移动自动降级后 ≥ 45 fps；文章详情页静止后 0 GPU 占用 | `?perf=1` 遥测条 + Chrome Frame Timing |
| **内存零泄漏** | 路由在首页 / 列表 / 详情 / 作品间反复切换 20 次，WebGL geometries/textures 数量不持续增长 | `renderer.info.memory` 断言 |
| **管理后台回归** | `/login`、文章新增/编辑/删除、一键刷新 HTML、专题 CRUD 100% 正常 | 本地启动后端或单元测试回归 |
| **代码检查** | `npm run type-check`、`npm run lint`、`npm run test:unit`、`npm run build` 全部退出码 0 | CI / 每次阶段结束强制执行 |
