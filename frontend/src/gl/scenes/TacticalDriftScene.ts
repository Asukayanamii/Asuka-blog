import * as THREE from 'three'
import { BaseScene } from '../BaseScene'
import type { GlPalette, QualityTier } from '../types'
import { createSeededRandom, damp } from '../utils/math'

export class TacticalDriftScene extends BaseScene {
  private points: THREE.Points | null = null
  private pointsMat: THREE.PointsMaterial | null = null
  private grid: THREE.GridHelper | null = null
  private ring: THREE.LineLoop | null = null
  private ringMat: THREE.LineBasicMaterial | null = null

  constructor(tier: QualityTier, aspect: number) {
    super(tier, aspect)
    this.camera.position.set(0, 1.4, 7.2)
  }

  mount(): void {
    const count = this.tier >= 3 ? 900 : this.tier === 2 ? 550 : 280
    const rand = createSeededRandom(902)
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)

    const cRed = new THREE.Color('#e62e2d')
    const cOrange = new THREE.Color('#ff6b1a')
    const cGold = new THREE.Color('#ffb020')
    const tmp = new THREE.Color()

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      positions[i3] = (rand() - 0.5) * 20
      positions[i3 + 1] = (rand() - 0.5) * 12
      positions[i3 + 2] = (rand() - 0.5) * 12 - 2

      const r = rand()
      tmp.copy(r < 0.5 ? cRed : r < 0.85 ? cOrange : cGold)
      colors[i3] = tmp.r
      colors[i3 + 1] = tmp.g
      colors[i3 + 2] = tmp.b
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    this.pointsMat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
    this.points = new THREE.Points(geo, this.pointsMat)
    this.scene.add(this.points)

    // Subtle tilted perspective tactical floor grid
    this.grid = new THREE.GridHelper(28, 28, '#e62e2d', '#2b1920')
    this.grid.position.y = -3.4
    const gridMat = this.grid.material as THREE.Material | THREE.Material[]
    if (Array.isArray(gridMat)) {
      gridMat.forEach((m) => {
        m.transparent = true
        m.opacity = 0.22
      })
    } else {
      gridMat.transparent = true
      gridMat.opacity = 0.22
    }
    this.scene.add(this.grid)

    // Distant octagonal horizon reticle
    const octPts: THREE.Vector3[] = []
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8
      octPts.push(new THREE.Vector3(Math.cos(a) * 3.8, Math.sin(a) * 3.8, -4.5))
    }
    const octGeo = new THREE.BufferGeometry().setFromPoints(octPts)
    this.ringMat = new THREE.LineBasicMaterial({
      color: '#ff6b1a',
      transparent: true,
      opacity: 0.16,
    })
    this.ring = new THREE.LineLoop(octGeo, this.ringMat)
    this.scene.add(this.ring)
  }

  applyPalette(palette: GlPalette): void {
    this.setThemeTarget(palette.isLight)
    if (this.pointsMat) {
      this.pointsMat.opacity = palette.isLight ? 0.34 : 0.46
    }
    if (this.ringMat) {
      this.ringMat.color.set(palette.coreHot)
      this.ringMat.opacity = palette.isLight ? 0.18 : 0.16
    }
    if (this.grid) {
      this.scene.remove(this.grid)
      this.grid.geometry.dispose()
      const oldMat = this.grid.material
      if (Array.isArray(oldMat)) oldMat.forEach((m) => m.dispose())
      else oldMat.dispose()

      this.grid = new THREE.GridHelper(28, 28, palette.corePrimary, palette.grid)
      this.grid.position.y = -3.4
      const mats = this.grid.material
      if (Array.isArray(mats)) {
        mats.forEach((m) => {
          m.transparent = true
          m.opacity = palette.isLight ? 0.24 : 0.2
        })
      } else {
        mats.transparent = true
        mats.opacity = palette.isLight ? 0.24 : 0.2
      }
      this.scene.add(this.grid)
    }
  }

  update(dt: number, elapsed: number): void {
    this.smoothPointer.x = damp(this.smoothPointer.x, this.pointer.x, 3.5, dt)
    this.smoothPointer.y = damp(this.smoothPointer.y, this.pointer.y, 3.5, dt)

    if (this.points) {
      this.points.rotation.y = elapsed * 0.025
      this.points.position.x = this.smoothPointer.x * 0.3
      this.points.position.y = this.smoothPointer.y * 0.2
    }
    if (this.ring) {
      this.ring.rotation.z = elapsed * 0.03
    }

    this.camera.position.x = damp(this.camera.position.x, this.smoothPointer.x * 0.35, 3, dt)
    this.camera.position.y = damp(this.camera.position.y, 1.35 + this.smoothPointer.y * 0.25, 3, dt)
    this.camera.lookAt(0, -0.3, -2)
  }
}
