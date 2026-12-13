<template>
  <div class="detail-page">
    <ReadingProgress v-if="article" />

    <div class="tactical-container detail-shell">
      <div v-if="loading" class="detail-loading">
        <div class="loading-bar"></div>
        <p class="eva-mono">LOADING FIELD LOG...</p>
      </div>

      <div v-else-if="error" class="detail-error chamfer-md">
        <p>{{ error }}</p>
        <TacticalButton to="/articles" variant="secondary" size="sm">← 返回文章归档</TacticalButton>
      </div>

      <div v-else-if="article" class="detail-grid">
        <article class="article-column">
          <div class="top-nav-row">
            <router-link to="/articles" class="back-link">← ARCHIVE // 返回文章列表</router-link>
            <span class="log-code">LOG-{{ String(article.id).padStart(3, '0') }}</span>
          </div>

          <header class="article-header">
            <div class="header-badges">
              <StatusBadge :label="article.topicName || 'TECH LOG'" tone="red" />
              <span class="read-time">约 {{ readMinutes }} MIN READ</span>
            </div>

            <h1 class="article-title eva-title-condensed" style="view-transition-name: article-title">
              {{ article.title }}
            </h1>

            <p v-if="article.summary" class="article-summary">{{ article.summary }}</p>

            <div class="article-meta-bar">
              <span>CREATED // {{ formatDate(article.createTime) }}</span>
              <span class="sep">·</span>
              <span>UPDATED // {{ formatDate(article.updateTime) }}</span>
            </div>
          </header>

          <div ref="proseRef" class="article-body eva-prose" v-html="article.contentHtml"></div>

          <footer class="article-end-bar">
            <span>END OF LOG-{{ String(article.id).padStart(3, '0') }}</span>
            <TacticalButton to="/articles" variant="secondary" size="sm">← 浏览更多文章</TacticalButton>
          </footer>
        </article>

        <TocRail :headings="headings" :active-id="activeHeadingId" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import '@/styles/prose.css'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import ReadingProgress from '@/components/article/ReadingProgress.vue'
import TocRail, { type TocHeading } from '@/components/article/TocRail.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import TacticalButton from '@/components/ui/TacticalButton.vue'
import { estimateReadMinutes, fetchArticleDetail, formatDate } from '@/composables/useBlogData'
import { enhanceArticleCodeBlocks } from '@/composables/useCodeHighlight'
import { useTheme } from '@/composables/useTheme'
import type { ArticleDetail } from '@/types/blog'

const route = useRoute()
const { isDark } = useTheme()

const article = ref<ArticleDetail | null>(null)
const loading = ref(true)
const error = ref('')
const proseRef = ref<HTMLElement | null>(null)
const activeHeadingId = ref('')
const headings = ref<TocHeading[]>([])

const readMinutes = computed(() =>
  article.value ? estimateReadMinutes(article.value.contentHtml || '') : 1,
)

function collectHeadings() {
  if (!proseRef.value) {
    headings.value = []
    return
  }
  let nodes = Array.from(proseRef.value.querySelectorAll('h2, h3, h4'))
  if (nodes.length === 0) {
    nodes = Array.from(proseRef.value.querySelectorAll('h1'))
  }
  const collected: TocHeading[] = []

  nodes.forEach((el, idx) => {
    const text = el.textContent?.trim() || ''
    if (!text) return
    if (!el.id) {
      el.id = `sec-${idx + 1}`
    }
    const level = Number(el.tagName.slice(1)) || 2
    collected.push({
      id: el.id,
      level,
      text,
    })
  })
  headings.value = collected
  if (collected.length > 0 && !activeHeadingId.value) {
    activeHeadingId.value = collected[0].id
  }
}

let scrollTick = false
function updateActiveHeading() {
  if (!proseRef.value) return
  const nodes = proseRef.value.querySelectorAll('h1, h2, h3, h4')
  let current = headings.value[0]?.id || ''
  for (const el of nodes) {
    if (el.id && el.getBoundingClientRect().top <= 130) {
      current = el.id
    } else if (el.getBoundingClientRect().top > 130) {
      break
    }
  }
  if (current) {
    activeHeadingId.value = current
  }
}

function onScrollSpy() {
  if (scrollTick) return
  scrollTick = true
  requestAnimationFrame(() => {
    updateActiveHeading()
    scrollTick = false
  })
}

async function loadDetail() {
  loading.value = true
  error.value = ''
  activeHeadingId.value = ''
  headings.value = []

  const id = String(route.params.id || '')
  const data = await fetchArticleDetail(id)
  if (!data) {
    error.value = '文章不存在或已被删除'
    article.value = null
    loading.value = false
    return
  }

  article.value = data
  document.title = `${data.title} | Asuka // UNIT-02`
  loading.value = false

  await nextTick()
  collectHeadings()
  updateActiveHeading()
  await enhanceArticleCodeBlocks(proseRef.value, isDark.value)
}

watch(
  () => route.params.id,
  () => {
    loadDetail()
  },
)

watch(isDark, async () => {
  await nextTick()
  await enhanceArticleCodeBlocks(proseRef.value, isDark.value)
})

onMounted(() => {
  loadDetail()
  window.addEventListener('scroll', onScrollSpy, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScrollSpy)
})
</script>

<style scoped>
.detail-page {
  padding-top: calc(var(--nav-height) + 2.6rem);
  padding-bottom: 3rem;
}

.detail-grid {
  display: grid;
  grid-template-columns: minmax(0, var(--container-prose));
  justify-content: center;
  padding-right: 280px;
}

@media (max-width: 1120px) {
  .detail-grid {
    padding-right: 0;
  }
}

.article-column {
  min-width: 0;
  padding: clamp(1.5rem, 3.2vw, 2.75rem);
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
}

.top-nav-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.75rem;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
}

.back-link {
  color: var(--eva-orange);
  text-decoration: none;
  transition: color var(--dur-micro) ease;
}

.back-link:hover {
  color: var(--eva-amber);
}

.log-code {
  color: var(--ink-muted);
  letter-spacing: 0.12em;
}

.article-header {
  padding-bottom: 1.8rem;
  margin-bottom: 2rem;
  border-bottom: 1px solid var(--border-strong);
}

.header-badges {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  margin-bottom: 1rem;
}

.read-time {
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  letter-spacing: 0.1em;
  color: var(--ink-muted);
}

.article-title {
  margin: 0;
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  line-height: 1.28;
  color: var(--ink-primary);
}

.article-summary {
  margin: 1rem 0 0;
  color: var(--ink-secondary);
  font-size: var(--text-sm);
  line-height: 1.78;
}

.article-meta-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  margin-top: 1.25rem;
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  letter-spacing: 0.08em;
  color: var(--ink-muted);
}

.article-end-bar {
  margin-top: 3rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--border-hairline);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--ink-muted);
}

.detail-loading,
.detail-error {
  max-width: 680px;
  margin: 4rem auto;
  padding: 3rem 1.5rem;
  text-align: center;
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  color: var(--ink-secondary);
}

.loading-bar {
  width: 140px;
  height: 2px;
  margin: 0 auto 1rem;
  background: var(--grad-progress);
}

@media (max-width: 1120px) {
  .detail-grid {
    grid-template-columns: minmax(0, var(--container-prose));
  }
}

@media (max-width: 640px) {
  .article-column {
    padding: 1.25rem 1rem;
  }
}
</style>
