import * as THREE from 'three'
import {
  BlendFunction,
  BloomEffect,
  EffectComposer,
  EffectPass,
  NoiseEffect,
  RenderPass,
  VignetteEffect,
} from 'postprocessing'
import type { ArticleGraphNode, TopicStat } from '@/types/blog'
import type { BaseScene } from './BaseScene'
import { Unit02CoreScene } from './scenes/Unit02CoreScene'
import { TacticalDriftScene } from './scenes/TacticalDriftScene'
import { SubtleGridScene } from './scenes/SubtleGridScene'
import type { EngineCallbacks, GlPalette, QualityTier, SceneId } from './types'

export function readCssPalette(): GlPalette {
  const root = document.documentElement
  const styles = getComputedStyle(root)
  const get = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback
  const isLight = root.dataset.theme === 'light'

  return {
    bg: get('--gl-bg', isLight ? '#f3efea' : '#0b090c'),
    corePrimary: get('--gl-core-primary', isLight ? '#c91f25' : '#e62e2d'),
    coreHot: get('--gl-core-hot', isLight ? '#e05206' : '#ff6b1a'),
    coreGold: get('--gl-core-gold', isLight ? '#cc8200' : '#ffb020'),
    sensor: get('--gl-sensor', isLight ? '#0d8a4e' : '#38e58c'),
    grid: get('--gl-grid', isLight ? '#d4c9c2' : '#3b1c22'),
    isLight,
  }
}

export class Engine {
  private canvas: HTMLCanvasElement
  private renderer: THREE.WebGLRenderer
  private composer: EffectComposer | null = null
  private renderPass: RenderPass | null = null
  private vignetteEffect: VignetteEffect | null = null
  private bloomEffect: BloomEffect | null = null

  private scenes: Record<SceneId, BaseScene>
  private activeId: SceneId = 'home'
  private tier: QualityTier
  private callbacks: EngineCallbacks

  private resizeObserver: ResizeObserver | null = null
  private hidden = false
  private contextLost = false
  private disposed = false

  private perfAccum = 0
  private perfFrames = 0

  constructor(canvas: HTMLCanvasElement, tier: QualityTier, callbacks: EngineCallbacks = {}) {
    this.canvas = canvas
    this.tier = tier
    this.callbacks = callbacks

    const dprCap = tier >= 3 ? 2 : tier === 2 ? 1.5 : 1
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap)

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: tier < 2,
      alpha: false,
      powerPreference: tier >= 2 ? 'high-performance' : 'low-power',
    })
    this.renderer.setPixelRatio(dpr)
    this.renderer.setSize(window.innerWidth, window.innerHeight, false)
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.08

    const aspect = window.innerWidth / Math.max(1, window.innerHeight)
    const homeScene = new Unit02CoreScene(tier, aspect, callbacks)
    homeScene.setPixelRatio(dpr)

    this.scenes = {
      home: homeScene,
      ambient: new TacticalDriftScene(tier, aspect),
      reading: new SubtleGridScene(tier, aspect),
    }

    Object.values(this.scenes).forEach((s) => s.mount())

    if (tier >= 2) {
      this.setupPostProcessing(dpr)
    }

    this.syncTheme()
    this.bindEvents()
    this.handleResize()
  }

  private setupPostProcessing(dpr: number): void {
    const active = this.scenes[this.activeId]
    this.composer = new EffectComposer(this.renderer, {
      multisampling: this.tier >= 3 ? 4 : 0,
    })
    this.composer.setSize(window.innerWidth, window.innerHeight, false)
    this.renderer.setPixelRatio(dpr)

    this.renderPass = new RenderPass(active.scene, active.camera)
    this.bloomEffect = new BloomEffect({
      luminanceThreshold: 0.68,
      luminanceSmoothing: 0.28,
      intensity: this.tier >= 3 ? 0.62 : 0.42,
      mipmapBlur: true,
    })
    this.vignetteEffect = new VignetteEffect({
      eskil: false,
      offset: 0.25,
      darkness: 0.36,
    })
    const noiseEffect = new NoiseEffect({
      blendFunction: BlendFunction.SOFT_LIGHT,
    })
    noiseEffect.blendMode.opacity.value = 0.045

    const effectPass = new EffectPass(
      active.camera,
      this.bloomEffect,
      this.vignetteEffect,
      noiseEffect,
    )

    this.composer.addPass(this.renderPass)
    this.composer.addPass(effectPass)
  }

  private bindEvents(): void {
    this.resizeObserver = new ResizeObserver(() => this.handleResize())
    this.resizeObserver.observe(document.documentElement)

    window.addEventListener('pointermove', this.onPointerMove, { passive: true })
    window.addEventListener('click', this.onWindowClick)
    document.addEventListener('visibilitychange', this.onVisibilityChange)
    this.canvas.addEventListener('webglcontextlost', this.onContextLost)
    this.canvas.addEventListener('webglcontextrestored', this.onContextRestored)
  }

  private handleResize(): void {
    if (this.disposed) return
    const width = window.innerWidth
    const height = Math.max(1, window.innerHeight)
    this.renderer.setSize(width, height, false)
    this.composer?.setSize(width, height, false)
    Object.values(this.scenes).forEach((s) => s.resize(width, height))
  }

  private onPointerMove = (e: PointerEvent): void => {
    const ndcX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1
    const ndcY = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1
    this.scenes[this.activeId].setPointer(ndcX, ndcY)
  }

  private onWindowClick = (e: MouseEvent): void => {
    // Only capture star clicks when clicking on background / non-interactive matrix overlay
    const target = e.target as HTMLElement | null
    if (target && target.closest('a, button, input, textarea, select, [role="dialog"]')) {
      return
    }
    if (this.activeId === 'home') {
      ;(this.scenes.home as Unit02CoreScene).handleClick()
    }
  }

  private onVisibilityChange = (): void => {
    this.hidden = document.hidden
  }

  private onContextLost = (e: Event): void => {
    e.preventDefault()
    this.contextLost = true
  }

  private onContextRestored = (): void => {
    this.contextLost = false
    this.syncTheme()
  }

  setScene(id: SceneId): void {
    if (this.activeId === id) return
    this.activeId = id
    const active = this.scenes[id]

    if (this.renderPass && this.composer) {
      this.renderPass.mainScene = active.scene
      this.renderPass.mainCamera = active.camera
      this.composer.setMainCamera(active.camera)
    }

    if (id !== 'home') {
      this.callbacks.onStarHover?.(null)
    }
  }

  syncTheme(): void {
    const palette = readCssPalette()
    this.renderer.setClearColor(palette.bg, 1)
    Object.values(this.scenes).forEach((s) => s.applyPalette(palette))

    if (this.vignetteEffect) {
      this.vignetteEffect.darkness = palette.isLight ? 0.0 : 0.36
    }
    if (this.bloomEffect) {
      this.bloomEffect.intensity = palette.isLight
        ? 0.16
        : this.tier >= 3
          ? 0.62
          : 0.42
    }
    if (this.activeId === 'home') {
      ;(this.scenes.home as Unit02CoreScene).triggerPulse(0.75)
    }
  }

  setHomeScroll(morph: number, exit: number): void {
    ;(this.scenes.home as Unit02CoreScene).setScrollState(morph, exit)
  }

  setHomeGraphData(topics: TopicStat[], articles: ArticleGraphNode[]): void {
    ;(this.scenes.home as Unit02CoreScene).setGraphData(topics, articles)
  }

  focusHomeTopic(topicId: number | null): void {
    ;(this.scenes.home as Unit02CoreScene).focusTopic(topicId)
  }

  tick(dt: number, elapsed: number): void {
    if (this.disposed || this.hidden || this.contextLost) return
    const active = this.scenes[this.activeId]
    if (!active.shouldRender()) return

    active.update(dt, elapsed)

    if (this.composer && this.activeId !== 'reading') {
      this.composer.render(dt)
    } else {
      this.renderer.render(active.scene, active.camera)
    }

    if (this.callbacks.onPerf) {
      this.perfAccum += dt
      this.perfFrames += 1
      if (this.perfAccum >= 0.5) {
        this.callbacks.onPerf({
          fps: Math.round(this.perfFrames / this.perfAccum),
          tier: this.tier,
          calls: this.renderer.info.render.calls,
          triangles: this.renderer.info.render.triangles,
        })
        this.perfAccum = 0
        this.perfFrames = 0
      }
    }
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true

    this.resizeObserver?.disconnect()
    window.removeEventListener('pointermove', this.onPointerMove)
    window.removeEventListener('click', this.onWindowClick)
    document.removeEventListener('visibilitychange', this.onVisibilityChange)
    this.canvas.removeEventListener('webglcontextlost', this.onContextLost)
    this.canvas.removeEventListener('webglcontextrestored', this.onContextRestored)

    Object.values(this.scenes).forEach((s) => s.dispose())
    this.composer?.dispose()
    this.renderer.dispose()
  }
}
