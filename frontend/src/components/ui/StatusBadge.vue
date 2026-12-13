<template>
  <span class="status-badge" :class="`tone-${tone}`">
    <span v-if="dot" class="status-dot" aria-hidden="true"></span>
    <span>{{ label }}</span>
  </span>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    tone?: 'online' | 'red' | 'amber' | 'neutral'
    dot?: boolean
  }>(),
  {
    tone: 'neutral',
    dot: false,
  },
)
</script>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.24rem 0.65rem;
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  border: 1px solid var(--border-hairline);
  background: var(--bg-surface);
  color: var(--ink-secondary);
  clip-path: polygon(
    0 0,
    calc(100% - 6px) 0,
    100% 6px,
    100% 100%,
    6px 100%,
    0 calc(100% - 6px)
  );
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.tone-online {
  border-color: rgba(56, 229, 140, 0.35);
  background: var(--eva-green-soft);
  color: var(--eva-green);
}

.tone-online .status-dot {
  box-shadow: 0 0 8px var(--eva-green);
  animation: sensor-pulse 2.4s ease-in-out infinite;
}

.tone-red {
  border-color: var(--border-accent);
  background: var(--eva-red-soft);
  color: var(--eva-red);
}

.tone-amber {
  border-color: var(--border-amber);
  background: var(--eva-amber-soft);
  color: var(--eva-amber);
}

@keyframes sensor-pulse {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.45;
    transform: scale(0.85);
  }
}
</style>
