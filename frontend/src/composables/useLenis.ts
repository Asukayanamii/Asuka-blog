import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

type TickListener = (deltaSec: number, elapsedSec: number) => void

let lenisInstance: Lenis | null = null
let tickerAttached = false
let startTime = 0
let lastTime = 0
const tickListeners = new Set<TickListener>()

function onGsapTick(time: number) {
  const nowMs = time * 1000
  if (startTime === 0) {
    startTime = time
    lastTime = time
  }
  const dt = Math.min(0.05, Math.max(0.001, time - lastTime))
  lastTime = time
  const elapsed = time - startTime

  if (lenisInstance) {
    lenisInstance.raf(nowMs)
  }

  for (const listener of tickListeners) {
    listener(dt, elapsed)
  }
}

export function initMasterLoop() {
  if (typeof window === 'undefined') return

  const isTouch = window.matchMedia?.('(pointer: coarse)').matches
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  if (!lenisInstance && !isTouch && !reduced) {
    lenisInstance = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.95,
    })
    lenisInstance.on('scroll', () => {
      ScrollTrigger.update()
    })
  }

  if (!tickerAttached) {
    gsap.ticker.lagSmoothing(0)
    gsap.ticker.add(onGsapTick)
    tickerAttached = true
  }
}

export function destroyMasterLoop() {
  if (tickerAttached) {
    gsap.ticker.remove(onGsapTick)
    tickerAttached = false
  }
  if (lenisInstance) {
    lenisInstance.destroy()
    lenisInstance = null
  }
}

export function subscribeFrame(fn: TickListener): () => void {
  tickListeners.add(fn)
  return () => {
    tickListeners.delete(fn)
  }
}

export function scrollToTarget(target: string | number | HTMLElement, offset = -72) {
  if (lenisInstance) {
    lenisInstance.scrollTo(target, { offset })
    return
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' })
  } else if (typeof target === 'string') {
    const el = document.querySelector(target)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  } else {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

export function getLenis() {
  return lenisInstance
}
