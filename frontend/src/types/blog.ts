export interface TopicItem {
  id: number
  topicName: string
  description: string
}

export interface TopicStat extends TopicItem {
  articleCount: number
}

export interface ArticleListItem {
  id: number
  title: string
  summary: string
  topicId?: number | null
  topicName: string
  createTime: string
  updateTime: string
}

export interface ArticleDetail extends ArticleListItem {
  contentHtml: string
}

export interface ArticleGraphNode {
  id: number
  title: string
  summary: string
  topicId: number
  topicName: string
  createTime: string
  updateTime: string
  wordCount: number
}

export interface PageResult<T> {
  total: number
  records: T[]
}

export interface ApiResult<T> {
  code: number
  msg?: string
  data: T
}
