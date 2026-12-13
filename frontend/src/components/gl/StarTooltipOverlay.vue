<template>
  <Transition name="tip-fade">
    <div v-if="hoveredStar" class="star-tooltip-layer" aria-hidden="true">
      <svg class="leader-svg" :viewBox="`0 0 ${vw} ${vh}`" preserveAspectRatio="none">
        <circle
          :cx="hoveredStar.screenX"
          :cy="hoveredStar.screenY"
          r="5"
          class="leader-dot"
        />
        <circle
          :cx="hoveredStar.screenX"
          :cy="hoveredStar.screenY"
          r="12"
          class="leader-ring"
        />
        <polyline :points="polylinePoints" class="leader-line" />
      </svg>

      <div class="tooltip-card chamfer-sm" :style="cardStyle">
        <div class="tooltip-card-inner chamfer-sm">
          <div class="tip-top">
            <span class="tip-topic">{{ hoveredStar.article.topicName }}</span>
            <span class="tip-date">{{ formatDate(hoveredStar.article.createTime) }}</span>
          </div>
          <p class="tip-title">{{ hoveredStar.article.title }}</p>
          <span class="tip-hint">
            {{ hoveredStar.isDemo ? 'DEMO NODE // 见下方真实归档' : 'CLICK TO ENGAGE →' }}
          </span>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useEngine } from '@/composables/useEngine'
import { formatDate } from '@/composables/useBlogData'

const { hoveredStar } = useEngine()
const vw = ref(typeof window !== 'undefined' ? window.innerWidth : 1440)
const vh = ref(typeof window !== 'undefined' ? window.innerHeight : 900)

function onResize() {
  vw.value = window.innerWidth
  vh.value = window.innerHeight
}

const cardAnchor = computed(() => {
  const star = hoveredStar.value
  if (!star) return { elbowX: 0, elbowY: 0, cardX: 0, cardY: 0, flipLeft: false }

  const flipLeft = star.screenX > vw.value - 330
  const dir = flipLeft ? -1 : 1
  const elbowX = star.screenX + dir * 32
  const elbowY = star.screenY - 32
  const endX = elbowX + dir * 24
  const cardX = flipLeft ? Math.max(16, endX - 270) : Math.min(vw.value - 286, endX)
  const cardY = Math.max(80, Math.min(vh.value - 135, elbowY - 22))

  return { elbowX, elbowY, endX, cardX, cardY, flipLeft }
})

const polylinePoints = computed(() => {
  const star = hoveredStar.value
  if (!star) return ''
  const a = cardAnchor.value
  return `${star.screenX},${star.screenY} ${a.elbowX},${a.elbowY} ${a.endX},${a.elbowY}`
})

const cardStyle = computed(() => ({
  transform: `translate3d(${cardAnchor.value.cardX}px, ${cardAnchor.value.cardY}px, 0)`,
}))

onMounted(() => window.addEventListener('resize', onResize, { passive: true }))
onUnmounted(() => window.removeEventListener('resize', onResize))
</script>

<style scoped>
.star-tooltip-layer {
  position: fixed;
  inset: 0;
  z-index: 40;
  pointer-events: none;
}

.leader-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.leader-dot {
  fill: var(--eva-amber);
}

.leader-ring {
  fill: none;
  stroke: var(--eva-orange);
  stroke-width: 1;
  stroke-dasharray: 4 3;
}

.leader-line {
  fill: none;
  stroke: var(--eva-orange);
  stroke-width: 1.25;
}

.tooltip-card {
  position: absolute;
  top: 0;
  left: 0;
  width: 270px;
  padding: 1px;
  background: var(--border-accent);
  box-shadow: var(--shadow-panel);
  will-change: transform;
}

.tooltip-card-inner {
  padding: 0.75rem 0.9rem;
  background: var(--bg-glass);
  backdrop-filter: blur(12px);
}

.tip-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.35rem;
  font-family: var(--font-mono);
  font-size: 0.68rem;
}

.tip-topic {
  color: var(--eva-amber);
  text-transform: uppercase;
}

.tip-date {
  color: var(--ink-muted);
}

.tip-title {
  margin: 0;
  font-size: 0.86rem;
  font-weight: 600;
  line-height: 1.45;
  color: var(--ink-primary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.tip-hint {
  display: block;
  margin-top: 0.45rem;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.08em;
  color: var(--eva-orange);
}

.tip-fade-enter-active,
.tip-fade-leave-active {
  transition: opacity 140ms ease;
}

.tip-fade-enter-from,
.tip-fade-leave-to {
  opacity: 0;
}
</style>
