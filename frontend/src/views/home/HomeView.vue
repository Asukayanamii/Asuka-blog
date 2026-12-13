<template>
  <div class="home-page" ref="homeRoot">
    <!-- ==================== ACT 1: HERO (100vh) ==================== -->
    <section class="hero-stage tactical-container">
      <div class="hero-copy">
        <div class="hero-status-row hero-reveal">
          <StatusBadge label="SYS:ONLINE · FULL-STACK & AI AGENT" tone="online" dot />
          <span class="unit-tag eva-mono">UNIT-02 // ASUKA</span>
        </div>

        <h1 class="hero-title eva-title-condensed">
          <span class="title-mask"><span class="title-line">构建可扩展的</span></span>
          <span class="title-mask">
            <span class="title-line accent">Agent 内核<span class="plain">与全栈系统</span></span>
          </span>
        </h1>

        <p class="hero-lead hero-reveal">
          {{ PROFILE.name }} · {{ PROFILE.school }}。<br />
          专注 <strong>LangGraph 插件化 Agent 架构</strong>、<strong>Spring Boot / FastAPI 后端工程</strong> 与 <strong>Three.js 3D 交互体验</strong>。
        </p>

        <div class="hero-actions hero-reveal">
          <TacticalButton to="/projects" size="lg">浏览代表作品 →</TacticalButton>
          <TacticalButton to="/articles" variant="secondary" size="lg">阅读技术日志</TacticalButton>
          <TacticalButton to="/about#resume" variant="ghost" size="lg">简历与履历 ↓</TacticalButton>
        </div>

        <dl class="hero-metrics hero-reveal">
          <div v-for="item in PROFILE.credentials" :key="item.label" class="metric-cell">
            <dt>{{ item.label }}</dt>
            <dd>{{ item.value }}</dd>
          </div>
        </dl>
      </div>

      <div class="hero-scroll-cue" aria-hidden="true">
        <span class="cue-label">SCROLL 01/04 · 展开知识星阵</span>
        <span class="cue-line"></span>
      </div>
    </section>

    <!-- ==================== ACT 2: STICKY 3D KNOWLEDGE MATRIX ==================== -->
    <section ref="matrixTrackRef" class="matrix-track" aria-label="3D 知识星阵交互区">
      <div class="matrix-sticky tactical-container">
        <div class="matrix-hud-top">
          <div class="matrix-kicker">
            <span class="dot-red"></span>
            <span>SEC-02 // KNOWLEDGE TOPOLOGY MATRIX</span>
          </div>
          <div class="matrix-controls">
            <span class="matrix-stat">
              NODES: <strong>{{ totalArticles }}</strong> · CLUSTERS: <strong>{{ topicStats.length }}</strong>
            </span>
            <button type="button" class="skip-matrix-btn chamfer-sm" @click="jumpToProjects">
              跳过 3D 直达作品集 ↓
            </button>
          </div>
        </div>

        <div class="matrix-center-hint">
          <p class="matrix-caption">
            移动指针悬停任意发光星点查看文章摘要，点击星点推进进入全文。
          </p>
        </div>

        <div class="matrix-hud-bottom">
          <div class="topic-filter-strip" role="group" aria-label="按专题聚焦星团">
            <TechTag
              label="ALL CLUSTERS"
              :count="totalArticles"
              clickable
              :active="selectedTopicId === null"
              @click="selectTopicCluster(null)"
            />
            <TechTag
              v-for="topic in topicStats"
              :key="topic.id"
              :label="topic.topicName"
              :count="topic.articleCount"
              clickable
              :active="selectedTopicId === topic.id"
              @click="selectTopicCluster(topic.id)"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== ACT 3: FEATURED PROJECTS ==================== -->
    <section id="featured-projects" ref="projectsSectionRef" class="home-section tactical-container">
      <SectionHeader
        index="SEC-03"
        kicker="FEATURED OPERATIONS"
        title="精选代表作品"
        subtitle="真实原创仓库与团队协作核心项目，涵盖 AI Agent 内核、Spring Boot / FastAPI 后端、C++ 多智能体算法与 Three.js 3D 沙盘。"
        meta="04 FEATURED / 06 TOTAL"
        action-to="/projects"
        action-label="查看全部 6 个项目"
      />

      <div class="projects-grid">
        <ProjectCard
          v-for="project in FEATURED_PROJECTS"
          :key="project.id"
          :project="project"
          class="reveal-card"
          @inspect="activeProject = $event"
        />
      </div>
    </section>

    <!-- ==================== ACT 4: RECENT ARTICLES ==================== -->
    <section id="recent-logs" class="home-section tactical-container">
      <SectionHeader
        index="SEC-04"
        kicker="FIELD LOGS"
        title="最新技术日志"
        subtitle="记录工程排坑、Agent 架构思考与前后端实战复盘；每篇封面由 WebGL 确定性着色器按文章 ID 实时显影。"
        :meta="`${totalArticles} RECORDS`"
        action-to="/articles"
        action-label="进入全部归档"
      />

      <div v-if="loadingPosts" class="logs-skeleton">
        <div v-for="n in 4" :key="n" class="skeleton-box chamfer-md"></div>
      </div>

      <div v-else-if="recentPosts.length > 0" class="articles-grid">
        <ArticleCard
          v-for="(post, idx) in recentPosts"
          :key="post.id"
          :article="post"
          :featured="idx === 0"
          class="reveal-card"
        />
      </div>

      <div v-else class="empty-logs chamfer-md">
        <p>当前未获取到文章数据（请确认后端服务已启动）。</p>
        <TacticalButton to="/projects" variant="secondary" size="sm">先浏览精选作品集 →</TacticalButton>
      </div>
    </section>

    <ProjectDetailModal :project="activeProject" @close="activeProject = null" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import TacticalButton from '@/components/ui/TacticalButton.vue'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import TechTag from '@/components/ui/TechTag.vue'
import ProjectCard from '@/components/project/ProjectCard.vue'
import ProjectDetailModal from '@/components/project/ProjectDetailModal.vue'
import ArticleCard from '@/components/article/ArticleCard.vue'
import { PROFILE } from '@/data/profile'
import { FEATURED_PROJECTS } from '@/data/projects'
import { useBlogData } from '@/composables/useBlogData'
import { focusHomeTopic, updateHomeGraphData, updateHomeScroll } from '@/composables/useEngine'
import { scrollToTarget } from '@/composables/useLenis'
import type { ArticleListItem } from '@/types/blog'
import type { ProjectItem } from '@/types/project'

gsap.registerPlugin(ScrollTrigger)

const { topicStats, graphNodes, fetchArticles, loadTopicStats, loadArticleGraph } = useBlogData()

const homeRoot = ref<HTMLElement | null>(null)
const matrixTrackRef = ref<HTMLElement | null>(null)
const projectsSectionRef = ref<HTMLElement | null>(null)

const recentPosts = ref<ArticleListItem[]>([])
const loadingPosts = ref(true)
const selectedTopicId = ref<number | null>(null)
const activeProject = ref<ProjectItem | null>(null)

const totalArticles = computed(() => {
  const fromStats = topicStats.value.reduce((acc, t) => acc + (t.articleCount || 0), 0)
  return Math.max(graphNodes.value.length, fromStats, recentPosts.value.length)
})

let gsapCtx: gsap.Context | null = null

function selectTopicCluster(topicId: number | null) {
  selectedTopicId.value = topicId
  focusHomeTopic(topicId)
}

function jumpToProjects() {
  scrollToTarget('#featured-projects', -84)
}

function setupScrollChoreography() {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  gsapCtx = gsap.context(() => {
    if (!reduced) {
      // Hero crisp mechanical entrance
      gsap.from('.title-line', {
        yPercent: 110,
        opacity: 0,
        duration: 0.72,
        stagger: 0.1,
        ease: 'power4.out',
        delay: 0.1,
      })
      gsap.from('.hero-reveal', {
        y: 18,
        opacity: 0,
        duration: 0.62,
        stagger: 0.08,
        ease: 'power3.out',
        delay: 0.28,
      })
    }

    // Act 2 & Act 3 decoupled progress refs ensure clean bidirectional scroll sync
    let morphProgress = 0
    let exitProgress = 0
    const syncScroll = () => updateHomeScroll(morphProgress, exitProgress)

    if (matrixTrackRef.value) {
      ScrollTrigger.create({
        trigger: matrixTrackRef.value,
        start: 'top 90%',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          morphProgress = self.progress
          syncScroll()
        },
        onLeaveBack: () => {
          morphProgress = 0
          exitProgress = 0
          syncScroll()
        },
      })
    }

    if (projectsSectionRef.value) {
      ScrollTrigger.create({
        trigger: projectsSectionRef.value,
        start: 'top 95%',
        end: 'top 30%',
        scrub: true,
        onUpdate: (self) => {
          exitProgress = self.progress
          syncScroll()
        },
        onLeaveBack: () => {
          exitProgress = 0
          syncScroll()
        },
      })
    }

    // Card batch clip reveal
    if (!reduced) {
      ScrollTrigger.batch('.reveal-card', {
        start: 'top 88%',
        once: true,
        onEnter: (batch) => {
          gsap.from(batch, {
            y: 26,
            opacity: 0,
            duration: 0.62,
            stagger: 0.07,
            ease: 'power3.out',
          })
        },
      })
    }
  }, homeRoot.value || undefined)
}

onMounted(async () => {
  updateHomeScroll(0, 0)
  setupScrollChoreography()

  const [postsPage, stats, nodes] = await Promise.all([
    fetchArticles(1, 6, null, null),
    loadTopicStats(),
    loadArticleGraph(),
  ])

  recentPosts.value = postsPage.records
  loadingPosts.value = false
  updateHomeGraphData(stats, nodes)
})

onUnmounted(() => {
  gsapCtx?.revert()
  gsapCtx = null
  updateHomeScroll(0, 0)
  focusHomeTopic(null)
})
</script>

<style scoped>
.home-page {
  position: relative;
}

/* ==================== ACT 1: HERO ==================== */
.hero-stage {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-top: calc(var(--nav-height) + 2.5rem);
  padding-bottom: 4.5rem;
}

.hero-copy {
  max-width: 720px;
  position: relative;
  z-index: 2;
}

.hero-copy::before {
  content: '';
  position: absolute;
  inset: -2.2rem -2.5rem;
  z-index: -1;
  background: radial-gradient(
    ellipse at 35% 48%,
    color-mix(in srgb, var(--bg-void) 76%, transparent) 0%,
    transparent 72%
  );
  pointer-events: none;
}

.hero-status-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.8rem;
  margin-bottom: 1.5rem;
}

.unit-tag {
  font-size: var(--text-micro);
  letter-spacing: 0.16em;
  color: var(--ink-muted);
}

.hero-title {
  margin: 0;
  font-size: var(--text-hero);
  color: var(--ink-primary);
}

.title-mask {
  display: block;
  overflow: hidden;
  padding-bottom: 0.08em;
}

.title-line {
  display: block;
}

.title-line.accent {
  background: var(--grad-unit02);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.title-line.accent .plain {
  color: var(--ink-primary);
}

.hero-lead {
  margin: 1.5rem 0 2rem;
  max-width: 56ch;
  color: var(--ink-secondary);
  font-size: clamp(0.95rem, 1.25vw, 1.08rem);
  line-height: 1.85;
}

.hero-lead strong {
  color: var(--ink-primary);
  font-weight: 600;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem;
  margin-bottom: 2.6rem;
}

.hero-metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1px;
  margin: 0;
  background: var(--border-hairline);
  border: 1px solid var(--border-hairline);
  backdrop-filter: blur(10px);
}

.metric-cell {
  padding: 0.85rem 0.95rem;
  background: var(--bg-glass);
}

.metric-cell dt {
  margin: 0 0 0.25rem;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.1em;
  color: var(--ink-muted);
  text-transform: uppercase;
}

.metric-cell dd {
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--ink-primary);
}

.hero-scroll-cue {
  position: absolute;
  right: 0;
  bottom: 1.8rem;
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.cue-label {
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  letter-spacing: 0.14em;
  color: var(--ink-muted);
}

.cue-line {
  width: 54px;
  height: 1px;
  background: var(--grad-unit02);
}

/* ==================== ACT 2: STICKY MATRIX ==================== */
.matrix-track {
  position: relative;
  height: 195vh;
  pointer-events: none;
}

.matrix-sticky {
  position: sticky;
  top: var(--nav-height);
  height: calc(100vh - var(--nav-height));
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 1.8rem 0 2rem;
}

.matrix-hud-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.matrix-kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.35rem 0.75rem;
  background: var(--bg-glass);
  border: 1px solid var(--border-hairline);
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  letter-spacing: 0.14em;
  color: var(--eva-amber);
  backdrop-filter: blur(8px);
}

.dot-red {
  width: 7px;
  height: 7px;
  background: var(--eva-red);
}

.matrix-controls {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  pointer-events: auto;
}

.matrix-stat {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--ink-secondary);
  padding: 0.35rem 0.7rem;
  background: var(--bg-glass);
  border: 1px solid var(--border-hairline);
}

.matrix-stat strong {
  color: var(--ink-primary);
}

.skip-matrix-btn {
  padding: 0.4rem 0.85rem;
  border: 1px solid var(--border-accent);
  background: var(--bg-glass);
  color: var(--eva-orange);
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  letter-spacing: 0.08em;
  backdrop-filter: blur(8px);
  transition:
    background-color var(--dur-micro) var(--ease-snap),
    color var(--dur-micro) var(--ease-snap);
}

.skip-matrix-btn:hover {
  background: var(--eva-red);
  color: var(--ink-on-red);
}

.matrix-center-hint {
  align-self: flex-start;
  margin-top: auto;
  margin-bottom: 0.8rem;
}

.matrix-caption {
  margin: 0;
  padding: 0.4rem 0.75rem;
  background: var(--bg-glass);
  border-left: 2px solid var(--eva-orange);
  color: var(--ink-secondary);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  backdrop-filter: blur(8px);
}

.matrix-hud-bottom {
  pointer-events: auto;
}

.topic-filter-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.75rem;
  background: var(--bg-glass);
  border: 1px solid var(--border-hairline);
  backdrop-filter: blur(10px);
}

/* ==================== ACT 3 & 4: CONTENT SECTIONS ==================== */
.home-section {
  position: relative;
  z-index: 3;
  padding-top: var(--space-section);
}

.projects-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.5rem;
}

.articles-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.4rem;
}

.logs-skeleton {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.4rem;
}

.skeleton-box {
  height: 290px;
  background: linear-gradient(
    90deg,
    var(--bg-surface) 25%,
    var(--bg-elevated) 50%,
    var(--bg-surface) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.6s infinite;
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.empty-logs {
  padding: 3rem 1.5rem;
  text-align: center;
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  color: var(--ink-secondary);
}

@media (max-width: 1024px) {
  .projects-grid {
    grid-template-columns: 1fr;
  }

  .articles-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .hero-stage {
    padding-top: calc(var(--nav-height) + 1.8rem);
    min-height: auto;
  }

  .hero-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .hero-scroll-cue {
    position: static;
    margin-top: 2rem;
  }

  .matrix-track {
    height: auto;
    pointer-events: auto;
  }

  .matrix-sticky {
    position: static;
    height: auto;
    gap: 1.25rem;
    padding: 2.5rem 0 1rem;
  }

  .articles-grid,
  .logs-skeleton {
    grid-template-columns: 1fr;
  }
}
</style>
