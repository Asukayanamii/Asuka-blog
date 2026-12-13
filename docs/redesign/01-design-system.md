# 01 · EVA 明日香视觉与设计系统（Design System Spec）

> **核心定位**：**「UNIT-02 // TACTICAL EDITORIAL」**  
> 融合 **EVA 明日香二号机（Unit-02）经典红橙金绿配色**、**庵野秀明/山下育人式 EVA 标题卡高对比排版** 与 **现代顶级独立工作室（Active Theory / Teenage Engineering）的极简克制与精密工业质感**。  
> **设计底线**：绝不做杂乱低质二次元贴图风；所有 HUD 元素必须承载真实信息（路由编号、文章统计、阅读进度、同步率/FPS），并确保高可读性与 WCAG AA 对比度。

---

## 1. 双主题色彩体系（Design Tokens）

默认主题为 **`dark`（MAGI Dark // 插入栓战术夜视模式）**，首次访问若 `localStorage.theme` 为空则默认进入 `dark`；用户可点击导航栏主题切换键，触发 **A.T. Field 八边形脉冲显影转场** 切换至 **`light`（NERV Dossier // 机密档案日间模式）**。

所有前台组件与管理端兼容层统一引用 `frontend/src/styles/tokens.css`：

```css
/* frontend/src/styles/tokens.css */

/* ==================== 1. 默认主题：MAGI DARK (Unit-02 Plug) ==================== */
:root,
html[data-theme='dark'] {
  color-scheme: dark;

  /* 空间层次背景（带极微暖黑调，避免死板纯黑 #000） */
  --bg-void: #0b090c;           /* 页面最底层宇宙/舱壁底色 */
  --bg-surface: #141016;        /* 常规卡片与面板底色 */
  --bg-elevated: #1d1720;       /* 悬停态、浮层、弹窗、下拉菜单 */
  --bg-glass: rgba(14, 11, 16, 0.76); /* 磨砂导航与 HUD 浮窗 */
  --bg-code: #0f0c12;           /* 代码块底色 */

  /* 明日香 / 二号机经典四色（严格分工） */
  --eva-red: #e62e2d;           /* 二号机装甲朱红：主 CTA、活跃描边、品牌主色 */
  --eva-red-deep: #b81d22;      /* 主按钮按压/深红渐变尾色 */
  --eva-red-soft: rgba(230, 46, 45, 0.14); /* 红色标签/提示底纹 */

  --eva-orange: #ff6b1a;        /* 明日香发色/测试服高光橙：链接悬停、光效、进度条 */
  --eva-orange-soft: rgba(255, 107, 26, 0.16);

  --eva-amber: #ffb020;         /* NERV HUD 警告琥珀金：关键数据、活跃目录、同步率读数 */
  --eva-amber-soft: rgba(255, 176, 32, 0.14);

  --eva-green: #38e58c;         /* 二号机光学传感器翠绿：仅用于 SYS:ONLINE 状态点与成功态 */
  --eva-green-soft: rgba(56, 229, 140, 0.12);

  /* 文字色（暖象牙白，保护长文阅读视力） */
  --ink-primary: #f4efea;       /* 主标题与正文 */
  --ink-secondary: #a89fa8;     /* 摘要、次级信息 */
  --ink-muted: #6e6570;         /* 时间戳、坐标、弱注释 */
  --ink-on-accent: #0b090c;     /* 亮橙/琥珀按钮上的高对比文字 */
  --ink-on-red: #fffaf5;        /* 朱红主按钮上的文字 */

  /* 精密工业分割线 */
  --border-hairline: rgba(244, 239, 234, 0.10);
  --border-strong: rgba(244, 239, 234, 0.22);
  --border-accent: rgba(230, 46, 45, 0.52);
  --border-amber: rgba(255, 176, 32, 0.42);

  /* 发光与阴影（极克制，避免廉价雾状霓虹） */
  --glow-red: 0 0 24px rgba(230, 46, 45, 0.28);
  --glow-orange: 0 0 20px rgba(255, 107, 26, 0.24);
  --shadow-panel: 0 12px 36px rgba(0, 0, 0, 0.45);

  /* 3D 场景联动色值（供 JS/Shader 通过 getComputedStyle 读取） */
  --gl-bg: #0b090c;
  --gl-core-primary: #e62e2d;
  --gl-core-hot: #ff6b1a;
  --gl-core-gold: #ffb020;
  --gl-sensor: #38e58c;
  --gl-grid: #3b1c22;

  /* 渐变 */
  --grad-unit02: linear-gradient(135deg, #e62e2d 0%, #ff6b1a 65%, #ffb020 100%);
  --grad-progress: linear-gradient(90deg, #e62e2d 0%, #ff6b1a 55%, #ffb020 100%);
}

/* ==================== 2. 日间主题：NERV DOSSIER (机密档案纸面) ==================== */
html[data-theme='light'] {
  color-scheme: light;

  --bg-void: #f3efea;           /* 工业暖灰白档案纸底 */
  --bg-surface: #faf8f5;        /* 卡片表面 */
  --bg-elevated: #ffffff;       /* 弹窗与高浮层 */
  --bg-glass: rgba(243, 239, 234, 0.84);
  --bg-code: #ece6de;

  --eva-red: #c91f25;           /* 高对比打印朱红（浅底对比度 > 5.5:1） */
  --eva-red-deep: #9e151a;
  --eva-red-soft: rgba(201, 31, 37, 0.09);

  --eva-orange: #d94e07;        /* 工业打印橙 */
  --eva-orange-soft: rgba(217, 78, 7, 0.10);

  --eva-amber: #a86700;         /* 深琥珀金，确保浅底清晰可读 */
  --eva-amber-soft: rgba(168, 103, 0, 0.10);

  --eva-green: #0d8a4e;         /* 深传感器绿 */
  --eva-green-soft: rgba(13, 138, 78, 0.10);

  --ink-primary: #161215;
  --ink-secondary: #524950;
  --ink-muted: #7d737c;
  --ink-on-accent: #ffffff;
  --ink-on-red: #ffffff;

  --border-hairline: rgba(22, 18, 21, 0.11);
  --border-strong: rgba(22, 18, 21, 0.24);
  --border-accent: rgba(201, 31, 37, 0.45);
  --border-amber: rgba(168, 103, 0, 0.36);

  --glow-red: 0 4px 18px rgba(201, 31, 37, 0.16);
  --glow-orange: 0 4px 16px rgba(217, 78, 7, 0.14);
  --shadow-panel: 0 10px 28px rgba(22, 18, 21, 0.08);

  --gl-bg: #f3efea;
  --gl-core-primary: #c91f25;
  --gl-core-hot: #e05206;
  --gl-core-gold: #cc8200;
  --gl-sensor: #0d8a4e;
  --gl-grid: #d4c9c2;

  --grad-unit02: linear-gradient(135deg, #c91f25 0%, #d94e07 70%, #cc8200 100%);
  --grad-progress: linear-gradient(90deg, #c91f25 0%, #d94e07 60%, #cc8200 100%);
}
```

### 色彩使用配比（60 / 30 / 10 法则）
- **70% 中性画布**：`--bg-void` + `--bg-surface` + `--ink-primary/secondary`（确保阅读舒适，不刺眼）
- **20% 二号机红橙**：`--eva-red` / `--eva-orange`（3D 核心、主按钮、卡片悬停边框、进度条、生成式封面）
- **8% 警告琥珀**：`--eva-amber`（活跃目录项、编号前缀、关键指标数值）
- **2% 传感器绿**：`--eva-green`（仅用于在线状态灯与成功反馈，绝不大面积铺色）

---

## 2. 字体与排版体系（Typography）

向经典 **EVA Matisse（高对比粗明朝）+ 工业窄体无衬线 + 遥测等宽** 致敬，同时保证中文加载速度：

| 角色 | CSS 变量 | 字体栈 | 典型用途 | 加载策略 |
| --- | --- | --- | --- | --- |
| **Display ZH（中文戏剧大标题）** | `--font-display-zh` | `'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', serif` | 首页 Hero 主标题、区块主标题、文章详情 H1 | 使用 `@fontsource/noto-serif-sc`（700/900）或按 unicode-range 子集化，配合 `letter-spacing: -0.02em` |
| **Display EN（工业窄体标识）** | `--font-display-en` | `'Oswald', 'DIN Condensed', 'Arial Narrow', sans-serif` | `UNIT-02`、`ARCHIVE`、`PROJECTS`、`SYNC 98.4%`、大号章节编号 | `@fontsource/oswald`（500/600/700，体积 < 25KB） |
| **Body（现代无衬线正文）** | `--font-body` | `'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif` | 文章正文、项目介绍、按钮、导航 | 系统字体优先 + 轻量 `@fontsource/noto-sans-sc`（400/500），零闪烁 |
| **Mono（遥测与代码）** | `--font-mono` | `'JetBrains Mono', 'Fira Code', ui-monospace, monospace` | 代码块、时间戳、坐标标签、技术栈 Tag、行号 | `@fontsource/jetbrains-mono`（400/500/600） |

### 字号与行高阶梯（响应式 `clamp`）
```css
:root {
  --text-hero: clamp(2.4rem, 5.2vw, 4.6rem);     /* lh 1.12, fw 900, ls -0.025em */
  --text-h1: clamp(1.85rem, 3.2vw, 2.75rem);     /* lh 1.22, fw 700 */
  --text-h2: clamp(1.35rem, 2.1vw, 1.75rem);     /* lh 1.32, fw 700 */
  --text-h3: clamp(1.08rem, 1.3vw, 1.25rem);     /* lh 1.4,  fw 600 */
  --text-body: 1rem;                              /* 16px, lh 1.8 */
  --text-prose: 1.03125rem;                       /* 16.5px, lh 1.88, max-width 68ch */
  --text-sm: 0.875rem;                            /* 14px */
  --text-xs: 0.75rem;                             /* 12px, mono metadata */
  --text-micro: 0.6875rem;                        /* 11px, uppercase tracking 0.14em */
}
```

### EVA 标题卡压缩修饰类（仅用于特定 Hero/章节大标题）
```css
.eva-title-condensed {
  font-family: var(--font-display-zh);
  font-weight: 900;
  letter-spacing: -0.03em;
  line-height: 1.14;
  font-feature-settings: "kern" 1;
}
```

---

## 3. 几何语法与工业组件规范（Structural Grammar）

### 3.1 45° 切角语言（Chamfer System）
摒弃常规的 `border-radius: 12px`，统一使用精准的 45° 切角（装甲板轮廓）：
```css
:root {
  --chamfer-sm: 6px;   /* 小标签、Tag、紧凑按钮 */
  --chamfer-md: 12px;  /* 主按钮、文章卡片、小型 HUD 面板 */
  --chamfer-lg: 18px;  /* 项目大卡、Hero 指标板、弹窗 */
}

/* 右上 + 左下切角（经典战术切角，通过 CSS clip-path 实现） */
.chamfer-md {
  clip-path: polygon(
    0 0,
    calc(100% - var(--chamfer-md)) 0,
    100% var(--chamfer-md),
    100% 100%,
    var(--chamfer-md) 100%,
    0 calc(100% - var(--chamfer-md))
  );
}
```
> **实现技巧**：使用 `clip-path` 时原生的 `border` 会被裁掉斜角线，因此封装通用容器 `<TacticalFrame chamfer="md" :accent="hover" />`：用外层 `1px padding` 载体背景充当边框色，内层同样 `clip-path` 填充 `--bg-surface`，即可得到**100% 锐利无锯齿的 1px 切角边框**！

### 3.2 精密定位角标（Corner Brackets）与真实元数据眉标（Eyebrow）
每个主要内容区块统一使用「眉标 + 编号 + 水平刻度线」结构：
```text
[■] SEC-02 // FEATURED PROJECTS ───────────────────────────── [ 04 MODULES ]
```
- 编号必须真实对应页面区块顺序（`SEC-01` 概览、`SEC-02` 知识星阵、`SEC-03` 代表作品、`SEC-04` 最新文章），绝不使用无意义的装饰乱码。

### 3.3 核心 UI 原子组件清单（`src/components/ui/`）
| 组件 | Props | 视觉规格 |
| --- | --- | --- |
| `TacticalButton.vue` | `variant: 'primary' \| 'secondary' \| 'ghost'`, `size: 'sm' \| 'md' \| 'lg'`, `to?`, `href?` | `primary`：朱红底 `--eva-red` + 切角 + 悬停扫描高光条向右滑过；`secondary`：1px `--border-strong` 线框，悬停变 `--eva-orange`；焦点态 2px `--eva-amber` 外框 |
| `TacticalFrame.vue` | `chamfer: 'sm' \| 'md' \| 'lg'`, `interactive?: boolean`, `code?: string` | 双层 `clip-path` 实现 1px 精密斜角边框；`interactive` 悬停时边框渐变为 `--eva-red` 且左上角 4px 信号灯亮起 |
| `SectionHeader.vue` | `index: string`, `kicker: string`, `title: string`, `meta?: string`, `actionTo?`, `actionLabel?` | 统一区块标题栏：左侧红橙竖条 + 等宽英文眉标 + 粗宋体中文标题 + 右侧操作链接 |
| `StatusBadge.vue` | `label: string`, `tone: 'online' \| 'red' \| 'amber' \| 'neutral'` | 等宽大写小标签，`online` 带缓慢呼吸的 6px 翠绿圆点（`prefers-reduced-motion` 下静态） |
| `TechTag.vue` | `label: string`, `active?: boolean` | 6px 微切角等宽标签，用于项目技术栈与专题筛选 |

---

## 4. 动效规范（Motion Language）

EVA 的动态气质是 **「机械精密 + 爆发力 + 干脆利落的收尾」**（像机甲锁定与电磁弹射，而不是软绵绵的果冻弹跳）：

```css
:root {
  --ease-snap: cubic-bezier(0.16, 1, 0.3, 1);       /* 快速启动 + 精准刹停（入场、面板展开） */
  --ease-tactical: cubic-bezier(0.65, 0, 0.35, 1); /* 机械切换（相机运镜、Tab 滑动） */
  --ease-linear: linear;                            /* 滚动绑定进度、扫描线 */

  --dur-micro: 150ms;   /* Hover 变色、边框亮起 */
  --dur-ui: 280ms;      /* 按钮光扫、下拉、抽屉 */
  --dur-reveal: 650ms;  /* 卡片裁切显影、SplitText 逐行入场 */
  --dur-scene: 1100ms;  /* 3D 相机飞入、大场景转场 */
}
```

### 4.1 关键编排动效（克制且聚焦）
1. **首屏入场序列（总时长 ≤ 1.1s，不阻塞可读性）**：
   - `0.00s`：3D Canvas 淡入，核心晶体已开始低速自转；背景极细网格线展开。
   - `0.15s`：顶部状态灯与导航出现。
   - `0.25s`：Hero 主标题通过 `clip-path: inset(0 0 100% 0)` → `inset(0 0 0% 0)` 逐行干脆显影（配合 GSAP `stagger: 0.08`）。
   - `0.55s`：副标题、按钮与履历指标栏淡入上移 `14px -> 0`。
2. **主题切换动效（MAGI Dark ⇄ NERV Dossier Light）**：
   - 使用 `document.startViewTransition`（以点击按钮为圆心）执行 **八边形 A.T. Field 扩散裁切动画**（`clip-path` 从小八边形瞬间扩张覆盖全屏，时长 `480ms`）；同时平滑插值 Three.js 场景材质的 `uThemeMix` uniform（`0.0 <-> 1.0`），3D 画面与 DOM 零撕裂同步换肤！
   - 不支持 View Transitions API 或 `prefers-reduced-motion` 时，直接切换 `data-theme`。
3. **滚动平滑与绑定**：
   - 全局由 `Lenis` 接管桌面端滚轮平滑（移动端保留原生惯性滚动，避免触控发黏），并同步 `gsap.ticker` 驱动 `ScrollTrigger.update()` 与 Three.js `Engine.render()`，确保全站 **单一 `requestAnimationFrame` 循环**。
4. **卡片入场与 FLIP 筛选**：
   - 首页作品卡片与文章卡片：ScrollTrigger 首次进入视口时做一次 `clip-path` 向上显影（`once: true`，回滚不反复闪烁）。
   - 文章列表专题筛选：使用 `gsap/Flip` 做平滑重排。
5. **路由切换**：
   - 文章列表点击卡片 → 文章详情页：若浏览器支持 View Transitions API，给文章标题绑定 `view-transition-name: article-title`，实现原生共享元素飞入；其余路由使用 `240ms` 轻微透明度 + 8px 位移过渡。

---

## 5. 间距、栅格与断点规范

```css
:root {
  --container-max: 1240px;
  --container-prose: 820px;
  --nav-height: 68px;
  --space-section: clamp(4.5rem, 8vw, 7.5rem);
  --gutter: clamp(1rem, 3vw, 2rem);
}
```

| 断点 | 宽度 | 布局适配策略 |
| --- | --- | --- |
| `xl` | `≥ 1280px` | 完整双栏 Hero（左文右 3D）、文章详情右侧固定目录导轨 `240px`、作品集 2 列非对称大卡 |
| `lg` | `1024px – 1279px` | 收窄间距，详情目录导轨缩为 `200px` |
| `md` | `768px – 1023px` | 首页 Hero 改为上下排布（3D 退为全屏柔和背景）；文章详情目录改为右下角浮动抽屉按钮；作品集单/双列自适应 |
| `sm` | `< 768px` | 顶部汉堡全屏战术菜单；关闭复杂 3D 拾取改为简化版星图按钮列表；Lenis 禁用以保持原生滑动 |

---

## 6. 无障碍与兼容性基线

- **对比度**：所有正文文字对比度 ≥ 7:1（Dark） / ≥ 6:1（Light），次级文字 ≥ 4.5:1。
- **键盘导航**：全站 `a`、`button`、`input` 拥有清晰的 `:focus-visible`（`2px solid var(--eva-amber)` + `3px offset`）；顶部隐藏「跳至正文 Skip to Content」链接。
- **动态减弱**：监听 `prefers-reduced-motion: reduce`，开启时跳过 GSAP 入场动画、禁用 Lenis、3D 核心与星阵保持静态优雅构图。
- **Element Plus 后台暗色映射**：在 `styles/admin-bridge.css` 中将 `--el-bg-color`、`--el-text-color-*`、`--el-border-color` 直接映射到上述 `--bg-*`、`--ink-*`、`--border-*`，彻底删掉原 `main.css` 中约 300 行重复冗长的 `html[data-theme='dark'] ...` 补丁！
