<template>
  <header class="section-header">
    <div class="section-topline">
      <div class="section-kicker-group">
        <span class="kicker-square" aria-hidden="true"></span>
        <span class="section-index">{{ index }}</span>
        <span class="kicker-slash" aria-hidden="true">//</span>
        <span class="section-kicker">{{ kicker }}</span>
      </div>
      <div class="section-rule" aria-hidden="true"></div>
      <span v-if="meta" class="section-meta">[ {{ meta }} ]</span>
    </div>

    <div class="section-main">
      <div>
        <h2 class="section-title eva-title-condensed">{{ title }}</h2>
        <p v-if="subtitle" class="section-subtitle">{{ subtitle }}</p>
      </div>
      <router-link v-if="actionTo && actionLabel" :to="actionTo" class="section-action">
        <span>{{ actionLabel }}</span>
        <span class="action-arrow" aria-hidden="true">→</span>
      </router-link>
      <slot name="action" />
    </div>
  </header>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

defineProps<{
  index: string
  kicker: string
  title: string
  subtitle?: string
  meta?: string
  actionTo?: RouteLocationRaw
  actionLabel?: string
}>()
</script>

<style scoped>
.section-header {
  margin-bottom: clamp(1.8rem, 3vw, 2.6rem);
}

.section-topline {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.85rem;
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.section-kicker-group {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  white-space: nowrap;
}

.kicker-square {
  width: 7px;
  height: 7px;
  background: var(--eva-red);
}

.section-index {
  color: var(--eva-amber);
  font-weight: 600;
}

.kicker-slash {
  color: var(--ink-muted);
}

.section-kicker {
  color: var(--ink-secondary);
}

.section-rule {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, var(--border-strong), transparent);
}

.section-meta {
  color: var(--ink-muted);
  white-space: nowrap;
}

.section-main {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.25rem;
  flex-wrap: wrap;
}

.section-title {
  margin: 0;
  font-size: var(--text-h1);
  color: var(--ink-primary);
}

.section-subtitle {
  margin: 0.5rem 0 0;
  color: var(--ink-secondary);
  font-size: var(--text-sm);
  max-width: 60ch;
}

.section-action {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.4rem 0;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  color: var(--eva-orange);
  text-decoration: none;
  border-bottom: 1px solid transparent;
  transition:
    color var(--dur-micro) var(--ease-snap),
    border-color var(--dur-micro) var(--ease-snap);
}

.section-action:hover {
  color: var(--eva-amber);
  border-bottom-color: var(--eva-amber);
}

.action-arrow {
  transition: transform var(--dur-micro) var(--ease-snap);
}

.section-action:hover .action-arrow {
  transform: translateX(4px);
}
</style>
