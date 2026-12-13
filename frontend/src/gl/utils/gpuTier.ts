import { getGPUTier } from 'detect-gpu'
import type { QualityTier } from '../types'

export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    return Boolean(gl)
  } catch {
    return false
  }
}

export function getForcedTierFromUrl(): QualityTier | null {
  if (typeof window === 'undefined') return null
  const param = new URLSearchParams(window.location.search).get('glTier')
  if (param === '0' || param === '1' || param === '2' || param === '3') {
    return Number(param) as QualityTier
  }
  return null
}

export function isPerfOverlayEnabled(): boolean {
  if (typeof window === 'undefined') return false
  return new URLSearchParams(window.location.search).get('perf') === '1'
}

export async function detectQualityTier(): Promise<QualityTier> {
  const forced = getForcedTierFromUrl()
  if (forced !== null) return forced

  if (!isWebGLAvailable()) return 0

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reduced) return 1

  try {
    const result = await getGPUTier({ failIfMajorPerformanceCaveat: false })
    if (result.tier <= 0) return 0
    if (result.isMobile) {
      return result.tier >= 2 ? 2 : 1
    }
    if (result.tier >= 3) return 3
    if (result.tier === 2) return 2
    return 1
  } catch {
    const isMobile = window.matchMedia?.('(max-width: 768px)').matches
    return isMobile ? 1 : 2
  }
}
