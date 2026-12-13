<template>
  <TacticalModal
    :model-value="Boolean(project)"
    :title="project?.name || ''"
    :kicker="project ? `${project.code} // ${project.role} · ${project.period}` : ''"
    @update:model-value="onClose"
  >
    <div v-if="project" class="project-dossier">
      <p class="dossier-sub">{{ project.subtitle }}</p>

      <div class="dossier-block">
        <h4>01 // 背景与痛点</h4>
        <p>{{ project.problem }}</p>
      </div>

      <div class="dossier-block">
        <h4>02 // 架构与核心方案</h4>
        <p>{{ project.solution }}</p>
      </div>

      <div class="dossier-block">
        <h4>03 // 工程成果与验证</h4>
        <p>{{ project.impact }}</p>
      </div>

      <div class="dossier-block">
        <h4>04 // 可深挖技术亮点</h4>
        <ul class="highlight-list">
          <li v-for="(item, idx) in project.highlights" :key="idx">{{ item }}</li>
        </ul>
      </div>

      <div class="dossier-tags">
        <TechTag v-for="t in project.techStack" :key="t" :label="t" />
      </div>

      <div class="dossier-actions">
        <TacticalButton v-if="project.githubUrl" :href="project.githubUrl" external size="sm">
          访问 GitHub 仓库 ↗
        </TacticalButton>
        <TacticalButton
          v-if="project.demoUrl"
          :href="project.demoUrl"
          external
          variant="secondary"
          size="sm"
        >
          在线演示 ↗
        </TacticalButton>
        <TacticalButton
          v-for="extra in project.extraLinks || []"
          :key="extra.url"
          :href="extra.url"
          external
          variant="secondary"
          size="sm"
        >
          {{ extra.label }} ↗
        </TacticalButton>
        <span v-if="!project.githubUrl && project.repoNote" class="private-note">
          {{ project.repoNote }}
        </span>
      </div>
    </div>
  </TacticalModal>
</template>

<script setup lang="ts">
import TacticalModal from '@/components/ui/TacticalModal.vue'
import TacticalButton from '@/components/ui/TacticalButton.vue'
import TechTag from '@/components/ui/TechTag.vue'
import type { ProjectItem } from '@/types/project'

defineProps<{
  project: ProjectItem | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

function onClose(val: boolean) {
  if (!val) emit('close')
}
</script>

<style scoped>
.project-dossier {
  display: grid;
  gap: 1.05rem;
}

.dossier-sub {
  margin: 0;
  color: var(--ink-secondary);
  font-size: var(--text-sm);
  line-height: 1.65;
}

.dossier-block {
  padding: 0.85rem 1rem;
  background: var(--bg-void);
  border-left: 2px solid var(--eva-red);
}

.dossier-block h4 {
  margin: 0 0 0.45rem;
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  letter-spacing: 0.12em;
  color: var(--eva-amber);
}

.dossier-block p {
  margin: 0;
  color: var(--ink-primary);
  font-size: var(--text-sm);
  line-height: 1.72;
}

.highlight-list {
  margin: 0;
  padding-left: 1.1rem;
  display: grid;
  gap: 0.45rem;
  color: var(--ink-primary);
  font-size: var(--text-sm);
  line-height: 1.65;
}

.highlight-list li::marker {
  color: var(--eva-orange);
}

.dossier-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.dossier-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
  padding-top: 0.4rem;
}

.private-note {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--ink-muted);
}
</style>
