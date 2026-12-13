import * as THREE from 'three'
import { BaseScene } from '../BaseScene'
import type { GlPalette, QualityTier } from '../types'
import { createSeededRandom, damp } from '../utils/math'

/**
 * 文章详情页专用极静场景：
 * 保持极低透明度微粒，鼠标静止超过 2.2 秒自动冻结帧以实现零 GPU 占用。
 */
export class SubtleGridScene extends BaseScene {
  private points: THREE.Points | null = null
  private pointsMat: THREE.PointsMaterial | null = null
  private idleSeconds = 0
  private dirty = true

  constructor(tier: QualityTier, aspect: number) {
    super(tier, aspect)
    this.camera.position.set(0, 0, 8)
  }

  mount(): void {
    const count = 220
    const rand = createSeededRandom(404)
    const positions = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      positions[i3] = (rand() - 0.5) * 18
      positions[i3 + 1] = (rand() - 0.5) * 12
      positions[i3 + 2] = (rand() - 0.5) * 8 - 2
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    this.pointsMat = new THREE.PointsMaterial({
      color: '#ff6b1a',
      size: 0.04,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    })

    this.points = new THREE.Points(geo, this.pointsMat)
    this.scene.add(this.points)
  }

  override setPointer(ndcX: number, ndcY: number): void {
    super.setPointer(ndcX, ndcY)
    this.idleSeconds = 0
    this.dirty = true
  }

  applyPalette(palette: GlPalette): void {
    this.setThemeTarget(palette.isLight)
    if (this.pointsMat) {
      this.pointsMat.color.set(palette.corePrimary)
      this.pointsMat.opacity = palette.isLight ? 0.14 : 0.18
    }
    this.idleSeconds = 0
    this.dirty = true
  }

  override shouldRender(): boolean {
    return this.dirty || this.idleSeconds < 2.2
  }

  update(dt: number, _elapsed: number): void {
    this.idleSeconds += dt
    this.dirty = false
    this.smoothPointer.x = damp(this.smoothPointer.x, this.pointer.x, 3, dt)
    this.smoothPointer.y = damp(this.smoothPointer.y, this.pointer.y, 3, dt)

    if (this.points) {
      this.points.position.x = this.smoothPointer.x * 0.15
      this.points.position.y = this.smoothPointer.y * 0.12
    }
  }
}
