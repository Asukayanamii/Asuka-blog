import { ref, onMounted, onUnmounted } from 'vue'

const reduced = ref(false)
let initialized = false

function syncPreference() {
  if (typeof window === 'undefined' || !window.matchMedia) return
  reduced.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function useReducedMotion() {
  let mq: MediaQueryList | null = null
  const onChange = (e: MediaQueryListEvent) => {
    reduced.value = e.matches
  }

  if (!initialized) {
    syncPreference()
    initialized = true
  }

  onMounted(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduced.value = mq.matches
    mq.addEventListener?.('change', onChange)
  })

  onUnmounted(() => {
    mq?.removeEventListener?.('change', onChange)
  })

  return { prefersReducedMotion: reduced }
}
