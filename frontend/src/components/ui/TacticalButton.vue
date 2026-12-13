<template>
  <component
    :is="tag"
    :to="to"
    :href="href"
    :type="tag === 'button' ? type : undefined"
    :target="href && external ? '_blank' : undefined"
    :rel="href && external ? 'noopener noreferrer' : undefined"
    class="tactical-btn"
    :class="[`variant-${variant}`, `size-${size}`]"
  >
    <span class="btn-sheen" aria-hidden="true"></span>
    <span class="btn-inner">
      <slot />
    </span>
  </component>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
    to?: RouteLocationRaw
    href?: string
    external?: boolean
    type?: 'button' | 'submit' | 'reset'
  }>(),
  {
    variant: 'primary',
    size: 'md',
    external: false,
    type: 'button',
  },
)

const tag = computed(() => {
  if (props.to) return 'router-link'
  if (props.href) return 'a'
  return 'button'
})
</script>

<style scoped>
.tactical-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  padding: 0;
  text-decoration: none;
  font-family: var(--font-mono);
  font-weight: 500;
  letter-spacing: 0.04em;
  overflow: hidden;
  user-select: none;
  clip-path: polygon(
    0 0,
    calc(100% - 10px) 0,
    100% 10px,
    100% 100%,
    10px 100%,
    0 calc(100% - 10px)
  );
  transition:
    transform var(--dur-micro) var(--ease-snap),
    background-color var(--dur-micro) var(--ease-snap),
    color var(--dur-micro) var(--ease-snap),
    box-shadow var(--dur-ui) var(--ease-snap);
}

.tactical-btn:active {
  transform: translateY(1px);
}

.btn-inner {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.size-sm .btn-inner {
  padding: 0.45rem 0.9rem;
  font-size: var(--text-xs);
}

.size-md .btn-inner {
  padding: 0.72rem 1.35rem;
  font-size: var(--text-sm);
}

.size-lg .btn-inner {
  padding: 0.88rem 1.7rem;
  font-size: 0.92rem;
}

.variant-primary {
  background: var(--eva-red);
  color: var(--ink-on-red);
}

.variant-primary:hover {
  background: var(--eva-orange);
  box-shadow: var(--glow-orange);
  transform: translateY(-2px);
}

.variant-secondary {
  background: var(--border-strong);
  color: var(--ink-primary);
  padding: 1px;
}

.variant-secondary .btn-inner {
  width: 100%;
  background: var(--bg-surface);
  clip-path: polygon(
    0 0,
    calc(100% - 9px) 0,
    100% 9px,
    100% 100%,
    9px 100%,
    0 calc(100% - 9px)
  );
  transition:
    background-color var(--dur-micro) var(--ease-snap),
    color var(--dur-micro) var(--ease-snap);
}

.variant-secondary:hover {
  background: var(--eva-orange);
  transform: translateY(-2px);
}

.variant-secondary:hover .btn-inner {
  background: var(--bg-elevated);
  color: var(--eva-orange);
}

.variant-ghost {
  background: var(--bg-glass);
  border: 1px solid var(--border-hairline);
  color: var(--ink-primary);
  backdrop-filter: blur(8px);
}

.variant-ghost:hover {
  border-color: var(--eva-orange);
  background: var(--eva-red-soft);
  color: var(--eva-amber);
}

.btn-sheen {
  position: absolute;
  inset: 0;
  z-index: 2;
  background: linear-gradient(
    110deg,
    transparent 20%,
    rgba(255, 255, 255, 0.24) 48%,
    transparent 76%
  );
  transform: translateX(-120%);
  pointer-events: none;
}

.tactical-btn:hover .btn-sheen {
  transform: translateX(120%);
  transition: transform 520ms var(--ease-snap);
}
</style>
