import { ref } from 'vue'

export type ThemeMode = 'dark' | 'light'

const isDark = ref(true)
let initialized = false

function applyTheme() {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = isDark.value ? 'dark' : 'light'
}

function initializeTheme() {
  if (initialized) return
  try {
    const saved = localStorage.getItem('theme')
    isDark.value = saved !== 'light'
  } catch {
    isDark.value = true
  }
  applyTheme()
  initialized = true
}

function toggleTheme(event?: MouseEvent) {
  const nextDark = !isDark.value
  const commit = () => {
    isDark.value = nextDark
    try {
      localStorage.setItem('theme', nextDark ? 'dark' : 'light')
    } catch {
      // ignore storage errors
    }
    applyTheme()
  }

  if (typeof document === 'undefined') {
    commit()
    return
  }

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const docWithVT = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> }
  }

  if (!reduced && typeof docWithVT.startViewTransition === 'function') {
    const x = event ? `${event.clientX}px` : '50%'
    const y = event ? `${event.clientY}px` : '50%'
    const root = document.documentElement
    root.style.setProperty('--vt-x', x)
    root.style.setProperty('--vt-y', y)
    root.classList.add('theme-transitioning')

    const transition = docWithVT.startViewTransition(() => {
      commit()
    })

    transition.finished.finally(() => {
      root.classList.remove('theme-transitioning')
    })
  } else {
    commit()
  }
}

export function useTheme() {
  return { isDark, initializeTheme, toggleTheme }
}
