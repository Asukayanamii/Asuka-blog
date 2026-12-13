import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '../views/main/MainLayout.vue'
import HomeView from '../views/home/HomeView.vue'

const SITE_TITLE = 'Asuka // UNIT-02'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, top: 80, behavior: 'smooth' }
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      component: MainLayout,
      children: [
        {
          path: '',
          name: 'home',
          component: HomeView,
          meta: {
            title: `${SITE_TITLE} · 全栈与 AI Agent 工程师`,
            scene: 'home',
          },
        },
        {
          path: 'projects',
          name: 'projects',
          component: () => import('../views/projects/ProjectsView.vue'),
          meta: {
            title: `精选作品集 | ${SITE_TITLE}`,
            scene: 'ambient',
          },
        },
        {
          path: 'about',
          name: 'about',
          component: () => import('../views/about/AboutView.vue'),
          meta: {
            title: `关于我与履历 | ${SITE_TITLE}`,
            scene: 'ambient',
          },
        },
        {
          path: 'articles',
          name: 'articles',
          component: () => import('../views/articles/ArticleListView.vue'),
          meta: {
            title: `文章归档 | ${SITE_TITLE}`,
            scene: 'ambient',
          },
        },
        {
          path: 'articles/:id',
          name: 'articleDetail',
          component: () => import('../views/articles/ArticleDetailView.vue'),
          meta: {
            title: `文章详情 | ${SITE_TITLE}`,
            scene: 'reading',
          },
        },
      ],
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/admin/LoginView.vue'),
      meta: { title: `管理员登录 | ${SITE_TITLE}` },
    },
    {
      path: '/admin',
      component: () => import('../views/admin/AdminLayout.vue'),
      meta: { requiresAuth: true, title: `后台管理 | ${SITE_TITLE}` },
      children: [
        {
          path: '',
          name: 'adminHome',
          component: () => import('../views/admin/AdminHome.vue'),
        },
        {
          path: 'articles',
          name: 'adminArticles',
          component: () => import('../views/admin/articles/List.vue'),
        },
        {
          path: 'articles/create',
          name: 'adminArticleCreate',
          component: () => import('../views/admin/articles/Form.vue'),
        },
        {
          path: 'articles/:id/edit',
          name: 'adminArticleEdit',
          component: () => import('../views/admin/articles/Form.vue'),
        },
        {
          path: 'topics',
          name: 'adminTopics',
          component: () => import('../views/admin/topics/List.vue'),
        },
        {
          path: 'topics/create',
          name: 'adminTopicCreate',
          component: () => import('../views/admin/topics/Form.vue'),
        },
        {
          path: 'topics/:id/edit',
          name: 'adminTopicEdit',
          component: () => import('../views/admin/topics/Form.vue'),
        },
      ],
    },
  ],
})

router.beforeEach((to, _from, next) => {
  if (to.meta.requiresAuth) {
    try {
      const raw = localStorage.getItem('loginUser')
      const loginUser = raw ? (JSON.parse(raw) as { token?: string }) : null
      if (!loginUser?.token) {
        next({ name: 'login' })
        return
      }
    } catch {
      next({ name: 'login' })
      return
    }
  }
  next()
})

router.afterEach((to) => {
  if (typeof document !== 'undefined' && typeof to.meta.title === 'string') {
    document.title = to.meta.title
  }
})

export default router
