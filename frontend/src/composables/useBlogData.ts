import { ref } from 'vue'
import request from '@/utils/request'
import type {
  ApiResult,
  ArticleDetail,
  ArticleGraphNode,
  ArticleListItem,
  PageResult,
  TopicItem,
  TopicStat,
} from '@/types/blog'

const topicStats = ref<TopicStat[]>([])
const graphNodes = ref<ArticleGraphNode[]>([])
const topicsLoaded = ref(false)
const graphLoaded = ref(false)

export async function fetchArticles(
  pageNum = 1,
  pageSize = 10,
  topicId: number | string | null = null,
  title: string | null = null,
): Promise<PageResult<ArticleListItem>> {
  try {
    const params = new URLSearchParams()
    params.append('pageNum', String(pageNum))
    params.append('pageSize', String(pageSize))
    if (topicId !== null && topicId !== undefined && topicId !== '') {
      params.append('topicId', String(topicId))
    }
    if (title !== null && title !== undefined && title.trim() !== '') {
      params.append('title', title.trim())
    }
    const res = (await request.get(`/user/articles/list?${params.toString()}`)) as unknown as ApiResult<
      PageResult<ArticleListItem>
    >
    if (res?.code === 1 && res.data) {
      return res.data
    }
  } catch (err) {
    console.error('fetchArticles failed', err)
  }
  return { total: 0, records: [] }
}

export async function fetchArticleDetail(id: number | string): Promise<ArticleDetail | null> {
  try {
    const res = (await request.get(
      `/user/articles/detail?id=${encodeURIComponent(String(id))}`,
    )) as unknown as ApiResult<ArticleDetail>
    if (res?.code === 1 && res.data) {
      return res.data
    }
  } catch (err) {
    console.error('fetchArticleDetail failed', err)
  }
  return null
}

/**
 * 优先调用新增的 GET /user/topics/stats（单次 SQL 无 N+1）；
 * 若后端为旧版本（404），优雅回退到 /user/topics/list + 轻量计数。
 */
export async function loadTopicStats(force = false): Promise<TopicStat[]> {
  if (topicsLoaded.value && !force && topicStats.value.length > 0) {
    return topicStats.value
  }
  try {
    const res = (await request.get('/user/topics/stats')) as unknown as ApiResult<TopicStat[]>
    if (res?.code === 1 && Array.isArray(res.data)) {
      topicStats.value = res.data
      topicsLoaded.value = true
      return topicStats.value
    }
  } catch {
    // Fallback to legacy endpoint
    try {
      const legacy = (await request.get('/user/topics/list')) as unknown as ApiResult<TopicItem[]>
      if (legacy?.code === 1 && Array.isArray(legacy.data)) {
        const enriched = await Promise.all(
          legacy.data.map(async (topic) => {
            const page = await fetchArticles(1, 1, topic.id, null)
            return { ...topic, articleCount: page.total }
          }),
        )
        topicStats.value = enriched
        topicsLoaded.value = true
        return topicStats.value
      }
    } catch (err) {
      console.error('loadTopicStats fallback failed', err)
    }
  }
  return topicStats.value
}

/**
 * 优先调用新增的 GET /user/articles/graph（零大字段，含字数估算）；
 * 若后端为旧版本（404），回退至分页接口拉取最近 100 篇。
 */
export async function loadArticleGraph(force = false): Promise<ArticleGraphNode[]> {
  if (graphLoaded.value && !force && graphNodes.value.length > 0) {
    return graphNodes.value
  }
  try {
    const res = (await request.get('/user/articles/graph')) as unknown as ApiResult<
      ArticleGraphNode[]
    >
    if (res?.code === 1 && Array.isArray(res.data)) {
      graphNodes.value = res.data
      graphLoaded.value = true
      return graphNodes.value
    }
  } catch {
    try {
      const [page, stats] = await Promise.all([fetchArticles(1, 100, null, null), loadTopicStats()])
      const nameToId = new Map(stats.map((t) => [t.topicName, t.id]))
      graphNodes.value = page.records.map((item) => ({
        id: item.id,
        title: item.title,
        summary: item.summary,
        topicId: item.topicId ?? nameToId.get(item.topicName) ?? 0,
        topicName: item.topicName,
        createTime: item.createTime,
        updateTime: item.updateTime,
        wordCount: Math.max(800, (item.summary?.length || 60) * 20),
      }))
      graphLoaded.value = true
      return graphNodes.value
    } catch (err) {
      console.error('loadArticleGraph fallback failed', err)
    }
  }
  return graphNodes.value
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return String(dateStr).slice(0, 10)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function estimateReadMinutes(htmlOrLength: string | number): number {
  if (typeof htmlOrLength === 'number') {
    return Math.max(1, Math.round(htmlOrLength / 380))
  }
  const plain = htmlOrLength.replace(/<[^>]+>/g, '').replace(/\s+/g, '')
  return Math.max(1, Math.round(plain.length / 350))
}

export function useBlogData() {
  return {
    topicStats,
    graphNodes,
    fetchArticles,
    fetchArticleDetail,
    loadTopicStats,
    loadArticleGraph,
    formatDate,
    estimateReadMinutes,
  }
}
