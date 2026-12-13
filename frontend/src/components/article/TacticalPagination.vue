<template>
  <nav v-if="totalPages > 1" class="tactical-pagination" aria-label="文章分页导航">
    <div class="page-summary">
      <span>TOTAL <strong>{{ total }}</strong></span>
      <span>//</span>
      <span>PAGE <strong>{{ currentPage }}</strong> / {{ totalPages }}</span>
    </div>

    <div class="page-controls">
      <button
        type="button"
        class="page-btn chamfer-sm"
        :disabled="currentPage <= 1"
        aria-label="上一页"
        @click="go(currentPage - 1)"
      >
        ← PREV
      </button>

      <div class="page-numbers">
        <button
          v-for="item in visiblePages"
          :key="item.key"
          type="button"
          class="page-num chamfer-sm"
          :class="{ active: item.page === currentPage, ellipsis: item.page === null }"
          :disabled="item.page === null"
          :aria-current="item.page === currentPage ? 'page' : undefined"
          @click="item.page !== null && go(item.page)"
        >
          {{ item.label }}
        </button>
      </div>

      <button
        type="button"
        class="page-btn chamfer-sm"
        :disabled="currentPage >= totalPages"
        aria-label="下一页"
        @click="go(currentPage + 1)"
      >
        NEXT →
      </button>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  currentPage: number
  pageSize: number
  total: number
}>()

const emit = defineEmits<{
  (e: 'change', page: number): void
}>()

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / Math.max(1, props.pageSize))))

const visiblePages = computed(() => {
  const max = totalPages.value
  const cur = props.currentPage
  const items: Array<{ key: string; label: string; page: number | null }> = []

  const addPage = (p: number) => items.push({ key: `p-${p}`, label: String(p).padStart(2, '0'), page: p })
  const addDots = (id: string) => items.push({ key: id, label: '···', page: null })

  if (max <= 7) {
    for (let i = 1; i <= max; i++) addPage(i)
    return items
  }

  addPage(1)
  if (cur > 3) addDots('left-dots')

  const start = Math.max(2, cur - 1)
  const end = Math.min(max - 1, cur + 1)
  for (let i = start; i <= end; i++) addPage(i)

  if (cur < max - 2) addDots('right-dots')
  addPage(max)
  return items
})

function go(page: number) {
  if (page < 1 || page > totalPages.value || page === props.currentPage) return
  emit('change', page)
}
</script>

<style scoped>
.tactical-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 2.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--border-hairline);
  font-family: var(--font-mono);
}

.page-summary {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  font-size: var(--text-xs);
  color: var(--ink-muted);
}

.page-summary strong {
  color: var(--eva-amber);
}

.page-controls {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.page-numbers {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.page-btn,
.page-num {
  min-width: 36px;
  height: 34px;
  padding: 0 0.7rem;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--ink-secondary);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  transition:
    border-color var(--dur-micro) var(--ease-snap),
    color var(--dur-micro) var(--ease-snap),
    background-color var(--dur-micro) var(--ease-snap);
}

.page-btn:hover:not(:disabled),
.page-num:hover:not(:disabled) {
  border-color: var(--eva-orange);
  color: var(--ink-primary);
  background: var(--bg-elevated);
}

.page-num.active {
  border-color: var(--eva-red);
  background: var(--eva-red);
  color: var(--ink-on-red);
  font-weight: 600;
}

.page-btn:disabled,
.page-num.ellipsis {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
