import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import glsl from 'vite-plugin-glsl'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    glsl(),
    AutoImport({
      resolvers: [ElementPlusResolver()],
      dts: false,
    }),
    Components({
      resolvers: [ElementPlusResolver({ directives: true })],
      dts: false,
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('three') || id.includes('postprocessing') || id.includes('detect-gpu')) {
              return 'vendor-gl'
            }
            if (id.includes('gsap') || id.includes('lenis')) {
              return 'vendor-motion'
            }
            if (id.includes('shiki')) {
              return 'vendor-shiki'
            }
            if (id.includes('element-plus')) {
              return 'vendor-element-plus'
            }
            if (id.includes('md-editor-v3')) {
              return 'vendor-md-editor'
            }
            if (id.includes('markdown-it') || id.includes('katex')) {
              return 'vendor-markdown'
            }
            if (id.includes('vue-router') || id.includes('@vueuse') || id.includes('@unhead') || id.includes('/vue/')) {
              return 'vendor-vue'
            }
          }
          return undefined
        },
      },
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        secure: false,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
