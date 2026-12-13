<template>
  <header class="site-nav" :class="{ 'is-scrolled': isScrolled, 'is-open': mobileOpen }">
    <div class="nav-inner tactical-container">
      <router-link to="/" class="nav-brand" @click="mobileOpen = false">
        <span class="brand-mark" aria-hidden="true"></span>
        <span class="brand-name eva-display-en">ASUKA</span>
        <span class="brand-divider" aria-hidden="true">//</span>
        <span class="brand-unit">UNIT-02</span>
      </router-link>

      <nav class="nav-links" aria-label="主导航">
        <router-link to="/" class="nav-link" exact-active-class="is-active">
          <span class="link-idx">01</span>
          <span>首页</span>
        </router-link>
        <router-link to="/projects" class="nav-link" active-class="is-active">
          <span class="link-idx">02</span>
          <span>作品</span>
        </router-link>
        <div
          class="nav-dropdown"
          @mouseenter="dropdownOpen = true"
          @mouseleave="dropdownOpen = false"
        >
          <router-link
            to="/articles"
            class="nav-link"
            :class="{ 'is-active': route.path.startsWith('/articles') }"
          >
            <span class="link-idx">03</span>
            <span>文章</span>
            <span class="caret" :class="{ open: dropdownOpen }" aria-hidden="true"></span>
          </router-link>
          <Transition name="drop-fade">
            <div v-if="dropdownOpen && topicStats.length > 0" class="dropdown-panel chamfer-md">
              <div class="dropdown-inner chamfer-md">
                <router-link
                  to="/articles"
                  class="dropdown-item"
                  @click="dropdownOpen = false"
                >
                  <span>全部文章</span>
                  <span class="item-count">{{ totalArticles }}</span>
                </router-link>
                <button
                  v-for="topic in topicStats"
                  :key="topic.id"
                  type="button"
                  class="dropdown-item"
                  @click="goTopic(topic.id)"
                >
                  <span>{{ topic.topicName }}</span>
                  <span class="item-count">{{ topic.articleCount }}</span>
                </button>
              </div>
            </div>
          </Transition>
        </div>
        <router-link to="/about" class="nav-link" active-class="is-active">
          <span class="link-idx">04</span>
          <span>关于</span>
        </router-link>
      </nav>

      <div class="nav-tools">
        <router-link to="/about#resume" class="resume-pill chamfer-sm" title="查看与下载简历">
          <span>RESUME</span>
          <span aria-hidden="true">↓</span>
        </router-link>

        <button
          type="button"
          class="icon-btn theme-btn chamfer-sm"
          :title="isDark ? '切换至 NERV Dossier 日间模式' : '切换至 MAGI Dark 夜间模式'"
          :aria-label="isDark ? '切换至日间模式' : '切换至夜间模式'"
          @click="toggleTheme($event)"
        >
          <span class="theme-code">{{ isDark ? 'MAGI' : 'PAPER' }}</span>
          <span aria-hidden="true">{{ isDark ? '☀' : '☾' }}</span>
        </button>

        <a
          :href="githubUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="icon-btn chamfer-sm"
          title="GitHub: Asukayanamii"
          aria-label="访问 GitHub 主页"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"
            />
          </svg>
        </a>

        <button
          type="button"
          class="menu-toggle"
          :aria-expanded="mobileOpen"
          aria-label="打开或关闭移动端菜单"
          @click="mobileOpen = !mobileOpen"
        >
          <span></span>
          <span></span>
        </button>
      </div>
    </div>

    <Transition name="drawer-fade">
      <div v-if="mobileOpen" class="mobile-drawer">
        <div class="drawer-links">
          <router-link to="/" class="drawer-link" @click="mobileOpen = false">
            <span>01</span> 首页 // HOME
          </router-link>
          <router-link to="/projects" class="drawer-link" @click="mobileOpen = false">
            <span>02</span> 作品 // PROJECTS
          </router-link>
          <router-link to="/articles" class="drawer-link" @click="mobileOpen = false">
            <span>03</span> 文章 // ARCHIVE
          </router-link>
          <router-link to="/about" class="drawer-link" @click="mobileOpen = false">
            <span>04</span> 关于 // DOSSIER
          </router-link>
          <router-link to="/about#resume" class="drawer-link accent" @click="mobileOpen = false">
            <span>05</span> 简历 // RESUME ↓
          </router-link>
        </div>

        <div v-if="topicStats.length > 0" class="drawer-topics">
          <p class="drawer-kicker">TOPICS // 专题快速直达</p>
          <div class="drawer-topic-grid">
            <button
              v-for="topic in topicStats"
              :key="topic.id"
              type="button"
              class="drawer-topic-btn"
              @click="goTopic(topic.id)"
            >
              <span>{{ topic.topicName }}</span>
              <small>{{ topic.articleCount }}</small>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </header>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTheme } from '@/composables/useTheme'
import { useBlogData } from '@/composables/useBlogData'

const route = useRoute()
const router = useRouter()
const { isDark, toggleTheme } = useTheme()
const { topicStats, loadTopicStats } = useBlogData()

const isScrolled = ref(false)
const dropdownOpen = ref(false)
const mobileOpen = ref(false)
const githubUrl = import.meta.env.VITE_CONTACT_GITHUB || 'https://github.com/Asukayanamii'

const totalArticles = computed(() =>
  topicStats.value.reduce((acc, item) => acc + (item.articleCount || 0), 0),
)

function goTopic(topicId: number) {
  dropdownOpen.value = false
  mobileOpen.value = false
  router.push({ name: 'articles', query: { topicId: String(topicId) } })
}

function handleScroll() {
  isScrolled.value = window.scrollY > 24
}

watch(
  () => route.fullPath,
  () => {
    dropdownOpen.value = false
    mobileOpen.value = false
  },
)

onMounted(() => {
  loadTopicStats()
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.site-nav {
  position: fixed;
  inset: 0 0 auto;
  z-index: 60;
  height: var(--nav-height);
  border-bottom: 1px solid transparent;
  transition:
    background-color var(--dur-ui) var(--ease-snap),
    border-color var(--dur-ui) var(--ease-snap),
    backdrop-filter var(--dur-ui) var(--ease-snap);
}

.site-nav.is-scrolled,
.site-nav.is-open {
  background: var(--bg-glass);
  border-bottom-color: var(--border-hairline);
  backdrop-filter: blur(14px);
}

.nav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  height: 100%;
}

.nav-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  text-decoration: none;
  color: var(--ink-primary);
}

.brand-mark {
  width: 9px;
  height: 9px;
  background: var(--eva-red);
  box-shadow: 0 0 10px rgba(230, 46, 45, 0.55);
  transition: transform var(--dur-micro) var(--ease-snap);
}

.nav-brand:hover .brand-mark {
  transform: rotate(45deg);
  background: var(--eva-orange);
}

.brand-name {
  font-size: 1.18rem;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.brand-divider {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--ink-muted);
}

.brand-unit {
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  color: var(--eva-amber);
  letter-spacing: 0.12em;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 0.9rem;
  font-size: var(--text-sm);
  color: var(--ink-secondary);
  text-decoration: none;
  transition: color var(--dur-micro) var(--ease-snap);
}

.link-idx {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--ink-muted);
  transition: color var(--dur-micro) var(--ease-snap);
}

.nav-link:hover,
.nav-link.is-active {
  color: var(--ink-primary);
}

.nav-link:hover .link-idx,
.nav-link.is-active .link-idx {
  color: var(--eva-orange);
}

.nav-link.is-active::after {
  content: '';
  position: absolute;
  right: 0.9rem;
  bottom: 0.15rem;
  left: 0.9rem;
  height: 2px;
  background: var(--eva-red);
}

.nav-dropdown {
  position: relative;
}

.caret {
  width: 6px;
  height: 6px;
  border-right: 1px solid currentColor;
  border-bottom: 1px solid currentColor;
  transform: rotate(45deg) translateY(-2px);
  transition: transform var(--dur-micro) var(--ease-snap);
}

.caret.open {
  transform: rotate(225deg) translate(-1px, -2px);
}

.dropdown-panel {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  min-width: 220px;
  padding: 1px;
  background: var(--border-accent);
  box-shadow: var(--shadow-panel);
}

.dropdown-inner {
  padding: 0.35rem;
  background: var(--bg-elevated);
}

.dropdown-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 0.55rem 0.8rem;
  border: 0;
  background: transparent;
  color: var(--ink-secondary);
  font-size: var(--text-xs);
  text-align: left;
  text-decoration: none;
  transition:
    background-color var(--dur-micro) var(--ease-snap),
    color var(--dur-micro) var(--ease-snap);
}

.dropdown-item:hover {
  background: var(--eva-red-soft);
  color: var(--ink-primary);
}

.item-count {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--eva-amber);
}

.nav-tools {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.resume-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.4rem 0.78rem;
  background: var(--eva-red-soft);
  border: 1px solid var(--border-accent);
  color: var(--eva-red);
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  font-weight: 600;
  letter-spacing: 0.1em;
  text-decoration: none;
  transition:
    background-color var(--dur-micro) var(--ease-snap),
    color var(--dur-micro) var(--ease-snap);
}

.resume-pill:hover {
  background: var(--eva-red);
  color: var(--ink-on-red);
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  height: 34px;
  padding: 0 0.65rem;
  border: 1px solid var(--border-hairline);
  background: var(--bg-surface);
  color: var(--ink-secondary);
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  text-decoration: none;
  transition:
    border-color var(--dur-micro) var(--ease-snap),
    color var(--dur-micro) var(--ease-snap),
    background-color var(--dur-micro) var(--ease-snap);
}

.icon-btn:hover {
  border-color: var(--eva-orange);
  color: var(--eva-orange);
  background: var(--bg-elevated);
}

.icon-btn svg {
  width: 16px;
  height: 16px;
  fill: currentColor;
}

.theme-btn {
  padding: 0 0.85rem;
  white-space: nowrap;
}

.theme-code {
  letter-spacing: 0.08em;
}

.menu-toggle {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  width: 36px;
  height: 36px;
  padding: 0 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
}

.menu-toggle span {
  display: block;
  height: 2px;
  background: var(--ink-primary);
  transition: transform var(--dur-micro) var(--ease-snap);
}

.site-nav.is-open .menu-toggle span:first-child {
  transform: translateY(4px) rotate(45deg);
}

.site-nav.is-open .menu-toggle span:last-child {
  transform: translateY(-4px) rotate(-45deg);
}

.mobile-drawer {
  position: fixed;
  inset: var(--nav-height) 0 0;
  padding: 2rem var(--gutter);
  background: var(--bg-void);
  border-top: 1px solid var(--border-hairline);
  overflow-y: auto;
}

.drawer-links {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.drawer-link {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.95rem 0.5rem;
  border-bottom: 1px solid var(--border-hairline);
  font-family: var(--font-mono);
  font-size: 1rem;
  color: var(--ink-primary);
  text-decoration: none;
}

.drawer-link span {
  color: var(--eva-amber);
  font-size: var(--text-xs);
}

.drawer-link.accent {
  color: var(--eva-orange);
}

.drawer-topics {
  margin-top: 2rem;
}

.drawer-kicker {
  margin: 0 0 0.85rem;
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  color: var(--ink-muted);
  letter-spacing: 0.14em;
}

.drawer-topic-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
}

.drawer-topic-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.65rem 0.8rem;
  border: 1px solid var(--border-hairline);
  background: var(--bg-surface);
  color: var(--ink-secondary);
  font-size: var(--text-xs);
}

.drawer-topic-btn small {
  font-family: var(--font-mono);
  color: var(--eva-amber);
}

.drop-fade-enter-active,
.drop-fade-leave-active,
.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition:
    opacity 180ms var(--ease-snap),
    transform 180ms var(--ease-snap);
}

.drop-fade-enter-from,
.drop-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@media (max-width: 860px) {
  .nav-links,
  .resume-pill,
  .theme-code {
    display: none;
  }

  .menu-toggle {
    display: inline-flex;
  }
}
</style>
