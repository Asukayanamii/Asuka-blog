<template>
  <TacticalFrame chamfer="lg" interactive class="project-card-frame">
    <article class="project-card" @click="emit('inspect', project)">
      <div class="card-cover-wrap">
        <TacticalCover
          :seed="project.coverSeed"
          :topic-id="project.coverSeed % 7 + 1"
          :code="project.code"
          :label="project.badge || project.role"
          :alt="project.name"
        />
      </div>

      <div class="card-content">
        <div class="card-meta-row">
          <span class="role-pill">{{ project.role }}</span>
          <span class="period-text">{{ project.period }}</span>
        </div>

        <h3 class="project-title">{{ project.name }}</h3>
        <p class="project-subtitle">{{ project.subtitle }}</p>

        <div class="project-brief">
          <div class="brief-item">
            <span class="brief-key">方案</span>
            <p>{{ project.solution }}</p>
          </div>
          <div class="brief-item impact">
            <span class="brief-key">成果</span>
            <p>{{ project.impact }}</p>
          </div>
        </div>

        <div class="card-tags">
          <TechTag v-for="tech in project.techStack.slice(0, 6)" :key="tech" :label="tech" />
        </div>

        <footer class="card-footer" @click.stop>
          <button type="button" class="inspect-btn" @click="emit('inspect', project)">
            查看架构细节 →
          </button>

          <div class="card-links">
            <a
              v-if="project.githubUrl"
              :href="project.githubUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="ext-link"
            >
              GitHub ↗
            </a>
            <a
              v-if="project.demoUrl"
              :href="project.demoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="ext-link primary"
            >
              在线访问 ↗
            </a>
            <span v-if="!project.githubUrl && project.repoNote" class="repo-note">
              {{ project.repoNote }}
            </span>
          </div>
        </footer>
      </div>
    </article>
  </TacticalFrame>
</template>

<script setup lang="ts">
import TacticalFrame from '@/components/ui/TacticalFrame.vue'
import TacticalCover from '@/components/article/TacticalCover.vue'
import TechTag from '@/components/ui/TechTag.vue'
import type { ProjectItem } from '@/types/project'

defineProps<{
  project: ProjectItem
}>()

const emit = defineEmits<{
  (e: 'inspect', project: ProjectItem): void
}>()
</script>

<style scoped>
.project-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  cursor: pointer;
}

.card-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 1.35rem 1.45rem 1.4rem;
}

.card-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.65rem;
  font-family: var(--font-mono);
  font-size: var(--text-micro);
}

.role-pill {
  color: var(--eva-amber);
  letter-spacing: 0.06em;
}

.period-text {
  color: var(--ink-muted);
}

.project-title {
  margin: 0;
  font-family: var(--font-display-zh);
  font-size: clamp(1.12rem, 1.5vw, 1.32rem);
  font-weight: 700;
  line-height: 1.35;
  color: var(--ink-primary);
  transition: color var(--dur-micro) var(--ease-snap);
}

.project-card:hover .project-title {
  color: var(--eva-orange);
}

.project-subtitle {
  margin: 0.45rem 0 1rem;
  color: var(--ink-secondary);
  font-size: var(--text-xs);
  line-height: 1.65;
}

.project-brief {
  display: grid;
  gap: 0.65rem;
  margin-bottom: 1.1rem;
  padding: 0.85rem 0.95rem;
  background: var(--bg-void);
  border-left: 2px solid var(--eva-red);
}

.brief-item {
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr);
  gap: 0.55rem;
  align-items: start;
}

.brief-key {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  color: var(--eva-orange);
  padding-top: 0.15rem;
}

.brief-item.impact .brief-key {
  color: var(--eva-green);
}

.brief-item p {
  margin: 0;
  color: var(--ink-secondary);
  font-size: 0.81rem;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 1.2rem;
}

.card-footer {
  margin-top: auto;
  padding-top: 0.9rem;
  border-top: 1px solid var(--border-hairline);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.inspect-btn {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--eva-orange);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 600;
}

.inspect-btn:hover {
  color: var(--eva-amber);
}

.card-links {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  flex-wrap: wrap;
}

.ext-link {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--ink-secondary);
  text-decoration: none;
  transition: color var(--dur-micro) var(--ease-snap);
}

.ext-link:hover,
.ext-link.primary {
  color: var(--eva-amber);
}

.repo-note {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--ink-muted);
}
</style>
