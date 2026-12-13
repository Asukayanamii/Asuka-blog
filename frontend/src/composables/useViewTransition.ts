import { ref } from 'vue'

/**
 * 记录即将执行共享元素 View Transition 的文章 ID，
 * 让列表页标题与详情页 H1 自动共享 view-transition-name: article-title。
 */
const activeArticleTransitionId = ref<number | string | null>(null)

export function setArticleTransitionId(id: number | string | null) {
  activeArticleTransitionId.value = id
}

export function useViewTransition() {
  return {
    activeArticleTransitionId,
    setArticleTransitionId,
  }
}
