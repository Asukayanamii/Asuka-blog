# AsukaBlog · UNIT-02 3D 技术博客与作品集

基于 **Vue 3 + TypeScript + 原生 Three.js (GLSL) + Spring Boot 4** 的个人技术博客与求职作品集系统。前台采用 EVA 明日香二号机（`UNIT-02 // TACTICAL EDITORIAL`）双主题工业美学与单 WebGL 上下文 3D 交互体验；管理端保留完整的文章、专题与一键 HTML 刷新维护能力。

在线站点：[asukayanami.top](https://asukayanami.top/)

## 核心亮点

- **原生 Three.js + 自定义 GLSL 3D 渲染管线**：全站单一 WebGL 上下文状态机（`Unit02CoreScene` / `TacticalDriftScene` / `SubtleGridScene`）；首页展示菲涅尔红橙核心晶体、精确八边形 SDF A.T. Field 力场环与 4200 GPU 粒子，随滚动在顶点着色器中实时解构重组为由真实后端文章驱动的 **3D 知识星阵**（`InstancedMesh` 射线拾取 + 45° SVG HUD 牵引线 + 相机推进跳转）。
- **确定性离屏生成式封面**：基于单离屏 WebGL 着色器（Domain-Warped 等高线 + 八边形印记）按文章 ID 实时显影唯一封面并缓存，彻底解决无封面字段时的视觉重复问题，无 WebGL 时无缝降级至确定性 SVG。
- **4 档 GPU 自动降级与极致性能**：集成 `detect-gpu` 自动分级（支持 `?glTier=0..3` 与 `?perf=1` 遥测调试），`vendor-gl` 与 `shiki/core` 细粒度按需异步加载，Element Plus 严格隔离至管理端按需解析，前台首屏同步 JS 仅约 **105 KB gzip**。
- **MAGI Dark / NERV Dossier Light 双主题**：默认黑曜战术夜视模式，支持基于 View Transitions API 的八边形脉冲换肤与 3D 材质实时色值联动。
- **长文阅读与求职作品集**：文章详情采用 `prose.css` + Shiki 双主题按需代码高亮 + 一键复制 + Sticky 刻度目录导轨 + 顶部同步率进度条；内置 `/projects` 精选作品集与 `/about` 履历/技能/脱敏简历页。
- **零表结构改动的后端增强**：新增 `GET /user/topics/stats`（单 SQL 消除首页 N+1 查询）与 `GET /user/articles/graph`（`CHAR_LENGTH(content_md)` 轻量节点输出）；保留 JWT 鉴权、前端 KaTeX 渲染与 Docker/Nginx 生产部署。

## 技术栈

| 前端前台 | 前端管理端 | 后端 | 部署 |
| --- | --- | --- | --- |
| Vue 3、TypeScript、Vite 8、Vue Router | Vue 3、Element Plus（按需隔离） | Spring Boot 4、MyBatis、PageHelper | Docker Compose、Nginx、MySQL 8 |
| Three.js、GLSL、postprocessing、GSAP、Lenis、Shiki、detect-gpu | md-editor-v3、markdown-it、KaTeX | JWT、BCrypt、Swagger | Eclipse Temurin 21 JRE |

## 项目结构

```text
AsukaBlog/
├── frontend/                         # Vue 前端
│   ├── public/                       # Hero、头像和静态资源
│   └── src/
│       ├── composables/              # 接口与主题状态
│       ├── router/                   # 前台、后台路由和鉴权守卫
│       ├── views/articles/           # 文章列表、详情与目录浮窗
│       ├── views/homepage/           # 首页
│       └── views/admin/              # 登录、控制台、文章和专题管理
├── backend/                          # Spring Boot 后端
│   └── src/main/
│       ├── java/com/asuka/backend/   # controller、service、mapper、JWT
│       └── resources/                # MyBatis Mapper 与应用配置
└── deploy/                           # Docker、Nginx、数据库初始化和构建脚本
```

## 本地开发

前置条件：JDK 17+、Maven、Node.js 20+、MySQL 8。

1. 创建开发配置并填写本地数据库密码：

```bash
cp backend/src/main/resources/application-dev.yml.example backend/src/main/resources/application-dev.yml
```

2. 初始化数据库：

```bash
mysql -u root -p < deploy/sql/init.sql
```

3. 启动后端：

```bash
cd backend
mvn spring-boot:run
```

4. 在另一个终端启动前端：

```bash
cd frontend
npm install
npm run dev
```

前端默认地址为 `http://localhost:5173`，Vite 会把 `/api` 代理到 `http://localhost:8080`。Swagger UI 为 `http://localhost:8080/swagger-ui.html`。

## Docker 部署

前置条件：Docker Engine 与 Docker Compose Plugin。

1. 准备不提交到仓库的生产配置：

```bash
cp deploy/.env.example deploy/.env
cp deploy/application-prod.yml.example deploy/application-prod.yml
```

编辑 `deploy/.env` 中的 `MYSQL_ROOT_PASSWORD`，并在 `deploy/application-prod.yml` 设置高强度的 `admin-secret-key`。生产配置中的数据库密码通过 `${MYSQL_ROOT_PASSWORD}` 从容器环境读取。

2. 构建前后端产物：

```bash
cd deploy
chmod +x build.sh
./build.sh
```

3. 启动服务：

```bash
docker compose up -d
docker compose ps
```

站点通过 `http://服务器地址` 访问。MySQL 暴露在 `3306`，后端暴露在 `8080`，便于维护和访问 Swagger；公网部署时请按需在防火墙或 Compose 文件中限制这两个端口。

停止服务但保留数据库数据：

```bash
docker compose down
```

删除数据库卷会清空所有文章、专题与管理员数据：

```bash
docker compose down -v
```

## 默认管理员

数据库初始化脚本会创建以下账号。首次部署后应及时修改密码。

| 用户名 | 密码 |
| --- | --- |
| `admin` | `admin123` |

## 接口

前端请求使用 `/api` 前缀，Nginx 或 Vite 会转发到后端；下表展示后端实际路径。

| 范围 | 方法 | 路径 | 说明 |
| --- | --- | --- | --- |
| 公开 | GET | `/user/topics/list` | 专题列表 |
| 公开 | GET | `/user/articles/list` | 分页文章列表，可传 `pageNum`、`pageSize`、`topicId`、`title` |
| 公开 | GET | `/user/articles/detail?id={id}` | 文章详情与 HTML 内容 |
| 管理 | POST | `/admin/login` | 管理员登录，返回 JWT |
| 管理 | GET/POST/PUT/DELETE | `/admin/articles/**` | 文章管理（新增/更新接口直接接收前端渲染的 HTML） |
| 管理 | GET | `/admin/articles/markdown` | 获取全部文章 Markdown 原文，供一键刷新渲染 |
| 管理 | PUT | `/admin/articles/{id}/html` | 仅更新文章 HTML 渲染产物 |
| 管理 | GET/POST/PUT/DELETE | `/admin/topics/**` | 专题管理 |

## 验证

前端生产构建：

```bash
cd frontend
npm run build
```

后端测试：

```bash
cd backend
./mvnw test
```

Windows 可使用 `mvnw.cmd test`。

## License

MIT
