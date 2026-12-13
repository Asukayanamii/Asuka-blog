<template>
  <div class="tactical-layout">
    <a href="#main-content" class="skip-to-content">SKIP TO CONTENT</a>

    <BackgroundCanvas />

    <SiteNav />

    <main id="main-content" class="page-shell">
      <router-view v-slot="{ Component }">
        <Transition name="route-fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </router-view>
    </main>

    <SiteFooter />
    <TacticalToast />
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import SiteNav from '@/components/layout/SiteNav.vue'
import SiteFooter from '@/components/layout/SiteFooter.vue'
import TacticalToast from '@/components/layout/TacticalToast.vue'
import BackgroundCanvas from '@/components/gl/BackgroundCanvas.vue'
import { useTheme } from '@/composables/useTheme'
import { destroyMasterLoop, initMasterLoop } from '@/composables/useLenis'

const { initializeTheme } = useTheme()

onMounted(() => {
  initializeTheme()
  initMasterLoop()

  fetch('/beian.local.html')
    .then((response) => {
      if (!response.ok) return ''
      return response.text()
    })
    .then((html) => {
      const trimmed = html.trim()
      if (!trimmed || trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html')) return
      const el = document.getElementById('beian-container')
      if (el) {
        el.innerHTML = trimmed
        el.classList.add('show')
      }
    })
    .catch(() => {})
})

onUnmounted(() => {
  destroyMasterLoop()
})
</script>

<style scoped>
.tactical-layout {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--ink-primary);
}

.page-shell {
  position: relative;
  z-index: 2;
  flex: 1;
}

.route-fade-enter-active,
.route-fade-leave-active {
  transition:
    opacity 200ms var(--ease-snap),
    transform 200ms var(--ease-snap);
}

.route-fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.route-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
