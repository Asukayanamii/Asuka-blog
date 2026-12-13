import './styles/tokens.css'
import './styles/typography.css'
import './styles/base.css'
import './styles/admin-bridge.css'
import 'katex/dist/katex.min.css'

import { createApp } from 'vue'
import { createHead } from '@unhead/vue/client'
import App from './App.vue'
import router from './router'
import { useTheme } from './composables/useTheme'

const app = createApp(App)
const head = createHead()

useTheme().initializeTheme()
app.use(head)
app.use(router)
app.mount('#app')
