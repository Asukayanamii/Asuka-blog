<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="modelValue"
        class="tactical-modal-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
        @click.self="close"
      >
        <div class="tactical-modal-shell chamfer-lg">
          <div class="tactical-modal-inner chamfer-lg">
            <header class="modal-header">
              <div class="modal-title-group">
                <span class="modal-kicker">{{ kicker || 'COMM // DIALOG' }}</span>
                <h3>{{ title }}</h3>
              </div>
              <button
                type="button"
                class="modal-close"
                aria-label="关闭弹窗"
                @click="close"
              >
                ✕
              </button>
            </header>
            <div class="modal-body">
              <slot />
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

const props = defineProps<{
  modelValue: boolean
  title: string
  kicker?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

function close() {
  emit('update:modelValue', false)
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.modelValue) {
    close()
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.tactical-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 120;
  display: grid;
  place-items: center;
  padding: 1.25rem;
  background: rgba(8, 6, 10, 0.72);
  backdrop-filter: blur(8px);
}

.tactical-modal-shell {
  width: min(560px, 100%);
  max-height: 88vh;
  padding: 1px;
  background: var(--border-accent);
  box-shadow: var(--shadow-panel);
}

.tactical-modal-inner {
  display: flex;
  flex-direction: column;
  max-height: calc(88vh - 2px);
  background: var(--bg-elevated);
}

.modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.15rem 1.35rem;
  border-bottom: 1px solid var(--border-hairline);
}

.modal-kicker {
  display: block;
  margin-bottom: 0.25rem;
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  letter-spacing: 0.14em;
  color: var(--eva-amber);
}

.modal-header h3 {
  margin: 0;
  font-family: var(--font-display-zh);
  font-size: 1.2rem;
  color: var(--ink-primary);
}

.modal-close {
  width: 32px;
  height: 32px;
  border: 1px solid var(--border-strong);
  background: transparent;
  color: var(--ink-secondary);
  font-size: 0.9rem;
  transition:
    color var(--dur-micro) var(--ease-snap),
    border-color var(--dur-micro) var(--ease-snap);
}

.modal-close:hover {
  border-color: var(--eva-red);
  color: var(--eva-red);
}

.modal-body {
  padding: 1.35rem;
  overflow-y: auto;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 220ms var(--ease-snap);
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
</style>
