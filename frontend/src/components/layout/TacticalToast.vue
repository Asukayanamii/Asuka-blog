<template>
  <Teleport to="body">
    <div class="tactical-toast-stack" aria-live="polite" aria-atomic="true">
      <TransitionGroup name="toast-slide">
        <div
          v-for="item in toasts"
          :key="item.id"
          class="tactical-toast chamfer-sm"
          :class="`tone-${item.tone}`"
          @click="dismissToast(item.id)"
        >
          <span class="toast-bar" aria-hidden="true"></span>
          <span class="toast-text">{{ item.text }}</span>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useToasts } from '@/utils/toastBus'

const { toasts, dismissToast } = useToasts()
</script>

<style scoped>
.tactical-toast-stack {
  position: fixed;
  top: calc(var(--nav-height) + 1rem);
  right: 1.25rem;
  z-index: 160;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  pointer-events: none;
}

.tactical-toast {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 0.7rem;
  min-width: 220px;
  max-width: 340px;
  padding: 0.7rem 1rem;
  background: var(--bg-elevated);
  border: 1px solid var(--border-strong);
  box-shadow: var(--shadow-panel);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--ink-primary);
  cursor: pointer;
}

.toast-bar {
  width: 3px;
  height: 16px;
  background: var(--eva-amber);
  flex-shrink: 0;
}

.tone-success .toast-bar {
  background: var(--eva-green);
}

.tone-error .toast-bar {
  background: var(--eva-red);
}

.tone-warning .toast-bar {
  background: var(--eva-orange);
}

.toast-slide-enter-active,
.toast-slide-leave-active {
  transition:
    opacity 220ms var(--ease-snap),
    transform 220ms var(--ease-snap);
}

.toast-slide-enter-from,
.toast-slide-leave-to {
  opacity: 0;
  transform: translateX(24px);
}
</style>
