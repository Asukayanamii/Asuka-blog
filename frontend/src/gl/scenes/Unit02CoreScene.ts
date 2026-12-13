import * as THREE from 'three'
import gsap from 'gsap'
import { BaseScene } from '../BaseScene'
import type {
  ConstellationLayoutResult,
  EngineCallbacks,
  GlPalette,
  QualityTier,
  StarHoverPayload,
} from '../types'
import type { ArticleGraphNode, TopicStat } from '@/types/blog'
import { buildConstellationLayout } from '../utils/constellationLayout'
import { createSeededRandom, damp } from '../utils/math'

import coreVert from '../shaders/core.vert'
import coreFrag from '../shaders/core.frag'
import atFieldVert from '../shaders/atFieldRing.vert'
import atFieldFrag from '../shaders/atFieldRing.frag'
import particleVert from '../shaders/particleMorph.vert'
import particleFrag from '../shaders/particleMorph.frag'

export class Unit02CoreScene extends BaseScene {
  private callbacks: EngineCallbacks
  private coreGroup = new THREE.Group()
  private matrixGroup = new THREE.Group()

  private coreMesh: THREE.Mesh | null = null
  private coreMat: THREE.ShaderMaterial | null = null
  private cageLines: THREE.LineSegments | null = null
  private cageMat: THREE.LineBasicMaterial | null = null
  private ringMats: THREE.ShaderMaterial[] = []
  private ringMeshes: THREE.Mesh[] = []

  private particlePoints: THREE.Points | null = null
  private particleMat: THREE.ShaderMaterial | null = null
  private particleCount: number

  private starMesh: THREE.InstancedMesh | null = null
  private starMat: THREE.MeshStandardMaterial | null = null
  private edgeLines: THREE.LineSegments | null = null
  private edgeMat: THREE.LineBasicMaterial | null = null

  private layout: ConstellationLayoutResult
  private raycaster = new THREE.Raycaster()
  private dummy = new THREE.Object3D()
  private tmpVec = new THREE.Vector3()
  private hoveredIndex = -1
  private focusedTopicId: number | null = null

  private morph = 0
  private targetMorph = 0
  private exit = 0
  private targetExit = 0
  private pulse = 0
  private pixelRatio = 1
  private isFlying = false

  private colorRed = new THREE.Color('#e62e2d')
  private colorOrange = new THREE.Color('#ff6b1a')
  private colorGold = new THREE.Color('#ffb020')
  private colorSensor = new THREE.Color('#38e58c')
  private colorBg = new THREE.Color('#0b090c')

  constructor(tier: QualityTier, aspect: number, callbacks: EngineCallbacks = {}) {
    super(tier, aspect)
    this.callbacks = callbacks
    this.particleCount = tier >= 3 ? 4200 : tier === 2 ? 2400 : 1000
    this.layout = buildConstellationLayout([], [])
    this.camera.position.set(-1.1, 0.12, 6.2)
  }

  mount(): void {
    const ambient = new THREE.AmbientLight('#ffffff', 1.2)
    const dirLight = new THREE.DirectionalLight('#ff9a5a', 2.2)
    dirLight.position.set(4, 6, 8)
    const rimLight = new THREE.PointLight('#e62e2d', 4, 24)
    rimLight.position.set(-4, -2, 4)
    this.scene.add(ambient, dirLight, rimLight)

    this.scene.add(this.coreGroup)
    this.scene.add(this.matrixGroup)

    this.buildCoreCrystal()
    this.buildAtFieldRings()
    this.buildParticleCloud()
    this.rebuildStarsAndEdges()
  }

  private buildCoreCrystal(): void {
    const detail = this.tier >= 3 ? 5 : 4
    const geo = new THREE.IcosahedronGeometry(1.32, detail)
    this.coreMat = new THREE.ShaderMaterial({
      vertexShader: coreVert,
      fragmentShader: coreFrag,
      transparent: true,
      depthWrite: true,
      uniforms: {
        uTime: { value: 0 },
        uThemeMix: { value: 0 },
        uMorph: { value: 0 },
        uPulse: { value: 0 },
        uPointer: { value: new THREE.Vector2() },
        uColorRed: { value: this.colorRed.clone() },
        uColorOrange: { value: this.colorOrange.clone() },
        uColorGold: { value: this.colorGold.clone() },
        uColorBg: { value: this.colorBg.clone() },
      },
    })
    this.coreMesh = new THREE.Mesh(geo, this.coreMat)
    this.coreGroup.add(this.coreMesh)

    // Outer sharp armored wireframe cage
    const cageGeo = new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.58, 1))
    this.cageMat = new THREE.LineBasicMaterial({
      color: this.colorOrange,
      transparent: true,
      opacity: 0.42,
    })
    this.cageLines = new THREE.LineSegments(cageGeo, this.cageMat)
    this.coreGroup.add(this.cageLines)
  }

  private buildAtFieldRings(): void {
    const planeGeo = new THREE.PlaneGeometry(6.8, 6.8)
    const tilts: Array<[number, number, number]> = [
      [0.18, -0.22, -0.35],
      [-0.24, 0.28, 0.15],
      [0.08, 0.12, -0.75],
    ]

    tilts.forEach(([rx, ry, z], idx) => {
      const mat = new THREE.ShaderMaterial({
        vertexShader: atFieldVert,
        fragmentShader: atFieldFrag,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.NormalBlending,
        uniforms: {
          uTime: { value: 0 },
          uThemeMix: { value: 0 },
          uMorph: { value: 0 },
          uExit: { value: 0 },
          uRingIndex: { value: idx },
          uPulse: { value: 0 },
          uColorRed: { value: this.colorRed.clone() },
          uColorOrange: { value: this.colorOrange.clone() },
          uColorGold: { value: this.colorGold.clone() },
        },
      })
      const mesh = new THREE.Mesh(planeGeo, mat)
      mesh.rotation.set(rx, ry, 0)
      mesh.position.set(0, 0, z)
      this.ringMats.push(mat)
      this.ringMeshes.push(mesh)
      this.coreGroup.add(mesh)
    })
  }

  private buildParticleCloud(): void {
    const count = this.particleCount
    const rand = createSeededRandom(202602)

    const posCore = new Float32Array(count * 3)
    const posConstellation = new Float32Array(count * 3)
    const posDrift = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const colorMix = new Float32Array(count)
    const seeds = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      // 1. Core orbital torus/shell around Unit-02 prism
      const u = rand() * Math.PI * 2
      const v = Math.acos(2 * rand() - 1)
      const shellR = rand() > 0.35 ? 1.85 + rand() * 2.1 : 1.1 + rand() * 0.75
      posCore[i3] = Math.sin(v) * Math.cos(u) * shellR
      posCore[i3 + 1] = Math.cos(v) * shellR * 0.86
      posCore[i3 + 2] = Math.sin(v) * Math.sin(u) * shellR

      // 3. Quiet wide ambient drift field for Projects & Logs
      posDrift[i3] = (rand() - 0.5) * 18
      posDrift[i3 + 1] = (rand() - 0.5) * 11
      posDrift[i3 + 2] = (rand() - 0.5) * 10 - 2.2

      sizes[i] = 1.6 + Math.pow(rand(), 2.2) * 3.8
      colorMix[i] = rand()
      seeds[i] = rand()
    }

    this.fillConstellationParticleTargets(posConstellation)

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(posCore.slice(), 3))
    geo.setAttribute('aPosCore', new THREE.BufferAttribute(posCore, 3))
    geo.setAttribute('aPosConstellation', new THREE.BufferAttribute(posConstellation, 3))
    geo.setAttribute('aPosDrift', new THREE.BufferAttribute(posDrift, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geo.setAttribute('aColorMix', new THREE.BufferAttribute(colorMix, 1))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))

    this.particleMat = new THREE.ShaderMaterial({
      vertexShader: particleVert,
      fragmentShader: particleFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: this.pixelRatio },
        uThemeMix: { value: 0 },
        uMorph: { value: 0 },
        uExit: { value: 0 },
        uPointer: { value: new THREE.Vector2() },
        uColorRed: { value: this.colorRed.clone() },
        uColorOrange: { value: this.colorOrange.clone() },
        uColorGold: { value: this.colorGold.clone() },
        uColorSensor: { value: this.colorSensor.clone() },
      },
    })

    this.particlePoints = new THREE.Points(geo, this.particleMat)
    this.scene.add(this.particlePoints)
  }

  private fillConstellationParticleTargets(target: Float32Array): void {
    const count = this.particleCount
    const rand = createSeededRandom(4202)
    const clusters = this.layout.clusters
    const stars = this.layout.stars

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      if (clusters.length > 0 && rand() < 0.78) {
        const useStar = stars.length > 0 && rand() < 0.55
        const anchor = useStar
          ? stars[Math.floor(rand() * stars.length)].position
          : clusters[Math.floor(rand() * clusters.length)].center
        const spread = useStar ? 0.42 : 1.15
        const theta = rand() * Math.PI * 2
        const phi = Math.acos(2 * rand() - 1)
        const r = Math.pow(rand(), 0.65) * spread
        target[i3] = anchor.x + Math.sin(phi) * Math.cos(theta) * r
        target[i3 + 1] = anchor.y + Math.cos(phi) * r * 0.72
        target[i3 + 2] = anchor.z + Math.sin(phi) * Math.sin(theta) * r
      } else {
        target[i3] = (rand() - 0.5) * 14
        target[i3 + 1] = (rand() - 0.5) * 8.5
        target[i3 + 2] = (rand() - 0.5) * 7 - 1.5
      }
    }
  }

  private rebuildStarsAndEdges(): void {
    if (this.starMesh) {
      this.matrixGroup.remove(this.starMesh)
      this.starMesh.geometry.dispose()
      this.starMesh = null
    }
    if (this.edgeLines) {
      this.matrixGroup.remove(this.edgeLines)
      this.edgeLines.geometry.dispose()
      this.edgeLines = null
    }

    const stars = this.layout.stars
    if (stars.length === 0) return

    const octGeo = new THREE.OctahedronGeometry(0.115, 0)
    if (!this.starMat) {
      this.starMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        emissive: this.colorOrange,
        emissiveIntensity: 0.75,
        roughness: 0.22,
        metalness: 0.55,
        transparent: true,
        opacity: 0,
      })
    }

    this.starMesh = new THREE.InstancedMesh(octGeo, this.starMat, stars.length)
    const colorTmp = new THREE.Color()

    stars.forEach((star, i) => {
      this.dummy.position.copy(star.position)
      this.dummy.scale.setScalar(star.scale)
      this.dummy.rotation.set(i * 0.4, i * 0.7, 0)
      this.dummy.updateMatrix()
      this.starMesh!.setMatrixAt(i, this.dummy.matrix)

      colorTmp.copy(this.colorRed).lerp(this.colorGold, star.colorMix)
      this.starMesh!.setColorAt(i, colorTmp)
    })

    this.starMesh.instanceMatrix.needsUpdate = true
    if (this.starMesh.instanceColor) this.starMesh.instanceColor.needsUpdate = true
    this.matrixGroup.add(this.starMesh)

    if (this.layout.edgePositions.length > 0) {
      const lineGeo = new THREE.BufferGeometry()
      lineGeo.setAttribute('position', new THREE.BufferAttribute(this.layout.edgePositions, 3))
      if (!this.edgeMat) {
        this.edgeMat = new THREE.LineBasicMaterial({
          color: this.colorOrange,
          transparent: true,
          opacity: 0,
        })
      }
      this.edgeLines = new THREE.LineSegments(lineGeo, this.edgeMat)
      this.matrixGroup.add(this.edgeLines)
    }
  }

  setGraphData(topics: TopicStat[], articles: ArticleGraphNode[]): void {
    this.layout = buildConstellationLayout(topics, articles)
    this.rebuildStarsAndEdges()

    if (this.particlePoints) {
      const attr = this.particlePoints.geometry.getAttribute(
        'aPosConstellation',
      ) as THREE.BufferAttribute | undefined
      if (attr) {
        this.fillConstellationParticleTargets(attr.array as Float32Array)
        attr.needsUpdate = true
      }
    }
  }

  setScrollState(morph: number, exit: number): void {
    this.targetMorph = Math.min(1, Math.max(0, morph))
    this.targetExit = Math.min(1, Math.max(0, exit))
  }

  setPixelRatio(dpr: number): void {
    this.pixelRatio = dpr
    if (this.particleMat) {
      this.particleMat.uniforms.uPixelRatio.value = dpr
    }
  }

  focusTopic(topicId: number | null): void {
    this.focusedTopicId = topicId
    this.triggerPulse(0.65)
  }

  triggerPulse(strength = 1.0): void {
    this.pulse = Math.max(this.pulse, strength)
  }

  applyPalette(palette: GlPalette): void {
    this.colorRed.set(palette.corePrimary)
    this.colorOrange.set(palette.coreHot)
    this.colorGold.set(palette.coreGold)
    this.colorSensor.set(palette.sensor)
    this.colorBg.set(palette.bg)
    this.setThemeTarget(palette.isLight)

    if (this.coreMat) {
      this.coreMat.uniforms.uColorRed.value.copy(this.colorRed)
      this.coreMat.uniforms.uColorOrange.value.copy(this.colorOrange)
      this.coreMat.uniforms.uColorGold.value.copy(this.colorGold)
      this.coreMat.uniforms.uColorBg.value.copy(this.colorBg)
    }
    if (this.cageMat) {
      this.cageMat.color.copy(this.colorOrange)
    }
    for (const mat of this.ringMats) {
      mat.uniforms.uColorRed.value.copy(this.colorRed)
      mat.uniforms.uColorOrange.value.copy(this.colorOrange)
      mat.uniforms.uColorGold.value.copy(this.colorGold)
    }
    if (this.particleMat) {
      this.particleMat.uniforms.uColorRed.value.copy(this.colorRed)
      this.particleMat.uniforms.uColorOrange.value.copy(this.colorOrange)
      this.particleMat.uniforms.uColorGold.value.copy(this.colorGold)
      this.particleMat.uniforms.uColorSensor.value.copy(this.colorSensor)
      this.particleMat.blending = palette.isLight ? THREE.NormalBlending : THREE.AdditiveBlending
      this.particleMat.needsUpdate = true
    }
    if (this.starMat) {
      this.starMat.emissive.copy(this.colorOrange)
      this.starMat.emissiveIntensity = palette.isLight ? 0.35 : 0.8
    }
    if (this.edgeMat) {
      this.edgeMat.color.copy(this.colorOrange)
    }
  }

  handleClick(): boolean {
    if (this.tier < 2 || this.hoveredIndex < 0 || this.morph < 0.42 || this.exit > 0.45) {
      return false
    }
    const star = this.layout.stars[this.hoveredIndex]
    if (!star) return false

    this.triggerPulse(1.0)
    if (star.isDemo) {
      this.callbacks.onStarClick?.(star.article, true)
      return true
    }

    // Dramatic camera fly-in before routing to article detail
    this.isFlying = true
    const targetPos = star.position.clone()
    gsap.to(this.camera.position, {
      x: targetPos.x * 0.72,
      y: targetPos.y * 0.72,
      z: Math.max(2.2, targetPos.z + 2.4),
      duration: 0.55,
      ease: 'power3.in',
      onComplete: () => {
        this.isFlying = false
        this.callbacks.onStarClick?.(star.article, false)
      },
    })
    return true
  }

  update(dt: number, elapsed: number): void {
    this.morph = damp(this.morph, this.targetMorph, 6.5, dt)
    this.exit = damp(this.exit, this.targetExit, 6.0, dt)
    this.themeMix = damp(this.themeMix, this.targetThemeMix, 5.5, dt)
    this.pulse = damp(this.pulse, 0, 4.2, dt)
    this.smoothPointer.x = damp(this.smoothPointer.x, this.pointer.x, 5.0, dt)
    this.smoothPointer.y = damp(this.smoothPointer.y, this.pointer.y, 5.0, dt)

    // Responsive hero horizontal offset (desktop keeps core right of typography)
    const isDesktop = this.width >= 960
    const heroOffsetX = isDesktop ? 1.55 : 0.0
    const heroOffsetY = isDesktop ? 0.05 : -0.35

    this.coreGroup.position.x = heroOffsetX * (1 - this.morph)
    this.coreGroup.position.y = heroOffsetY * (1 - this.morph)

    // Core & wireframe counter-rotation
    if (this.coreMesh) {
      this.coreMesh.rotation.y = elapsed * 0.24 + this.smoothPointer.x * 0.35
      this.coreMesh.rotation.x = Math.sin(elapsed * 0.32) * 0.16 - this.smoothPointer.y * 0.28
      this.coreMesh.visible = this.morph < 0.85
    }
    if (this.cageLines && this.cageMat) {
      this.cageLines.rotation.y = -elapsed * 0.16 - this.smoothPointer.x * 0.22
      this.cageLines.rotation.z = elapsed * 0.08
      const scale = 1 + this.morph * 0.9
      this.cageLines.scale.setScalar(scale)
      this.cageMat.opacity = Math.max(0, (1 - this.morph * 1.45) * 0.44)
      this.cageLines.visible = this.cageMat.opacity > 0.01
    }

    // Update core shader uniforms
    if (this.coreMat) {
      this.coreMat.uniforms.uTime.value = elapsed
      this.coreMat.uniforms.uThemeMix.value = this.themeMix
      this.coreMat.uniforms.uMorph.value = this.morph
      this.coreMat.uniforms.uPulse.value = this.pulse
      this.coreMat.uniforms.uPointer.value.copy(this.smoothPointer)
    }

    // Update 3 A.T. Field Octagon Rings
    this.ringMats.forEach((mat, i) => {
      mat.uniforms.uTime.value = elapsed
      mat.uniforms.uThemeMix.value = this.themeMix
      mat.uniforms.uMorph.value = this.morph
      mat.uniforms.uExit.value = this.exit
      mat.uniforms.uPulse.value = this.pulse
      const mesh = this.ringMeshes[i]
      if (mesh) {
        mesh.position.z = -0.35 + i * 0.35 - this.morph * (0.9 + i * 0.55)
        mesh.rotation.x = (i === 1 ? -0.24 : 0.18) - this.smoothPointer.y * 0.18
        mesh.rotation.y = (i === 1 ? 0.28 : -0.22) + this.smoothPointer.x * 0.22
      }
    })

    // Update GPU morph particles
    if (this.particleMat) {
      this.particleMat.uniforms.uTime.value = elapsed
      this.particleMat.uniforms.uThemeMix.value = this.themeMix
      this.particleMat.uniforms.uMorph.value = this.morph
      this.particleMat.uniforms.uExit.value = this.exit
      this.particleMat.uniforms.uPointer.value.copy(this.smoothPointer)
    }

    // Matrix star nodes visibility, gentle rotation & topic filter highlight
    const matrixReveal = THREE.MathUtils.smoothstep(this.morph, 0.32, 0.85) * (1 - this.exit * 0.92)
    this.matrixGroup.rotation.y = Math.sin(elapsed * 0.14) * 0.14 + this.smoothPointer.x * 0.24
    this.matrixGroup.rotation.x = -this.smoothPointer.y * 0.12

    if (this.starMesh && this.starMat) {
      this.starMat.opacity = matrixReveal * 0.95
      this.starMesh.visible = matrixReveal > 0.02

      if (this.starMesh.visible) {
        const stars = this.layout.stars
        for (let i = 0; i < stars.length; i++) {
          const star = stars[i]
          const isHovered = i === this.hoveredIndex
          const matchesTopic =
            this.focusedTopicId === null || star.article.topicId === this.focusedTopicId
          const s =
            star.scale *
            matrixReveal *
            (isHovered ? 1.75 : matchesTopic ? 1.0 : 0.42)
          this.dummy.position.copy(star.position)
          this.dummy.position.y += Math.sin(elapsed * 1.1 + i) * 0.04
          this.dummy.rotation.set(elapsed * 0.5 + i, elapsed * 0.7 + i * 0.3, 0)
          this.dummy.scale.setScalar(s)
          this.dummy.updateMatrix()
          this.starMesh.setMatrixAt(i, this.dummy.matrix)
        }
        this.starMesh.instanceMatrix.needsUpdate = true
      }
    }

    if (this.edgeLines && this.edgeMat) {
      this.edgeMat.opacity = matrixReveal * (this.themeMix > 0.5 ? 0.35 : 0.28)
      this.edgeLines.visible = matrixReveal > 0.05
    }

    // Camera choreography (skip if flying into a clicked star)
    if (!this.isFlying) {
      let focusX = 0
      let focusY = 0
      if (this.focusedTopicId !== null && this.morph > 0.35) {
        const cluster = this.layout.clusters.find((c) => c.topicId === this.focusedTopicId)
        if (cluster) {
          focusX = cluster.center.x * 0.32
          focusY = cluster.center.y * 0.32
        }
      }

      const baseZ = isDesktop ? 6.2 : 7.6
      const targetCamX =
        THREE.MathUtils.lerp(0, focusX, this.morph) + this.smoothPointer.x * 0.42 * (1 - this.exit * 0.6)
      const targetCamY =
        THREE.MathUtils.lerp(0.1, 0.25 + focusY, this.morph) - this.exit * 0.55 + this.smoothPointer.y * 0.28
      const targetCamZ = THREE.MathUtils.lerp(baseZ, 8.9, this.morph) + this.exit * 2.6

      this.camera.position.x = damp(this.camera.position.x, targetCamX, 4.5, dt)
      this.camera.position.y = damp(this.camera.position.y, targetCamY, 4.5, dt)
      this.camera.position.z = damp(this.camera.position.z, targetCamZ, 4.5, dt)
      this.camera.lookAt(focusX * 0.5, focusY * 0.5, 0)
    }

    this.updateRaycasting(matrixReveal)
  }

  private updateRaycasting(matrixReveal: number): void {
    if (this.tier < 2 || !this.starMesh || matrixReveal < 0.45 || this.exit > 0.45) {
      if (this.hoveredIndex !== -1) {
        this.hoveredIndex = -1
        this.callbacks.onStarHover?.(null)
      }
      return
    }

    this.raycaster.setFromCamera(this.pointer, this.camera)
    const hits = this.raycaster.intersectObject(this.starMesh, false)
    const nextIdx = hits.length > 0 && hits[0].instanceId !== undefined ? hits[0].instanceId : -1

    if (nextIdx >= 0 && nextIdx < this.layout.stars.length) {
      this.hoveredIndex = nextIdx
      const star = this.layout.stars[nextIdx]
      this.tmpVec.copy(star.position)
      this.matrixGroup.localToWorld(this.tmpVec)
      this.tmpVec.project(this.camera)
      const screenX = (this.tmpVec.x * 0.5 + 0.5) * this.width
      const screenY = (-this.tmpVec.y * 0.5 + 0.5) * this.height

      const payload: StarHoverPayload = {
        article: star.article,
        screenX,
        screenY,
        isDemo: star.isDemo,
      }
      this.callbacks.onStarHover?.(payload)
    } else if (this.hoveredIndex !== -1) {
      this.hoveredIndex = -1
      this.callbacks.onStarHover?.(null)
    }
  }
}
