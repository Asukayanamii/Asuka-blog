<template>
  <div class="bg-gl-wrapper" :class="{ 'is-pointer': Boolean(hoveredStar) }" aria-hidden="true">
    <canvas v-if="!isFallback" ref="canvasRef" class="bg-gl-canvas"></canvas>

    <!-- Tier 0 Static EVA-02 Tactical SVG Fallback (Zero WebGL overhead) -->
    <div v-else class="bg-svg-fallback">
      <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="eva-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="currentColor" stroke-width="0.6" opacity="0.16" />
          </pattern>
        </defs>
        <rect width="1200" height="800" fill="url(#eva-grid)" />
        <g transform="translate(860 390)" fill="none">
          <polygon points="0,-240 170,-170 240,0 170,170 0,240 -170,170 -240,0 -170,-170" stroke="var(--eva-red)" stroke-width="1.4" opacity="0.45" />
          <polygon points="0,-180 127,-127 180,0 127,127 0,180 -127,127 -180,0 -127,-127" stroke="var(--eva-orange)" stroke-width="1" opacity="0.38" />
          <polygon points="0,-115 81,-81 115,0 81,81 0,115 -81,81 -115,0 -81,-81" stroke="var(--eva-amber)" stroke-width="1" opacity="0.45" />
        </g>
      </svg>
    </div>

    <StarTooltipOverlay />

    <!-- Debug Telemetry (?perf=1) -->
    <Teleport to="body">
      <div v-if="showPerf && perfStats" class="perf-hud chamfer-sm">
        <span>FPS {{ perfStats.fps }}</span>
        <span>TIER {{ perfStats.tier }}</span>
        <span>DRAW {{ perfStats.calls }}</span>
        <span>TRI {{ perfStats.triangles }}</span>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import StarTooltipOverlay from '@/components/gl/StarTooltipOverlay.vue'
import { useTheme } from '@/composables/useTheme'
import { subscribeFrame } from '@/composables/useLenis'
import {
  setEngineInstance,
  setHoveredStar,
  setPerfSnapshot,
  switchEngineScene,
  syncEngineTheme,
  useEngine,
} from '@/composables/useEngine'
import { setArticleTransitionId } from '@/composables/useViewTransition'
import { detectQualityTier, isPerfOverlayEnabled } from '@/gl/utils/gpuTier'
import type { Engine } from '@/gl/Engine'
import type { SceneId } from '@/gl/types'
import { pushToast } from '@/utils/toastBus'

const route = useRoute()
const router = useRouter()
const { isDark } = useTheme()
const { hoveredStar, perfStats } = useEngine()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const isFallback = ref(false)
const showPerf = ref(false)

let engine: Engine | null = null
let unsubscribeTick: (() => void) | null = null
let destroyed = false

function resolveSceneId(): SceneId {
  const metaScene = route.meta.scene
  if (metaScene === 'home' || metaScene === 'ambient' || metaScene === 'reading') {
    return metaScene
  }
  return 'ambient'
}

watch(
  () => route.fullPath,
  () => {
    switchEngineScene(resolveSceneId())
  },
)

watch(isDark, async () => {
  await nextTick()
  syncEngineTheme()
})

onMounted(async () => {
  showPerf.value = isPerfOverlayEnabled()
  const tier = await detectQualityTier()
  if (destroyed) return

  if (tier === 0) {
    isFallback.value = true
    setEngineInstance(null, 0)
    return
  }

  // Dynamic import keeps three.js + postprocessing completely out of initial LCP bundle
  const { Engine: EngineCtor } = await import('@/gl/Engine')
  if (destroyed || !canvasRef.value) return

  engine = new EngineCtor(canvasRef.value, tier, {
    onStarHover: (payload) => {
      setHoveredStar(payload)
    },
    onStarClick: (article, isDemo) => {
      setHoveredStar(null)
      if (isDemo) {
        pushToast(`示例节点：${article.title}（跳转文章归档查看全部）`, 'info')
        router.push({ name: 'articles' })
      } else {
        setArticleTransitionId(article.id)
        router.push({ name: 'articleDetail', params: { id: article.id } })
      }
    },
    onPerf: showPerf.value ? (stats) => setPerfSnapshot(stats) : undefined,
  })

  engine.setScene(resolveSceneId())
  setEngineInstance(engine, tier)

  unsubscribeTick = subscribeFrame((dt, elapsed) => {
    engine?.tick(dt, elapsed)
  })
})

onUnmounted(() => {
  destroyed = true
  unsubscribeTick?.()
  unsubscribeTick = null
  engine?.dispose()
  engine = null
  setEngineInstance(null, 0)
  setHoveredStar(null)
})
</script>

<style scoped>
.bg-gl-wrapper {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}

.bg-gl-wrapper.is-pointer {
  cursor: pointer;
}

.bg-gl-canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.bg-svg-fallback {
  position: absolute;
  inset: 0;
  color: var(--ink-muted);
  background: var(--bg-void);
}

.bg-svg-fallback svg {
  width: 100%;
  height: 100%;
}

.perf-hud {
  position: fixed;
  bottom: 1rem;
  left: 1rem;
  z-index: 90;
  display: flex;
  gap: 0.75rem;
  padding: 0.35rem 0.75rem;
  background: var(--bg-glass);
  border: 1px solid var(--border-amber);
  color: var(--eva-amber);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  backdrop-filter: blur(8px);
}
</style>
