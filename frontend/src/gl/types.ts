import type * as THREE from 'three'
import type { ArticleGraphNode, TopicStat } from '@/types/blog'

export type SceneId = 'home' | 'ambient' | 'reading'
export type QualityTier = 0 | 1 | 2 | 3

export interface GlPalette {
  bg: string
  corePrimary: string
  coreHot: string
  coreGold: string
  sensor: string
  grid: string
  isLight: boolean
}

export interface StarHoverPayload {
  article: ArticleGraphNode
  screenX: number
  screenY: number
  isDemo?: boolean
}

export interface PerfSnapshot {
  fps: number
  tier: QualityTier
  calls: number
  triangles: number
}

export interface EngineCallbacks {
  onStarHover?: (payload: StarHoverPayload | null) => void
  onStarClick?: (article: ArticleGraphNode, isDemo: boolean) => void
  onPerf?: (stats: PerfSnapshot) => void
}

export interface ConstellationTopicCluster {
  topicId: number
  topicName: string
  articleCount: number
  center: THREE.Vector3
  colorMix: number
}

export interface ConstellationStarNode {
  article: ArticleGraphNode
  position: THREE.Vector3
  scale: number
  colorMix: number
  isDemo: boolean
}

export interface ConstellationLayoutResult {
  clusters: ConstellationTopicCluster[]
  stars: ConstellationStarNode[]
  edgePositions: Float32Array
  isDemo: boolean
}
