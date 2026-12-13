<template>
  <footer class="site-footer">
    <div class="footer-top tactical-container">
      <div class="footer-brand-col">
        <div class="footer-logo">
          <span class="logo-square" aria-hidden="true"></span>
          <span class="eva-display-en">ASUKA // UNIT-02</span>
        </div>
        <p class="footer-bio">
          Asuka · 全栈与 AI Agent 开发者。专注 LangGraph 插件化智能体内核、Spring Boot / FastAPI 后端架构与 3D 交互前端。
        </p>
        <div class="footer-actions">
          <button type="button" class="footer-chip chamfer-sm" @click="copyEmail">
            <span>{{ contactEmail }}</span>
            <span class="chip-tag">{{ copied ? 'COPIED ✓' : 'COPY' }}</span>
          </button>
          <button type="button" class="footer-chip chamfer-sm" @click="showWechat = true">
            <span>微信联系</span>
            <span class="chip-tag">QR</span>
          </button>
          <a
            :href="contactGithub"
            target="_blank"
            rel="noopener noreferrer"
            class="footer-chip chamfer-sm"
          >
            <span>GitHub</span>
            <span class="chip-tag">↗</span>
          </a>
        </div>
      </div>

      <div class="footer-nav-col">
        <p class="footer-kicker">NAVIGATION // 导航</p>
        <ul>
          <li><router-link to="/">01 // 首页与星阵</router-link></li>
          <li><router-link to="/projects">02 // 精选作品集</router-link></li>
          <li><router-link to="/articles">03 // 技术文章归档</router-link></li>
          <li><router-link to="/about">04 // 关于与履历</router-link></li>
          <li><router-link to="/about#resume">05 // 简历与联系</router-link></li>
        </ul>
      </div>

      <div class="footer-sys-col">
        <p class="footer-kicker">TELEMETRY // 系统规格</p>
        <div class="sys-readout">
          <div class="sys-row">
            <span>STATUS</span>
            <strong class="ok">● ONLINE</strong>
          </div>
          <div class="sys-row">
            <span>STACK</span>
            <strong>VUE 3 · TS · THREE.JS</strong>
          </div>
          <div class="sys-row">
            <span>BACKEND</span>
            <strong>SPRING BOOT 4 · MYSQL</strong>
          </div>
          <div class="sys-row">
            <span>YEAR</span>
            <strong>© {{ year }} ASUKA</strong>
          </div>
        </div>
      </div>
    </div>

    <div class="footer-bottom">
      <div class="tactical-container footer-bottom-inner">
        <div id="beian-container"></div>
      </div>
    </div>

    <TacticalModal v-model="showWechat" title="扫码添加微信" kicker="DIRECT COMM // WECHAT">
      <div class="wechat-modal-body">
        <img src="/img/wx.png" alt="微信二维码" class="wechat-qr" />
        <p>备注来意（招聘 / 技术交流），欢迎联系。</p>
      </div>
    </TacticalModal>
  </footer>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import TacticalModal from '@/components/ui/TacticalModal.vue'
import { pushToast } from '@/utils/toastBus'

const contactEmail = import.meta.env.VITE_CONTACT_EMAIL || '3184311912@qq.com'
const contactGithub = import.meta.env.VITE_CONTACT_GITHUB || 'https://github.com/Asukayanamii'
const year = new Date().getFullYear()
const copied = ref(false)
const showWechat = ref(false)

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(contactEmail)
    copied.value = true
    pushToast(`已复制邮箱：${contactEmail}`, 'success')
    window.setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    pushToast(`邮箱：${contactEmail}`, 'info')
  }
}
</script>

<style scoped>
.site-footer {
  position: relative;
  z-index: 2;
  margin-top: var(--space-section);
  border-top: 1px solid var(--border-hairline);
  background: var(--bg-surface);
}

.footer-top {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 0.9fr) minmax(0, 1fr);
  gap: 2.5rem;
  padding: 3.5rem 0 2.8rem;
}

.footer-logo {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--ink-primary);
}

.logo-square {
  width: 9px;
  height: 9px;
  background: var(--eva-red);
}

.footer-bio {
  margin: 0.95rem 0 1.4rem;
  max-width: 44ch;
  color: var(--ink-secondary);
  font-size: var(--text-sm);
  line-height: 1.75;
}

.footer-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
}

.footer-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.45rem 0.78rem;
  border: 1px solid var(--border-strong);
  background: var(--bg-void);
  color: var(--ink-primary);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  text-decoration: none;
  transition:
    border-color var(--dur-micro) var(--ease-snap),
    color var(--dur-micro) var(--ease-snap);
}

.footer-chip:hover {
  border-color: var(--eva-orange);
  color: var(--eva-orange);
}

.chip-tag {
  color: var(--eva-amber);
  font-size: 0.68rem;
}

.footer-kicker {
  margin: 0 0 1rem;
  font-family: var(--font-mono);
  font-size: var(--text-micro);
  letter-spacing: 0.14em;
  color: var(--eva-amber);
}

.footer-nav-col ul {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 0.55rem;
}

.footer-nav-col a {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--ink-secondary);
  text-decoration: none;
  transition: color var(--dur-micro) var(--ease-snap);
}

.footer-nav-col a:hover {
  color: var(--eva-orange);
}

.sys-readout {
  display: grid;
  gap: 0.5rem;
  padding: 0.95rem 1rem;
  border: 1px solid var(--border-hairline);
  background: var(--bg-void);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
}

.sys-row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.sys-row span {
  color: var(--ink-muted);
}

.sys-row strong {
  color: var(--ink-primary);
  font-weight: 500;
}

.sys-row strong.ok {
  color: var(--eva-green);
}

.footer-bottom {
  border-top: 1px solid var(--border-hairline);
  padding: 0.85rem 0;
  color: var(--ink-muted);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
}

.wechat-modal-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
  text-align: center;
}

.wechat-qr {
  width: 200px;
  border: 1px solid var(--border-strong);
  background: #fff;
  padding: 6px;
}

.wechat-modal-body p {
  margin: 0;
  color: var(--ink-secondary);
  font-size: var(--text-sm);
}

@media (max-width: 900px) {
  .footer-top {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
}
</style>
