import * as THREE from 'three'
import type { GlPalette, QualityTier } from './types'

export abstract class BaseScene {
  readonly scene = new THREE.Scene()
  readonly camera: THREE.PerspectiveCamera
  protected tier: QualityTier
  protected width = 1
  protected height = 1
  protected themeMix = 0 // 0 = dark, 1 = light
  protected targetThemeMix = 0
  protected pointer = new THREE.Vector2(0, 0)
  protected smoothPointer = new THREE.Vector2(0, 0)

  constructor(tier: QualityTier, aspect = 16 / 9) {
    this.tier = tier
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 100)
    this.camera.position.set(0, 0, 7)
  }

  abstract mount(): void
  abstract update(dt: number, elapsed: number): void
  abstract applyPalette(palette: GlPalette): void

  resize(width: number, height: number): void {
    this.width = Math.max(1, width)
    this.height = Math.max(1, height)
    this.camera.aspect = this.width / this.height
    this.camera.updateProjectionMatrix()
  }

  setPointer(ndcX: number, ndcY: number): void {
    this.pointer.set(ndcX, ndcY)
  }

  setThemeTarget(isLight: boolean): void {
    this.targetThemeMix = isLight ? 1 : 0
  }

  /** 是否允许当前帧跳过渲染（如文章详情页静止省电） */
  shouldRender(): boolean {
    return true
  }

  dispose(): void {
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) {
        ;(obj as THREE.Mesh).geometry.dispose()
      }
      const mat = (obj as THREE.Mesh).material
      if (Array.isArray(mat)) {
        mat.forEach((m) => m.dispose())
      } else if (mat) {
        mat.dispose()
      }
    })
  }
}
