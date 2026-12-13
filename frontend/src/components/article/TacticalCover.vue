<template>
  <div class="tactical-cover" :class="{ compact }">
    <img v-if="coverUrl" :src="coverUrl" :alt="alt" class="cover-img" loading="lazy" />

    <!-- Pure deterministic SVG fallback when WebGL is unavailable -->
    <svg v-else class="cover-svg" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="640" height="360" fill="var(--bg-void)" />
      <g :transform="`translate(${svgShiftX} ${svgShiftY})`" fill="none">
        <polygon points="0,-110 78,-78 110,0 78,78 0,110 -78,78 -110,0 -78,-78" stroke="var(--eva-red)" stroke-width="2" opacity="0.65" />
        <polygon points="0,-76 54,-54 76,0 54,54 0,76 -54,54 -76,0 -54,-54" stroke="var(--eva-orange)" stroke-width="1.4" opacity="0.5" />
      </g>
      <line x1="0" y1="180" x2="640" y2="180" stroke="var(--border-strong)" stroke-width="0.8" stroke-dasharray="6 6" />
      <line x1="320" y1="0" x2="320" y2="360" stroke="var(--border-strong)" stroke-width="0.8" stroke-dasharray="6 6" />
    </svg>

    <div class="cover-overlay">
      <span v-if="code" class="cover-code">{{ code }}</span>
      <span v-if="label" class="cover-label">{{ label }}</span>
    </div>
    <div class="cover-scan" aria-hidden="true"></div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useTheme } from '@/composables/useTheme'
import { tacticalCoverRenderer } from '@/gl/cover/TacticalCoverRenderer'
import { hashInt } from '@/gl/utils/math'

const props = withDefaults(
  defineProps<{
    seed: number
    topicId?: number | null
    code?: string
    label?: string
    alt?: string
    compact?: boolean
  }>(),
  {
    topicId: 1,
    alt: '战术生成封面',
    compact: false,
  },
)

const { isDark } = useTheme()
const coverUrl = ref<string | null>(null)

const svgShiftX = computed(() => 220 + (hashInt(props.seed) % 200))
const svgShiftY = computed(() => 120 + (hashInt((props.topicId ?? 1) + 9) % 120))

function generate() {
  coverUrl.value = tacticalCoverRenderer.render(props.seed, props.topicId ?? 1, !isDark.value)
}

onMounted(generate)
watch([() => props.seed, () => props.topicId, isDark], generate)
</script>

<style scoped>
.tactical-cover {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: var(--bg-void);
  border-bottom: 1px solid var(--border-hairline);
}

.tactical-cover.compact {
  aspect-ratio: 16 / 10;
  border-bottom: 0;
  border-right: 1px solid var(--border-hairline);
}

.cover-img,
.cover-svg {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 520ms var(--ease-snap);
}

.cover-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 0.75rem 0.9rem;
  background: linear-gradient(180deg, rgba(11, 9, 12, 0.35), transparent 45%, rgba(11, 9, 12, 0.55));
  pointer-events: none;
}

.cover-code {
  align-self: flex-start;
  padding: 0.16rem 0.48rem;
  background: rgba(11, 9, 12, 0.72);
  border: 1px solid var(--border-accent);
  color: var(--eva-amber);
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.12em;
}

.cover-label {
  align-self: flex-end;
  padding: 0.16rem 0.52rem;
  background: rgba(11, 9, 12, 0.72);
  border: 1px solid rgba(244, 239, 234, 0.2);
  color: #f4efea;
  font-family: var(--font-mono);
  font-size: 0.68rem;
}

.cover-scan {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    transparent 0%,
    rgba(255, 107, 26, 0.18) 50%,
    transparent 100%
  );
  transform: translateY(-100%);
  pointer-events: none;
}

:deep(*:hover) .cover-img,
.tactical-cover:hover .cover-img {
  transform: scale(1.05);
}

.tactical-cover:hover .cover-scan {
  transform: translateY(100%);
  transition: transform 700ms var(--ease-tactical);
}
</style>
