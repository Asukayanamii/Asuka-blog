import { ref, shallowRef } from 'vue'
import type { Engine } from '@/gl/Engine'
import type { PerfSnapshot, QualityTier, SceneId, StarHoverPayload } from '@/gl/types'
import type { ArticleGraphNode, TopicStat } from '@/types/blog'

const engineInstance = shallowRef<Engine | null>(null)
const qualityTier = ref<QualityTier | null>(null)
const hoveredStar = ref<StarHoverPayload | null>(null)
const perfStats = ref<PerfSnapshot | null>(null)
const activeScene = ref<SceneId>('home')

let pendingGraph: { topics: TopicStat[]; articles: ArticleGraphNode[] } | null = null
let pendingScroll: { morph: number; exit: number } | null = null

export function setEngineInstance(instance: Engine | null, tier: QualityTier) {
  engineInstance.value = instance
  qualityTier.value = tier
  if (instance) {
    instance.setScene(activeScene.value)
    if (pendingGraph) {
      instance.setHomeGraphData(pendingGraph.topics, pendingGraph.articles)
    }
    if (pendingScroll) {
      instance.setHomeScroll(pendingScroll.morph, pendingScroll.exit)
    }
  }
}

export function switchEngineScene(id: SceneId) {
  activeScene.value = id
  engineInstance.value?.setScene(id)
}

export function syncEngineTheme() {
  engineInstance.value?.syncTheme()
}

export function updateHomeScroll(morph: number, exit: number) {
  pendingScroll = { morph, exit }
  engineInstance.value?.setHomeScroll(morph, exit)
}

export function updateHomeGraphData(topics: TopicStat[], articles: ArticleGraphNode[]) {
  pendingGraph = { topics, articles }
  engineInstance.value?.setHomeGraphData(topics, articles)
}

export function focusHomeTopic(topicId: number | null) {
  engineInstance.value?.focusHomeTopic(topicId)
}

export function setHoveredStar(payload: StarHoverPayload | null) {
  hoveredStar.value = payload
}

export function setPerfSnapshot(stats: PerfSnapshot | null) {
  perfStats.value = stats
}

export function useEngine() {
  return {
    engineInstance,
    qualityTier,
    hoveredStar,
    perfStats,
    activeScene,
    switchEngineScene,
    syncEngineTheme,
    updateHomeScroll,
    updateHomeGraphData,
    focusHomeTopic,
  }
}
