<template>
  <div class="reading-progress" role="progressbar" :aria-valuenow="percent" aria-valuemin="0" aria-valuemax="100">
    <div class="progress-fill" :style="{ transform: `scaleX(${ratio})` }"></div>
    <span class="progress-readout">SYNC {{ String(percent).padStart(2, '0') }}%</span>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'

const ratio = ref(0)
const percent = computed(() => Math.round(ratio.value * 100))

let ticking = false

function update() {
  const doc = document.documentElement
  const scrollTop = window.scrollY || doc.scrollTop
  const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight)
  ratio.value = Math.min(1, Math.max(0, scrollTop / scrollable))
}

function onScroll() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(() => {
    update()
    ticking = false
  })
}

onMounted(() => {
  update()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
})
</script>

<style scoped>
.reading-progress {
  position: fixed;
  top: var(--nav-height);
  right: 0;
  left: 0;
  z-index: 55;
  height: 2px;
  background: var(--border-hairline);
  pointer-events: none;
}

.progress-fill {
  height: 100%;
  width: 100%;
  background: var(--grad-progress);
  transform-origin: left center;
  will-change: transform;
}

.progress-readout {
  position: absolute;
  top: 8px;
  right: var(--gutter);
  padding: 0.16rem 0.5rem;
  background: var(--bg-glass);
  border: 1px solid var(--border-hairline);
  color: var(--eva-amber);
  font-family: var(--font-mono);
  font-size: 0.65rem;
  letter-spacing: 0.12em;
  backdrop-filter: blur(8px);
}

@media (max-width: 768px) {
  .progress-readout {
    display: none;
  }
}
</style>
