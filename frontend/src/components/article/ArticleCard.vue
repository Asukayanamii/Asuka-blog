<template>
  <TacticalFrame chamfer="md" interactive class="article-card-frame" :class="{ 'is-featured': featured }">
    <router-link
      :to="{ name: 'articleDetail', params: { id: article.id } }"
      class="article-card"
      :class="{ 'is-featured': featured }"
      @click="onSelect"
    >
      <div class="cover-box">
        <TacticalCover
          :seed="article.id"
          :topic-id="article.topicId ?? 1"
          :code="`LOG-${String(article.id).padStart(3, '0')}`"
          :label="article.topicName"
          :alt="article.title"
          :compact="featured"
        />
      </div>

      <div class="card-body">
        <div class="card-meta">
          <span class="meta-topic">{{ article.topicName || '未分类' }}</span>
          <span class="meta-sep" aria-hidden="true">//</span>
          <time>{{ formatDate(article.createTime) }}</time>
        </div>

        <h3
          class="card-title"
          :style="
            activeArticleTransitionId === article.id
              ? { viewTransitionName: 'article-title' }
              : undefined
          "
        >
          {{ article.title }}
        </h3>

        <p class="card-summary">{{ article.summary || '点击进入阅读全文技术细节与代码解析。' }}</p>

        <span class="card-cta">READ LOG →</span>
      </div>
    </router-link>
  </TacticalFrame>
</template>

<script setup lang="ts">
import TacticalFrame from '@/components/ui/TacticalFrame.vue'
import TacticalCover from '@/components/article/TacticalCover.vue'
import { formatDate } from '@/composables/useBlogData'
import { setArticleTransitionId, useViewTransition } from '@/composables/useViewTransition'
import type { ArticleListItem } from '@/types/blog'

const props = withDefaults(
  defineProps<{
    article: ArticleListItem
    featured?: boolean
  }>(),
  {
    featured: false,
  },
)

const { activeArticleTransitionId } = useViewTransition()

function onSelect() {
  setArticleTransitionId(props.article.id)
}
</script>

<style scoped>
.article-card-frame.is-featured {
  grid-column: span 2;
}

.article-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  text-decoration: none;
  color: var(--ink-primary);
}

.article-card.is-featured {
  display: grid;
  grid-template-columns: minmax(260px, 48%) minmax(0, 1fr);
}

.cover-box {
  height: 100%;
}

.article-card.is-featured .cover-box :deep(.tactical-cover) {
  height: 100%;
  aspect-ratio: auto;
  min-height: 240px;
}

.card-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 1.25rem 1.35rem 1.3rem;
}

.card-meta {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  margin-bottom: 0.55rem;
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  color: var(--ink-muted);
}

.meta-topic {
  color: var(--eva-amber);
}

.card-title {
  margin: 0;
  font-family: var(--font-display-zh);
  font-size: clamp(1.06rem, 1.4vw, 1.24rem);
  font-weight: 700;
  line-height: 1.42;
  color: var(--ink-primary);
  transition: color var(--dur-micro) var(--ease-snap);
}

.article-card.is-featured .card-title {
  font-size: clamp(1.25rem, 1.9vw, 1.62rem);
}

.article-card:hover .card-title {
  color: var(--eva-orange);
}

.card-summary {
  margin: 0.65rem 0 1.15rem;
  color: var(--ink-secondary);
  font-size: var(--text-xs);
  line-height: 1.72;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-cta {
  margin-top: auto;
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  letter-spacing: 0.1em;
  color: var(--eva-orange);
}

@media (max-width: 900px) {
  .article-card-frame.is-featured {
    grid-column: span 1;
  }

  .article-card.is-featured {
    display: flex;
    flex-direction: column;
  }

  .article-card.is-featured .cover-box :deep(.tactical-cover) {
    min-height: auto;
    aspect-ratio: 16 / 9;
    border-right: 0;
    border-bottom: 1px solid var(--border-hairline);
  }
}
</style>
