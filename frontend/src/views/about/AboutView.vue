<template>
  <div class="about-page tactical-container">
    <!-- ==================== 1. PROFILE DOSSIER ==================== -->
    <section class="dossier-hero">
      <TacticalFrame chamfer="lg">
        <div class="dossier-grid">
          <div class="avatar-col">
            <div class="avatar-frame chamfer-md">
              <img src="/avatar.jpg" :alt="PROFILE.name" />
              <span class="avatar-led" title="SYS:ONLINE"></span>
            </div>
            <span class="unit-id eva-mono">{{ PROFILE.unitCode }}</span>
          </div>

          <div class="bio-col">
            <div class="bio-top">
              <StatusBadge label="OPEN TO INTERNSHIP / FULL-STACK & AGENT" tone="online" dot />
            </div>

            <h1 class="bio-name eva-title-condensed">
              {{ PROFILE.name }} <span class="handle">// UNIT-02</span>
            </h1>
            <p class="bio-role">{{ PROFILE.roleTitle }} · {{ PROFILE.school }}</p>
            <p class="bio-summary">{{ PROFILE.summary }}</p>

            <ul class="bio-highlights">
              <li v-for="(item, idx) in PROFILE.highlights" :key="idx">{{ item }}</li>
            </ul>

            <dl class="cred-strip">
              <div v-for="c in PROFILE.credentials" :key="c.label" class="cred-box">
                <dt>{{ c.label }}</dt>
                <dd>{{ c.value }}</dd>
              </div>
            </dl>
          </div>
        </div>
      </TacticalFrame>
    </section>

    <!-- ==================== 2. SKILL MATRIX ==================== -->
    <section class="about-section">
      <SectionHeader
        index="SEC-02"
        kicker="CAPABILITY MATRIX"
        title="技术栈与工程能力"
        subtitle="按真实项目落地场景分层梳理，全部对应可运行代码与线上/仓库验证。"
        meta="04 DOMAINS"
      />

      <div class="skills-grid">
        <TacticalFrame v-for="group in SKILL_GROUPS" :key="group.code" chamfer="md">
          <div class="skill-card">
            <header class="skill-head">
              <span class="skill-code">{{ group.code }}</span>
              <h3>{{ group.name }}</h3>
            </header>
            <div class="skill-tags">
              <TechTag v-for="skill in group.items" :key="skill" :label="skill" />
            </div>
          </div>
        </TacticalFrame>
      </div>
    </section>

    <!-- ==================== 3. ENGINEERING TIMELINE ==================== -->
    <section class="about-section">
      <SectionHeader
        index="SEC-03"
        kicker="CHRONOLOGY"
        title="工程经历与成长时间轴"
        meta="2025 — 2026"
      />

      <ol class="experience-timeline">
        <li v-for="item in TIMELINE" :key="item.period + item.title" class="exp-item">
          <span class="exp-dot" aria-hidden="true"></span>
          <div class="exp-head">
            <span class="exp-period">{{ item.period }}</span>
            <StatusBadge :label="item.tag" tone="amber" />
          </div>
          <h3 class="exp-title">{{ item.title }}</h3>
          <p class="exp-detail">{{ item.detail }}</p>
        </li>
      </ol>
    </section>

    <!-- ==================== 4. RESUME & CONTACT ==================== -->
    <section id="resume" class="about-section">
      <SectionHeader
        index="SEC-04"
        kicker="DIRECT COMM & RESUME"
        title="简历下载与联系方式"
        subtitle="如需详细 PDF 简历、私有协作项目架构演示或面试邀约，欢迎直接通过以下方式联系。"
      />

      <div class="comm-grid">
        <TacticalFrame chamfer="md">
          <div class="comm-card">
            <span class="eva-kicker">DOCUMENT // RESUME PDF</span>
            <h3>个人简历（公开脱敏版）</h3>
            <p class="comm-desc">
              包含完整教育背景、核心项目架构指标与开源仓库链接；如需含手机号的正式投递版本，请邮件或微信联系。
            </p>
            <div class="comm-actions">
              <TacticalButton v-if="resumeAvailable" href="/resume.pdf" external>
                下载 / 预览简历 PDF ↓
              </TacticalButton>
              <TacticalButton v-else @click="copyEmail">
                复制邮箱获取最新简历
              </TacticalButton>
              <TacticalButton to="/projects" variant="secondary">查看 6 个精选项目 →</TacticalButton>
            </div>
          </div>
        </TacticalFrame>

        <TacticalFrame chamfer="md">
          <div class="comm-card contact-card">
            <div class="contact-rows">
              <div class="contact-row">
                <span class="c-label">EMAIL</span>
                <button type="button" class="c-val copy-btn" @click="copyEmail">
                  <span>{{ PROFILE.email }}</span>
                  <small>{{ copied ? 'COPIED ✓' : '点击复制' }}</small>
                </button>
              </div>
              <div class="contact-row">
                <span class="c-label">GITHUB</span>
                <a :href="PROFILE.github" target="_blank" rel="noopener noreferrer" class="c-val link">
                  github.com/Asukayanamii ↗
                </a>
              </div>
            </div>

            <div class="qr-box">
              <img src="/img/wx.png" alt="微信二维码" />
              <span>WECHAT // 扫码联系</span>
            </div>
          </div>
        </TacticalFrame>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useHead } from '@unhead/vue'
import TacticalFrame from '@/components/ui/TacticalFrame.vue'
import TacticalButton from '@/components/ui/TacticalButton.vue'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import TechTag from '@/components/ui/TechTag.vue'
import { PROFILE, SKILL_GROUPS, TIMELINE } from '@/data/profile'
import { pushToast } from '@/utils/toastBus'

useHead({
  title: '关于我与履历 | Asuka // UNIT-02',
  meta: [
    {
      name: 'description',
      content: `${PROFILE.name} · ${PROFILE.school}，${PROFILE.roleTitle}。`,
    },
  ],
})

const copied = ref(false)
const resumeAvailable = ref(false)

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(PROFILE.email)
    copied.value = true
    pushToast(`已复制邮箱：${PROFILE.email}`, 'success')
    window.setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    pushToast(`联系邮箱：${PROFILE.email}`, 'info')
  }
}

onMounted(async () => {
  try {
    const res = await fetch('/resume.pdf', { method: 'HEAD' })
    const contentType = res.headers.get('content-type') || ''
    resumeAvailable.value = res.ok && contentType.includes('pdf')
  } catch {
    resumeAvailable.value = false
  }
})
</script>

<style scoped>
.about-page {
  padding-top: calc(var(--nav-height) + 3rem);
  padding-bottom: 3rem;
}

.dossier-grid {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: 2.2rem;
  padding: clamp(1.5rem, 3vw, 2.5rem);
  align-items: start;
}

.avatar-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.85rem;
}

.avatar-frame {
  position: relative;
  width: 176px;
  height: 176px;
  padding: 3px;
  background: var(--grad-unit02);
}

.avatar-frame img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  clip-path: inherit;
}

.avatar-led {
  position: absolute;
  right: 12px;
  bottom: 12px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--eva-green);
  border: 2px solid var(--bg-void);
  box-shadow: 0 0 10px var(--eva-green);
}

.unit-id {
  font-size: 0.68rem;
  letter-spacing: 0.14em;
  color: var(--ink-muted);
  text-align: center;
}

.bio-name {
  margin: 0.9rem 0 0.35rem;
  font-size: clamp(1.85rem, 3.2vw, 2.55rem);
  color: var(--ink-primary);
}

.bio-name .handle {
  font-family: var(--font-display-en);
  font-size: 0.72em;
  color: var(--eva-orange);
}

.bio-role {
  margin: 0 0 1rem;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--eva-amber);
}

.bio-summary {
  margin: 0 0 1.15rem;
  color: var(--ink-secondary);
  font-size: var(--text-sm);
  line-height: 1.82;
}

.bio-highlights {
  margin: 0 0 1.6rem;
  padding-left: 1.2rem;
  display: grid;
  gap: 0.45rem;
  color: var(--ink-primary);
  font-size: var(--text-sm);
}

.bio-highlights li::marker {
  color: var(--eva-red);
}

.cred-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1px;
  margin: 0;
  background: var(--border-hairline);
  border: 1px solid var(--border-hairline);
}

.cred-box {
  padding: 0.75rem 0.9rem;
  background: var(--bg-void);
}

.cred-box dt {
  margin: 0 0 0.2rem;
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--ink-muted);
}

.cred-box dd {
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--ink-primary);
}

.about-section {
  margin-top: var(--space-section);
}

.skills-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.35rem;
}

.skill-card {
  padding: 1.4rem 1.5rem;
  height: 100%;
}

.skill-head {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  margin-bottom: 1.05rem;
  padding-bottom: 0.7rem;
  border-bottom: 1px solid var(--border-hairline);
}

.skill-code {
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  color: var(--eva-amber);
}

.skill-head h3 {
  margin: 0;
  font-family: var(--font-display-zh);
  font-size: 1.12rem;
  color: var(--ink-primary);
}

.skill-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.experience-timeline {
  margin: 0;
  padding: 0 0 0 1.8rem;
  list-style: none;
  border-left: 1px solid var(--border-strong);
  display: grid;
  gap: 2rem;
}

.exp-item {
  position: relative;
  padding: 1.2rem 1.4rem;
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
}

.exp-dot {
  position: absolute;
  top: 1.45rem;
  left: -2.18rem;
  width: 11px;
  height: 11px;
  background: var(--eva-red);
  border: 2px solid var(--bg-void);
}

.exp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-bottom: 0.55rem;
}

.exp-period {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--eva-orange);
}

.exp-title {
  margin: 0 0 0.45rem;
  font-family: var(--font-display-zh);
  font-size: 1.12rem;
  color: var(--ink-primary);
}

.exp-detail {
  margin: 0;
  color: var(--ink-secondary);
  font-size: var(--text-sm);
  line-height: 1.75;
}

.comm-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.4rem;
}

.comm-card {
  padding: 1.65rem;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.comm-card h3 {
  margin: 0.4rem 0 0.65rem;
  font-family: var(--font-display-zh);
  font-size: 1.25rem;
}

.comm-desc {
  margin: 0 0 1.4rem;
  color: var(--ink-secondary);
  font-size: var(--text-sm);
  line-height: 1.75;
}

.comm-actions {
  margin-top: auto;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.contact-card {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
}

.contact-rows {
  flex: 1;
  display: grid;
  gap: 1rem;
}

.contact-row {
  display: grid;
  gap: 0.3rem;
}

.c-label {
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  letter-spacing: 0.14em;
  color: var(--ink-muted);
}

.c-val {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--ink-primary);
  text-decoration: none;
  text-align: left;
}

.copy-btn {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.55rem;
  padding: 0;
  border: 0;
  background: transparent;
}

.copy-btn small {
  color: var(--eva-amber);
  font-size: 0.72rem;
}

.c-val.link:hover,
.copy-btn:hover {
  color: var(--eva-orange);
}

.qr-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.45rem;
  flex-shrink: 0;
}

.qr-box img {
  width: 130px;
  padding: 5px;
  background: #fff;
  border: 1px solid var(--border-strong);
}

.qr-box span {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  color: var(--ink-muted);
}

@media (max-width: 900px) {
  .dossier-grid,
  .skills-grid,
  .comm-grid {
    grid-template-columns: 1fr;
  }

  .cred-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .contact-card {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
