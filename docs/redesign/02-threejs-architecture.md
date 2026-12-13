# 02 · Three.js 3D 引擎、Shader 与降级架构规格

> **工程定位**：使用 **原生 Three.js (`0.187.x`) + 自定义 GLSL 着色器 + `postprocessing` (`6.39.x`)**，刻意不采用黑盒组件封装，将 `src/gl/` 打造为可独立阅读、可被技术面试官直接检阅的图形渲染子系统。

---

## 1. 架构总览：单 WebGL 上下文 + 场景状态机

全站仅在 `MainLayout.vue` 挂载**一个** `position: fixed; inset: 0; z-index: 0;` 的 `<canvas>`，路由切换时**绝不销毁或重建 `WebGLRenderer`**，而是由 `Engine` 单例切换内部轻量 `BaseScene` 并平滑过渡。

```mermaid
flowchart TB
  App["MainLayout.vue (fixed canvas + DOM router-view)"]
  Lenis["useLenis (single RAF master loop)"]
  GSAP["GSAP Ticker + ScrollTrigger"]
  Engine["gl/Engine.ts (Singleton Renderer & EffectComposer)"]

  Lenis --> GSAP
  GSAP -->|"tick(dt, elapsed)"| Engine
  App -->|"route change"| Engine
  App -->|"theme change (0/1)"| Engine

  Engine --> S1["Unit02CoreScene (首页 /)<br/>核心晶体 + A.T.八边形力场 + 知识星阵形变"]
  Engine --> S2["TacticalDriftScene (列表/作品/关于)<br/>低干扰漂浮红橙星尘 + 精密战术空间网格"]
  Engine --> S3["SubtleGridScene (文章详情 /articles/:id)<br/>近乎静止的纸面/舱壁微粒与暗格，保障阅读性能"]

  Cover["gl/cover/TacticalCoverRenderer.ts<br/>共享离屏 WebGL，按文章 id 生成确定性封面"]
```

### 1.1 代码组织与零 Vue 耦合
```text
frontend/src/gl/
├── Engine.ts                  # WebGLRenderer、ResizeObserver、Visibility 节能、Scene 路由切换、RAF 步进
├── types.ts                   # SceneId, GpuTier, GraphNode, HoverPayload, EngineCallbacks
├── BaseScene.ts               # 抽象场景基类（mount / update / resize / setTheme / setScroll / dispose）
├── scenes/
│   ├── Unit02CoreScene.ts     # 首页核心晶体 -> 知识星阵完整体验
│   ├── TacticalDriftScene.ts  # 归档/作品集/关于页柔和 3D 空间背景
│   └── SubtleGridScene.ts     # 文章详情页超轻量微粒背景（可随时冻结帧省电）
├── shaders/                   # 独立 .vert / .frag 文件（通过 vite-plugin-glsl 导入）
│   ├── common/
│   │   └── noise3d.glsl       # Simplex 3D Noise 公共库
│   ├── core.vert              # 核心晶体顶点置换（Simplex 噪声 + 鼠标涟漪 + 解构炸裂）
│   ├── core.frag              # 菲涅尔红橙辉光 + 内部能量纹理 + 主题日/夜混合
│   ├── particleMorph.vert     # 4000 粒子 GPU 三态插值（Core轨道 -> 知识星阵 -> 退场星尘）
│   ├── particleMorph.frag     # 圆形抗锯齿发光粒子 + 距离衰减
│   ├── atFieldRing.frag       # 八边形 A.T. Field 力场扫描脉冲着色器
│   └── coverTactical.frag     # 离屏文章封面生成器（流场等高线 + 八边形印记 + 坐标线）
├── cover/
│   └── TacticalCoverRenderer.ts # 单例离屏 Canvas + ImageBitmap 缓存池（避免多个 WebGL 上下文超限）
└── utils/
    ├── gpuTier.ts             # detect-gpu 封装 + prefers-reduced-motion + WebGL 可用性检测
    ├── constellationLayout.ts # 将真实 topics/articles 映射为 3D 球面斐波那契星团与轨道坐标
    └── math.ts                # seededRandom (mulberry32)、damp、lerp
```

---

## 2. `Engine.ts` 核心接口契约

```ts
// frontend/src/gl/types.ts
export type SceneId = 'home' | 'ambient' | 'reading'
export type QualityTier = 0 | 1 | 2 | 3 // 0=无WebGL/静态兜底, 1=低端移动端, 2=集显/常规, 3=独显高画质

export interface ArticleGraphNode {
  id: number
  title: string
  summary: string
  topicId: number
  topicName: string
  createTime: string
  wordCount?: number
}

export interface TopicStat {
  id: number
  topicName: string
  description: string
  articleCount: number
}

export interface StarHoverPayload {
  article: ArticleGraphNode
  screenX: number  // 投影后的视口 X（px），用于 2D SVG HUD 牵引线
  screenY: number  // 投影后的视口 Y（px）
}
```

### `Engine` 必须实现的关键机制
1. **懒加载隔离**：`Engine.ts` 及 `three`、`postprocessing` 通过动态 `import('@/gl/Engine')` 异步加载，**绝不阻塞首屏 HTML/CSS 渲染（LCP < 1.8s）**。
2. **单一 RAF 与节能暂停**：
   - 不在 `Engine` 内部自建独立 `requestAnimationFrame`；对外暴露 `tick(deltaSec: number, elapsedSec: number)`，由 `useLenis` / `gsap.ticker` 统一驱动。
   - 监听 `document.visibilitychange`：标签页不可见时立即暂停渲染。
   - 在 `reading`（文章详情页）场景下，鼠标静止超过 2 秒后降频至 15fps 或停止重绘，零风扇噪音。
   - 监听 `webglcontextlost` / `webglcontextrestored`：上下文丢失时安全切回 CSS 静态背景并尝试恢复。
3. **像素比上限**：
   - Tier 3：`Math.min(window.devicePixelRatio, 2)`
   - Tier 2：`Math.min(window.devicePixelRatio, 1.5)`
   - Tier 1：`1`
4. **后处理管线（`postprocessing`）**：
   - 仅在 **Tier 2 & Tier 3** 启用 `EffectComposer`，将以下效果合并到单一 `EffectPass`：
     - `BloomEffect`：`luminanceThreshold: 0.72`、`intensity: 0.65`（只让核心亮边与热点节点微光，绝不糊成一片）
     - `VignetteEffect`：极微弱暗角（`darkness: 0.35`，仅在 Dark 模式启用，Light 模式设为 `0.0`）
     - `NoiseEffect`：极细微胶片颗粒（`opacity: 0.035`），增加工业印刷/胶片质感
   - **Tier 1** 直接走原生 `renderer.render(scene, camera)`，省去 FBO 拷贝开销。

---

## 3. 首页签名场景：`Unit02CoreScene` 详细规格

### 3.1 几何体构成（4 层协同）

| 层级 | 3D 对象 | 顶点数/数量 | 视觉职责 |
| --- | --- | --- | --- |
| **Layer 1: 二号机核心棱镜** | `IcosahedronGeometry(1.35, 5)`（内层能量核）+ `IcosahedronGeometry(1.52, 1)`（外层锐利线框装甲 `WireframeGeometry`） | ~5k tris + 线框 | 呈现 EVA-02 晶体与多面体装甲感；内层运行 `core.vert/frag` 菲涅尔红橙热流；外层线框随鼠标轻微反向旋转 |
| **Layer 2: A.T. Field 八边形力场环** | 3 个同心 `RingGeometry` / 自定义 8 边形平面环（`radius: 2.1, 2.65, 3.25`） | 3 meshes | 正八边形力场几何！使用 `atFieldRing.frag` 渲染带脉冲扫频的橙金细线，滚动时沿 Z 轴逐层展开形成景深隧道 |
| **Layer 3: GPU 形态粒子流** | 单个 `THREE.Points` + `BufferGeometry`（属性：`aPosCore`、`aPosConstellation`、`aPosDrift`、`aColorMix`、`aSize`、`aSeed`） | Tier 3: `4500`<br/>Tier 2: `2500`<br/>Tier 1: `1000` | 零 CPU 循环！在 `particleMorph.vert` 中根据 `uScrollMorph (0→1)` 和 `uScrollExit (0→1)` 全 GPU 平滑形变 |
| **Layer 4: 真实文章星阵节点** | 单个 `THREE.InstancedMesh`（八面体晶体 `OctahedronGeometry(0.11, 0)`）+ `THREE.LineSegments`（同专题文章时间轨迹连线）+ 专题中心八边形标记环 | 等于真实文章数（约 10–200 个，极轻量） | **唯一参与 Raycaster 射线拾取的层**！当 `uScrollMorph > 0.45` 时由小放大显影，支持悬停高亮、实时 3D→2D 屏幕坐标投影、点击飞入跳转详情 |

### 3.2 关键 GLSL Uniforms 契约

```glsl
// 公共 Uniforms（由 Engine / Unit02CoreScene 每帧更新）
uniform float uTime;           // 累计时间（秒）
uniform float uThemeMix;       // 0.0 = MAGI Dark, 1.0 = NERV Dossier Light（GSAP 0.5s 平滑过渡）
uniform float uMorph;          // 0.0 = Hero 核心形态, 1.0 = 知识星阵形态（绑定 Act 2 ScrollTrigger）
uniform float uExit;           // 0.0 = 完整前景, 1.0 = 退场为弱化背景漂浮层（进入 Act 3 作品集）
uniform vec2  uPointer;        // 归一化鼠标坐标 [-1, 1]（已做阻尼平滑）
uniform float uPulse;          // 点击或主题切换瞬间的冲击波强度（1.0 -> 0.0 衰减）
uniform vec3  uColorRed;       // --gl-core-primary
uniform vec3  uColorOrange;    // --gl-core-hot
uniform vec3  uColorGold;      // --gl-core-gold
uniform vec3  uColorSensor;    // --gl-sensor
```

### 3.3 滚动叙事时间轴（ScrollTrigger 驱动状态机）

| 滚动区间 | `uMorph` | `uExit` | 相机位置 `(x, y, z)` | 视觉事件 |
| --- | --- | --- | --- | --- |
| **Act 1：Hero 首屏** (`0vh ~ 100vh`) | `0.0` | `0.0` | 桌面 `(-1.2, 0.1, 6.2)`（让核心偏右，给左侧大标题让出干净空间）<br/>移动 `(0, 0.4, 7.6)` | 核心缓缓自转，A.T. 八边形环微幅呼吸，鼠标移动触发平滑视差与核心边缘辉光增强 |
| **Act 2：星阵解构** (`100vh ~ 260vh`, Sticky) | `0.0 → 1.0` | `0.0` | 平滑移至 `(0, 0.3, 8.8)`，支持水平拖拽微调观察角度（阻尼限幅 ±35°） | 核心晶体沿法线炸裂淡出，4000 粒子在 GPU 中飞散重组成「专题星团」，真实文章晶体 (`InstancedMesh`) 逐个点亮并连出专题时间线；鼠标悬停文章星点触发 SVG 战术牵引线 + 浮出卡片；点击星点 → 相机 `0.65s` 推进聚焦 → 跳转 `/articles/:id` |
| **Act 3 & 4：作品集与文章区** (`> 260vh`) | `1.0` | `0.0 → 1.0` | 缓推至 `(0, -0.5, 11.5)` | 粒子与星阵退为低透明度（`0.22`）暗红微粒背景，彻底把注意力交给作品卡片与文章列表 |

### 3.4 真实数据到 3D 坐标的确定性映射（`constellationLayout.ts`）
- **无文章/接口失败兜底**：若后端尚未返回或文章数为 0，自动使用内置 5 个演示专题（`AI Agent`、`Spring Boot`、`Vue / 3D`、`系统架构`、`算法与竞赛`）的占位骨架，绝不出现空白画布。
- **专题星团中心**：设专题数为 $M$，第 $i$ 个专题中心用**黄金角螺旋（Fibonacci Sphere）**分布在半径 $R = 3.6$ 的椭球面上（压扁 Y 轴 `y *= 0.65`，适应 16:9 宽屏视野）。
- **文章轨道位置**：同一专题下按 `createTime` 排序，文章 $j$ 沿局部倾斜轨道环绕专题中心分布，半径 $r_j \in [0.55, 1.35]$；最新发布的 3 篇文章 `scale = 1.35` 且染 `--gl-core-gold` 琥珀高光，其余按时间梯度衰减至 `--gl-core-primary`。
- **3D → 2D HUD 牵引线**：悬停某文章实例时，调用 `worldPos.clone().project(camera)` 计算屏幕坐标 `(screenX, screenY)`，每帧通过回调通知 Vue 层的极简 `<StarTooltipOverlay />` 绘制一条 **45° 折线 SVG 标注线**指向文章摘要卡（零 DOM 重排，仅更新 SVG path 与 `transform: translate3d`）。

---

## 4. 离屏生成式封面渲染器（`TacticalCoverRenderer.ts`）

解决原博客所有文章共用一张 `hero-banner.jpeg` 的痛点，同时避免为每张卡片创建独立 WebGL Context（浏览器上限仅 8–16 个）：

1. **架构**：全局维护 **1 个** 离屏 `HTMLCanvasElement`（`640 × 360`）与 1 个 `WebGLRenderer`（或复用共享着色器程序），内置 `Map<string, string>`（`key = "${articleId}-${topicId}-${theme}"` → `ObjectURL` / `ImageBitmap`）内存缓存。
2. **视觉算法（`coverTactical.frag`）**：
   - 输入 `uSeed = hash(articleId)`、`uTopicHash = hash(topicId)`、`uThemeMix`；
   - 基于 2D Domain-Warped Simplex Noise 生成**精密红橙等高线地形**（致敬 EVA 战术作战地形图 + 作者自己的 3D 沙盘经历）；
   - 叠加一个偏移的**八边形 A.T. 线框印记**、十字准星与极细点阵网格；
   - 左上/右下由 DOM 层叠加上文章编号 `LOG-042` 与专题名，形成统一如杂志印刷的视觉封面。
3. **优雅降级**：如果浏览器不支持 WebGL（Tier 0），组件 `<TacticalCover>` 自动无缝退化为 **纯 SVG 确定性生成封面**（相同种子生成八边形 + 坐标网格 SVG），保证永不裂图！

---

## 5. 设备分级与降级矩阵（`gpuTier.ts`）

启动时并行检测 `WebGL2` 可用性、`prefers-reduced-motion` 和 `detect-gpu` 分级，自动落位：

| Tier | 判定条件 | 粒子数 | 后处理 Bloom | DPR 上限 | 封面方式 | 交互 |
| --- | --- | --- | --- | --- | --- | --- |
| **Tier 3（满血）** | 桌面独显 / Apple Silicon / `gpuTier >= 3` | 4,500 | 开启（Bloom + Noise + Vignette） | 2.0 | WebGL 生成 | 完整 3D + 拾取 + 视差 |
| **Tier 2（标准）** | 桌面集显 / 高端移动 / `gpuTier == 2` | 2,500 | 开启（轻量 Bloom） | 1.5 | WebGL 生成 | 完整 3D + 拾取 + 视差 |
| **Tier 1（节能）** | 中低端移动 / `gpuTier == 1` | 1,000 | 关闭 | 1.0 | WebGL 低清缓存或 SVG | 简化旋转 + 按钮跳转（关闭逐帧 Raycaster） |
| **Tier 0（兜底）** | 无 WebGL / `gpuTier == 0` / 用户强制节能 | 0（不加载 three） | 关闭 | — | 纯 SVG 生成 | 展示预渲染静态 EVA 战术矢量 SVG + 完整功能无损 |

> **调试后门（面试演示神技）**：支持 URL 参数 `?glTier=0|1|2|3` 和 `?perf=1`（右上角显示极简等宽遥测条：`FPS: 60 · TIER: 3 · DRAW: 6`），面试现场可一键向面试官演示自动降级机制与极低 Draw Call 优化！
