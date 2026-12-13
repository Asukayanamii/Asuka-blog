<template>
  <component
    :is="clickable ? 'button' : 'span'"
    :type="clickable ? 'button' : undefined"
    class="tech-tag"
    :class="{ 'is-active': active, 'is-clickable': clickable }"
  >
    <span class="tag-label">{{ label }}</span>
    <span v-if="count !== undefined" class="tag-count">{{ count }}</span>
  </component>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    count?: number | string
    active?: boolean
    clickable?: boolean
  }>(),
  {
    active: false,
    clickable: false,
  },
)
</script>

<style scoped>
.tech-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.28rem 0.65rem;
  border: 1px solid var(--border-hairline);
  background: var(--bg-surface);
  color: var(--ink-secondary);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  line-height: 1.25;
  white-space: nowrap;
  clip-path: polygon(
    0 0,
    calc(100% - 5px) 0,
    100% 5px,
    100% 100%,
    5px 100%,
    0 calc(100% - 5px)
  );
  transition:
    border-color var(--dur-micro) var(--ease-snap),
    color var(--dur-micro) var(--ease-snap),
    background-color var(--dur-micro) var(--ease-snap);
}

.is-clickable:hover {
  border-color: var(--eva-orange);
  color: var(--ink-primary);
  background: var(--eva-orange-soft);
}

.is-active {
  border-color: var(--eva-red);
  background: var(--eva-red);
  color: var(--ink-on-red);
}

.tag-count {
  font-size: 0.68rem;
  opacity: 0.78;
}
</style>
