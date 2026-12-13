<template>
  <div class="projects-page tactical-container">
    <SectionHeader
      index="SEC-01"
      kicker="OPERATIONS ARCHIVE"
      title="精选作品与工程实践"
      subtitle="全部来自个人 GitHub 原创仓库及真实参与项目，明确标注独立开发、团队后端负责、科研立项与 AI 辅助工程实践角色。点击任意卡片可展开完整架构拆解。"
      :meta="`${filteredProjects.length} / ${PROJECTS.length} MODULES`"
    />

    <div class="filter-bar" role="tablist" aria-label="按项目方向筛选">
      <TechTag
        v-for="tab in categoryTabs"
        :key="tab.value"
        :label="tab.label"
        :count="tab.count"
        clickable
        :active="activeCategory === tab.value"
        @click="activeCategory = tab.value"
      />
    </div>

    <div class="projects-grid">
      <ProjectCard
        v-for="project in filteredProjects"
        :key="project.id"
        :project="project"
        @inspect="activeProject = $event"
      />
    </div>

    <section class="projects-cta-banner chamfer-md">
      <div>
        <span class="eva-kicker">RECRUITMENT // CONTACT</span>
        <h3>对某个项目的架构细节感兴趣？</h3>
        <p>欢迎查阅我的履历与技能矩阵，或直接通过邮箱 / 微信约聊技术细节。</p>
      </div>
      <div class="cta-actions">
        <TacticalButton to="/about#resume">查看履历与联系方式 →</TacticalButton>
        <TacticalButton :href="PROFILE.github" external variant="secondary">访问 GitHub 主页 ↗</TacticalButton>
      </div>
    </section>

    <ProjectDetailModal :project="activeProject" @close="activeProject = null" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useHead } from '@unhead/vue'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import TechTag from '@/components/ui/TechTag.vue'
import TacticalButton from '@/components/ui/TacticalButton.vue'
import ProjectCard from '@/components/project/ProjectCard.vue'
import ProjectDetailModal from '@/components/project/ProjectDetailModal.vue'
import { PROJECTS } from '@/data/projects'
import { PROFILE } from '@/data/profile'
import type { ProjectCategory, ProjectItem } from '@/types/project'

type FilterValue = 'all' | ProjectCategory

useHead({
  title: '精选作品集 | Asuka // UNIT-02',
  meta: [
    {
      name: 'description',
      content:
        'Asuka 精选工程作品：R-agent 通用 LLM Agent 内核、AI PR Review 后端、AgriCoopPath 智慧农业协同、History Atlas 3D 沙盘、校园设备管理平台等。',
    },
  ],
})

const activeCategory = ref<FilterValue>('all')
const activeProject = ref<ProjectItem | null>(null)

const categoryTabs = computed<Array<{ value: FilterValue; label: string; count: number }>>(() => [
  { value: 'all', label: 'ALL', count: PROJECTS.length },
  {
    value: 'agent',
    label: 'AI AGENT',
    count: PROJECTS.filter((p) => p.category === 'agent').length,
  },
  {
    value: 'fullstack',
    label: '全栈与后端',
    count: PROJECTS.filter((p) => p.category === 'fullstack').length,
  },
  {
    value: '3d-algo',
    label: '3D 与算法',
    count: PROJECTS.filter((p) => p.category === '3d-algo').length,
  },
])

const filteredProjects = computed(() =>
  activeCategory.value === 'all'
    ? PROJECTS
    : PROJECTS.filter((p) => p.category === activeCategory.value),
)
</script>

<style scoped>
.projects-page {
  padding-top: calc(var(--nav-height) + 3.2rem);
  padding-bottom: 3rem;
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 2rem;
  padding: 0.9rem 1rem;
  background: var(--bg-glass);
  border: 1px solid var(--border-hairline);
  backdrop-filter: blur(10px);
}

.projects-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.5rem;
}

.projects-cta-banner {
  margin-top: 3.5rem;
  padding: 1.8rem 2rem;
  background: var(--bg-surface);
  border: 1px solid var(--border-accent);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.projects-cta-banner h3 {
  margin: 0.35rem 0 0.4rem;
  font-family: var(--font-display-zh);
  font-size: 1.3rem;
  color: var(--ink-primary);
}

.projects-cta-banner p {
  margin: 0;
  color: var(--ink-secondary);
  font-size: var(--text-sm);
}

.cta-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

@media (max-width: 1024px) {
  .projects-grid {
    grid-template-columns: 1fr;
  }
}
</style>
