<template>
  <div class="archive-page tactical-container">
    <SectionHeader
      index="SEC-01"
      kicker="FIELD LOG ARCHIVE"
      :title="activeTopic ? `${activeTopic.topicName} 专题` : '全部技术日志'"
      :subtitle="
        activeTopic
          ? activeTopic.description || '按更新时间倒序归档该专题下的全部技术日志。'
          : '记录 AI Agent 架构、后端工程与现代前端实战复盘。'
      "
      :meta="`${total} RECORDS`"
    />

    <!-- Filter & Search Bar -->
    <section class="archive-toolbar" aria-label="专题筛选与标题搜索">
      <div class="topic-strip">
        <TechTag
          label="ALL"
          :count="allCount"
          clickable
          :active="selectedTopicId === null"
          @click="selectTopic(null)"
        />
        <TechTag
          v-for="topic in topicStats"
          :key="topic.id"
          :label="topic.topicName"
          :count="topic.articleCount"
          clickable
          :active="selectedTopicId === topic.id"
          @click="selectTopic(topic.id)"
        />
      </div>

      <div class="search-box chamfer-sm">
        <span class="search-prefix" aria-hidden="true">FIND //</span>
        <input
          v-model="searchQuery"
          type="search"
          placeholder="搜索文章标题关键词..."
          aria-label="搜索文章标题"
          @input="onSearchInput"
        />
        <button
          v-if="searchQuery"
          type="button"
          class="search-clear"
          aria-label="清空搜索"
          @click="clearSearch"
        >
          ✕
        </button>
      </div>
    </section>

    <!-- Timeline List -->
    <section class="ruler-timeline" ref="timelineRef" aria-label="时间刻度文章列表">
      <div v-if="loading" class="archive-skeleton">
        <div v-for="n in 4" :key="n" class="skeleton-row chamfer-md"></div>
      </div>

      <div v-else-if="articles.length === 0" class="archive-empty chamfer-md">
        <p>当前筛选条件下暂无文章记录。</p>
        <TacticalButton
          v-if="selectedTopicId !== null || searchQuery"
          variant="secondary"
          size="sm"
          @click="resetFilters"
        >
          重置筛选条件
        </TacticalButton>
      </div>

      <template v-else>
        <div v-for="group in groupedArticles" :key="group.month" class="month-group">
          <div class="month-marker">
            <span class="marker-node" aria-hidden="true"></span>
            <span class="marker-label">{{ group.month }}</span>
            <span class="marker-count">[ {{ String(group.items.length).padStart(2, '0') }} ]</span>
          </div>

          <div class="month-items">
            <TacticalFrame
              v-for="article in group.items"
              :key="article.id"
              chamfer="md"
              interactive
              class="timeline-card-frame"
            >
              <router-link
                :to="{ name: 'articleDetail', params: { id: article.id } }"
                class="timeline-card"
                @click="setArticleTransitionId(article.id)"
              >
                <div class="timeline-cover">
                  <TacticalCover
                    :seed="article.id"
                    :topic-id="article.topicId ?? 1"
                    :code="`LOG-${String(article.id).padStart(3, '0')}`"
                    :alt="article.title"
                    compact
                  />
                </div>

                <div class="timeline-info">
                  <div class="info-top">
                    <span class="info-topic">{{ article.topicName || '未分类' }}</span>
                    <span class="info-sep">//</span>
                    <time>更新于 {{ formatDate(article.updateTime) }}</time>
                  </div>

                  <h2
                    class="info-title"
                    :style="
                      activeArticleTransitionId === article.id
                        ? { viewTransitionName: 'article-title' }
                        : undefined
                    "
                  >
                    {{ article.title }}
                  </h2>

                  <p class="info-summary">{{ article.summary || '点击阅读文章正文与代码实现。' }}</p>

                  <div class="info-bottom">
                    <span>创建于 {{ formatDate(article.createTime) }}</span>
                    <span class="read-more">READ LOG →</span>
                  </div>
                </div>
              </router-link>
            </TacticalFrame>
          </div>
        </div>

        <TacticalPagination
          :current-page="pageNum"
          :page-size="pageSize"
          :total="total"
          @change="onPageChange"
        />
      </template>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import gsap from 'gsap'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import TechTag from '@/components/ui/TechTag.vue'
import TacticalButton from '@/components/ui/TacticalButton.vue'
import TacticalFrame from '@/components/ui/TacticalFrame.vue'
import TacticalCover from '@/components/article/TacticalCover.vue'
import TacticalPagination from '@/components/article/TacticalPagination.vue'
import { formatDate, useBlogData } from '@/composables/useBlogData'
import { setArticleTransitionId, useViewTransition } from '@/composables/useViewTransition'
import { scrollToTarget } from '@/composables/useLenis'
import type { ArticleListItem } from '@/types/blog'

const route = useRoute()
const router = useRouter()
const { topicStats, fetchArticles, loadTopicStats } = useBlogData()
const { activeArticleTransitionId } = useViewTransition()

const articles = ref<ArticleListItem[]>([])
const loading = ref(true)
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const searchQuery = ref('')
const timelineRef = ref<HTMLElement | null>(null)

let searchTimer: number | null = null

const selectedTopicId = computed<number | null>(() => {
  const raw = route.query.topicId
  if (!raw) return null
  const num = Number(raw)
  return Number.isNaN(num) ? null : num
})

const activeTopic = computed(() =>
  selectedTopicId.value !== null
    ? topicStats.value.find((t) => t.id === selectedTopicId.value) || null
    : null,
)

const allCount = computed(() => topicStats.value.reduce((acc, t) => acc + (t.articleCount || 0), 0))

const groupedArticles = computed(() => {
  const groups: Array<{ month: string; items: ArticleListItem[] }> = []
  const map = new Map<string, ArticleListItem[]>()

  for (const item of articles.value) {
    const dateStr = formatDate(item.updateTime || item.createTime)
    const ym = dateStr ? dateStr.slice(0, 7).replace('-', ' // ') : 'ARCHIVE'
    if (!map.has(ym)) {
      const arr: ArticleListItem[] = []
      map.set(ym, arr)
      groups.push({ month: ym, items: arr })
    }
    map.get(ym)!.push(item)
  }
  return groups
})

async function loadList() {
  loading.value = true
  const res = await fetchArticles(
    pageNum.value,
    pageSize.value,
    selectedTopicId.value,
    searchQuery.value || null,
  )
  articles.value = res.records
  total.value = res.total
  loading.value = false

  await nextTick()
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (!reduced && timelineRef.value) {
    const cards = timelineRef.value.querySelectorAll('.timeline-card-frame')
    if (cards.length > 0) {
      gsap.fromTo(
        cards,
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.42, stagger: 0.045, ease: 'power3.out', clearProps: 'transform' },
      )
    }
  }
}

function selectTopic(topicId: number | null) {
  pageNum.value = 1
  router.push({
    name: 'articles',
    query: topicId !== null ? { topicId: String(topicId) } : {},
  })
}

function onSearchInput() {
  if (searchTimer) window.clearTimeout(searchTimer)
  searchTimer = window.setTimeout(() => {
    pageNum.value = 1
    loadList()
  }, 300)
}

function clearSearch() {
  searchQuery.value = ''
  pageNum.value = 1
  loadList()
}

function resetFilters() {
  searchQuery.value = ''
  selectTopic(null)
}

function onPageChange(page: number) {
  pageNum.value = page
  loadList()
  scrollToTarget(0, 0)
}

watch(
  () => route.query.topicId,
  () => {
    pageNum.value = 1
    loadList()
  },
)

onMounted(async () => {
  await Promise.all([loadTopicStats(), loadList()])
})

onUnmounted(() => {
  if (searchTimer) window.clearTimeout(searchTimer)
})
</script>

<style scoped>
.archive-page {
  padding-top: calc(var(--nav-height) + 3.2rem);
  padding-bottom: 3rem;
  min-height: 75vh;
}

.archive-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  flex-wrap: wrap;
  margin-bottom: 2.5rem;
  padding: 1rem 1.15rem;
  background: var(--bg-glass);
  border: 1px solid var(--border-hairline);
  backdrop-filter: blur(10px);
}

.topic-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  flex: 1;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  min-width: 240px;
  padding: 0.42rem 0.75rem;
  background: var(--bg-void);
  border: 1px solid var(--border-strong);
  transition: border-color var(--dur-micro) ease;
}

.search-box:focus-within {
  border-color: var(--eva-orange);
}

.search-prefix {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--eva-amber);
  white-space: nowrap;
}

.search-box input {
  width: 100%;
  border: 0;
  outline: none;
  background: transparent;
  font-size: var(--text-xs);
  color: var(--ink-primary);
}

.search-clear {
  border: 0;
  background: transparent;
  color: var(--ink-muted);
  font-size: 0.75rem;
}

.ruler-timeline {
  position: relative;
  padding-left: 1.65rem;
  border-left: 1px solid var(--border-strong);
}

.month-group {
  margin-bottom: 2.6rem;
}

.month-marker {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.7rem;
  margin-bottom: 1.15rem;
  font-family: var(--font-mono);
}

.marker-node {
  position: absolute;
  left: -2.02rem;
  width: 11px;
  height: 11px;
  background: var(--eva-red);
  border: 2px solid var(--bg-void);
  box-shadow: 0 0 10px rgba(230, 46, 45, 0.5);
}

.marker-label {
  font-size: var(--text-sm);
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--eva-amber);
}

.marker-count {
  font-size: var(--text-micro);
  color: var(--ink-muted);
}

.month-items {
  display: grid;
  gap: 1.15rem;
}

.timeline-card {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  text-decoration: none;
  color: var(--ink-primary);
}

.timeline-cover :deep(.tactical-cover) {
  height: 100%;
  min-height: 148px;
}

.timeline-info {
  display: flex;
  flex-direction: column;
  padding: 1.1rem 1.35rem;
}

.info-top {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.4rem;
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  color: var(--ink-muted);
}

.info-topic {
  color: var(--eva-orange);
}

.info-title {
  margin: 0;
  font-family: var(--font-display-zh);
  font-size: clamp(1.06rem, 1.5vw, 1.28rem);
  font-weight: 700;
  line-height: 1.4;
  transition: color var(--dur-micro) ease;
}

.timeline-card:hover .info-title {
  color: var(--eva-orange);
}

.info-summary {
  margin: 0.55rem 0 0.85rem;
  color: var(--ink-secondary);
  font-size: var(--text-xs);
  line-height: 1.68;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.info-bottom {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--ink-muted);
}

.read-more {
  color: var(--eva-amber);
  letter-spacing: 0.08em;
}

.archive-skeleton {
  display: grid;
  gap: 1.15rem;
}

.skeleton-row {
  height: 152px;
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
}

.archive-empty {
  padding: 3rem 1.5rem;
  text-align: center;
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  color: var(--ink-secondary);
}

@media (max-width: 720px) {
  .ruler-timeline {
    padding-left: 1rem;
  }

  .marker-node {
    left: -1.36rem;
  }

  .timeline-card {
    grid-template-columns: 1fr;
  }

  .timeline-cover :deep(.tactical-cover) {
    min-height: auto;
    aspect-ratio: 16 / 9;
    border-right: 0;
    border-bottom: 1px solid var(--border-hairline);
  }

  .search-box {
    width: 100%;
  }
}
</style>
