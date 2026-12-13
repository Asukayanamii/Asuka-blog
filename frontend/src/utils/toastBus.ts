import { ref } from 'vue'

export type ToastTone = 'info' | 'success' | 'warning' | 'error'

export interface ToastMessage {
  id: number
  text: string
  tone: ToastTone
}

const toasts = ref<ToastMessage[]>([])
let nextId = 1

export function pushToast(text: string, tone: ToastTone = 'info', duration = 3000): void {
  const id = nextId++
  toasts.value.push({ id, text, tone })
  if (typeof window !== 'undefined') {
    window.setTimeout(() => {
      dismissToast(id)
    }, duration)
  }
}

export function dismissToast(id: number): void {
  toasts.value = toasts.value.filter((item) => item.id !== id)
}

export function useToasts() {
  return { toasts, pushToast, dismissToast }
}
