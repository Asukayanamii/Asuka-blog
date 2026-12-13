<template>
  <div v-if="headings.length > 0" class="toc-system">
    <!-- Desktop: EVA Tactical Floating & Draggable HUD Window -->
    <aside
      v-if="!collapsed"
      ref="panelRef"
      class="toc-float chamfer-md"
      :class="{ dragging }"
      :style="panelStyle"
      aria-label="文章目录悬浮窗"
    >
      <div class="toc-float-inner chamfer-md">
        <header
          class="toc-head"
          title="按住拖动目录位置"
          @pointerdown="startDrag"
        >
          <div class="toc-title-group">
            <span class="toc-dot" aria-hidden="true"></span>
            <span>TOC // {{ String(headings.length).padStart(2, '0') }}</span>
          </div>
          <div class="toc-actions" @pointerdown.stop>
            <button
              v-if="hasMoved"
              type="button"
              class="toc-act-btn"
              title="复位到默认位置"
              aria-label="复位目录位置"
              @click="resetPosition"
            >
              ↺
            </button>
            <button
              type="button"
              class="toc-act-btn"
              title="收起目录悬浮窗"
              aria-label="收起目录悬浮窗"
              @click="collapsed = true"
            >
              —
            </button>
          </div>
        </header>

        <nav ref="listRef" class="toc-body">
          <ul class="toc-list">
            <li
              v-for="h in headings"
              :key="h.id"
              class="toc-item"
              :class="[`depth-${h.level}`, { active: activeId === h.id }]"
            >
              <a :href="`#${h.id}`" :data-toc-id="h.id" @click.prevent="jump(h.id)">
                {{ h.text }}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </aside>

    <!-- Desktop collapsed reopen pill / Mobile floating trigger -->
    <button
      type="button"
      class="toc-reopen-btn chamfer-sm"
      :class="{ 'force-show': collapsed }"
      aria-label="打开文章目录"
      @click="onReopenClick"
    >
      <span class="reopen-dot" aria-hidden="true"></span>
      <span>TOC ({{ headings.length }})</span>
    </button>

    <!-- Mobile bottom drawer -->
    <Teleport to="body">
      <Transition name="sheet-fade">
        <div v-if="drawerOpen" class="toc-sheet-backdrop" @click.self="drawerOpen = false">
          <div class="toc-sheet chamfer-md">
            <header class="sheet-head">
              <span>TOC // 文章目录 ({{ headings.length }})</span>
              <button type="button" aria-label="关闭目录" @click="drawerOpen = false">✕</button>
            </header>
            <ul class="toc-list sheet-list">
              <li
                v-for="h in headings"
                :key="h.id"
                class="toc-item"
                :class="[`depth-${h.level}`, { active: activeId === h.id }]"
              >
                <a
                  :href="`#${h.id}`"
                  @click.prevent="
                    () => {
                      drawerOpen = false
                      jump(h.id)
                    }
                  "
                >
                  {{ h.text }}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { scrollToTarget } from '@/composables/useLenis'

export interface TocHeading {
  id: string
  level: number
  text: string
}

const props = defineProps<{
  headings: TocHeading[]
  activeId: string
}>()

const panelRef = ref<HTMLElement | null>(null)
const listRef = ref<HTMLElement | null>(null)
const collapsed = ref(false)
const drawerOpen = ref(false)
const dragging = ref(false)
const offset = ref({ x: 0, y: 0 })

let startClient = { x: 0, y: 0 }
let startOffset = { x: 0, y: 0 }
let baseRect = { left: 0, top: 0, width: 256, height: 320 }

const hasMoved = computed(() => Math.abs(offset.value.x) > 2 || Math.abs(offset.value.y) > 2)

const panelStyle = computed(() => ({
  transform: `translate3d(${offset.value.x}px, ${offset.value.y}px, 0)`,
}))

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max)
}

function startDrag(e: PointerEvent) {
  if (e.button !== 0) return
  e.preventDefault()
  dragging.value = true
  startClient = { x: e.clientX, y: e.clientY }
  startOffset = { ...offset.value }

  if (panelRef.value) {
    const r = panelRef.value.getBoundingClientRect()
    baseRect = { left: r.left, top: r.top, width: r.width, height: r.height }
  }

  window.addEventListener('pointermove', onDrag)
  window.addEventListener('pointerup', stopDrag)
  window.addEventListener('pointercancel', stopDrag)
}

function onDrag(e: PointerEvent) {
  if (!dragging.value) return
  const margin = 8
  const minTop = 76
  const dstX = clamp(
    baseRect.left + (e.clientX - startClient.x),
    margin,
    window.innerWidth - baseRect.width - margin,
  )
  const dstY = clamp(
    baseRect.top + (e.clientY - startClient.y),
    minTop,
    window.innerHeight - baseRect.height - margin,
  )
  offset.value = {
    x: startOffset.x + (dstX - baseRect.left),
    y: startOffset.y + (dstY - baseRect.top),
  }
}

function stopDrag() {
  dragging.value = false
  window.removeEventListener('pointermove', onDrag)
  window.removeEventListener('pointerup', stopDrag)
  window.removeEventListener('pointercancel', stopDrag)
}

function resetPosition() {
  offset.value = { x: 0, y: 0 }
}

function onReopenClick() {
  if (window.innerWidth <= 1120) {
    drawerOpen.value = true
  } else {
    collapsed.value = false
  }
}

function jump(id: string) {
  const el = document.getElementById(id)
  if (el) {
    scrollToTarget(el, -96)
  }
}

// Auto-scroll TOC list to keep the active heading visible
watch(
  () => props.activeId,
  (id) => {
    if (!id || !listRef.value) return
    const link = listRef.value.querySelector(`[data-toc-id="${CSS.escape(id)}"]`) as HTMLElement | null
    if (!link) return
    const containerRect = listRef.value.getBoundingClientRect()
    const linkRect = link.getBoundingClientRect()
    if (linkRect.top < containerRect.top + 8) {
      listRef.value.scrollTop -= containerRect.top + 8 - linkRect.top
    } else if (linkRect.bottom > containerRect.bottom - 8) {
      listRef.value.scrollTop += linkRect.bottom - (containerRect.bottom - 8)
    }
  },
)

onUnmounted(stopDrag)
</script>

<style scoped>
.toc-float {
  position: fixed;
  top: calc(var(--nav-height) + 2.4rem);
  right: max(1.25rem, calc((100vw - var(--container-max)) / 2));
  z-index: 48;
  width: 256px;
  max-height: calc(100vh - var(--nav-height) - 4.5rem);
  padding: 1px;
  background: var(--border-accent);
  box-shadow: var(--shadow-panel);
  will-change: transform;
}

.toc-float.dragging {
  user-select: none;
  background: var(--eva-orange);
}

.toc-float-inner {
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - var(--nav-height) - 4.5rem - 2px);
  background: var(--bg-glass);
  backdrop-filter: blur(14px);
}

.toc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.68rem 0.85rem;
  border-bottom: 1px solid var(--border-hairline);
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  letter-spacing: 0.14em;
  color: var(--eva-amber);
  cursor: grab;
  touch-action: none;
}

.toc-float.dragging .toc-head {
  cursor: grabbing;
}

.toc-title-group {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}

.toc-dot {
  width: 6px;
  height: 6px;
  background: var(--eva-red);
}

.toc-actions {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.toc-act-btn {
  width: 24px;
  height: 24px;
  padding: 0;
  border: 1px solid var(--border-hairline);
  background: transparent;
  color: var(--ink-secondary);
  font-size: 0.78rem;
  line-height: 1;
  transition:
    border-color var(--dur-micro) ease,
    color var(--dur-micro) ease;
}

.toc-act-btn:hover {
  border-color: var(--eva-orange);
  color: var(--eva-orange);
}

.toc-body {
  overflow-y: auto;
  padding: 0.5rem 0.55rem 0.7rem;
}

.toc-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 0.18rem;
}

.toc-item a {
  display: block;
  padding: 0.34rem 0.58rem;
  font-size: 0.79rem;
  line-height: 1.45;
  color: var(--ink-secondary);
  text-decoration: none;
  border-left: 2px solid transparent;
  transition:
    color var(--dur-micro) var(--ease-snap),
    border-color var(--dur-micro) var(--ease-snap),
    background-color var(--dur-micro) var(--ease-snap);
}

.toc-item.depth-3 a {
  padding-left: 1.15rem;
  font-size: 0.74rem;
  color: var(--ink-muted);
}

.toc-item.depth-4 a {
  padding-left: 1.65rem;
  font-size: 0.71rem;
  color: var(--ink-muted);
}

.toc-item a:hover {
  color: var(--ink-primary);
  background: var(--eva-red-soft);
}

.toc-item.active a {
  color: var(--eva-amber);
  border-left-color: var(--eva-amber);
  background: var(--eva-amber-soft);
  font-weight: 500;
}

.toc-reopen-btn {
  display: none;
  position: fixed;
  right: 1.25rem;
  bottom: 1.5rem;
  z-index: 65;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 0.95rem;
  border: 1px solid var(--border-accent);
  background: var(--bg-elevated);
  color: var(--eva-amber);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  box-shadow: var(--shadow-panel);
  transition:
    border-color var(--dur-micro) ease,
    color var(--dur-micro) ease;
}

.toc-reopen-btn.force-show {
  display: inline-flex;
}

.toc-reopen-btn:hover {
  border-color: var(--eva-orange);
  color: var(--eva-orange);
}

.reopen-dot {
  width: 6px;
  height: 6px;
  background: var(--eva-red);
}

.toc-sheet-backdrop {
  position: fixed;
  inset: 0;
  z-index: 130;
  display: flex;
  align-items: flex-end;
  background: rgba(8, 6, 10, 0.72);
  backdrop-filter: blur(6px);
}

.toc-sheet {
  width: 100%;
  max-height: 70vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-elevated);
  border-top: 1px solid var(--border-accent);
  padding: 1rem 1.25rem 1.5rem;
}

.sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 0.85rem;
  margin-bottom: 0.75rem;
  border-bottom: 1px solid var(--border-hairline);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--eva-amber);
}

.sheet-head button {
  border: 1px solid var(--border-strong);
  background: transparent;
  color: var(--ink-secondary);
  width: 28px;
  height: 28px;
}

.sheet-list {
  overflow-y: auto;
}

.sheet-fade-enter-active,
.sheet-fade-leave-active {
  transition: opacity 200ms ease;
}

.sheet-fade-enter-from,
.sheet-fade-leave-to {
  opacity: 0;
}

@media (max-width: 1120px) {
  .toc-float {
    display: none;
  }

  .toc-reopen-btn {
    display: inline-flex;
  }
}
</style>
