import * as THREE from 'three'
import type { ArticleGraphNode, TopicStat } from '@/types/blog'
import type {
  ConstellationLayoutResult,
  ConstellationStarNode,
  ConstellationTopicCluster,
} from '../types'
import { createSeededRandom, hashInt } from './math'

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

const DEMO_TOPICS: TopicStat[] = [
  { id: 101, topicName: 'AI Agent 内核', description: 'LangGraph 与插件化智能体', articleCount: 4 },
  { id: 102, topicName: 'Spring Boot 后端', description: '高并发与工程架构', articleCount: 4 },
  { id: 103, topicName: 'Vue & Three.js', description: '现代前端与 GLSL 渲染', articleCount: 3 },
  { id: 104, topicName: '算法与系统', description: '路径规划、JNI 与性能优化', articleCount: 3 },
]

function createDemoArticles(): ArticleGraphNode[] {
  const specs: Array<[number, string, number, string]> = [
    [9001, 'LangGraph × Cordis：执行图与装配图分离的插件化 Agent 架构', 101, 'AI Agent 内核'],
    [9002, '长会话三段式无损上下文压缩与 AST 自改图实践', 101, 'AI Agent 内核'],
    [9003, '两阶段代码评审 Agent 的只读工具循环与行号证据校验', 101, 'AI Agent 内核'],
    [9004, 'ARC-Bench Agent 卡流恢复、看门狗与进程树回收复盘', 101, 'AI Agent 内核'],
    [9005, 'Spring Boot 4 + Sa-Token + Redis Refresh Token 鉴权设计', 102, 'Spring Boot 后端'],
    [9006, 'MySQL SELECT FOR UPDATE 行锁与 Redis 版本号缓存防超借', 102, 'Spring Boot 后端'],
    [9007, '前后端分离架构下的 Docker Compose 与 Nginx 自动化部署', 102, 'Spring Boot 后端'],
    [9008, 'MyBatis-Plus 批量查询优化与消除 N+1 实践', 102, 'Spring Boot 后端'],
    [9009, '原生 Three.js + GLSL 菲涅尔核心与 GPU 粒子形变拆解', 103, 'Vue & Three.js'],
    [9010, 'Vue 3 单 WebGL 上下文场景状态机与 4 档 GPU 自动降级', 103, 'Vue & Three.js'],
    [9011, '基于真实 DEM 高程数据的三维历史沙盘渲染架构', 103, 'Vue & Three.js'],
    [9012, 'JNI 封装 C++ K-means / A* / TSP 多智能体协同调度引擎', 104, '算法与系统'],
    [9013, '像素 / 逻辑 / 渲染三层坐标系解耦路径可视化', 104, '算法与系统'],
    [9014, 'Wisedu CAS 单点登录长期票根自动续期原理解析', 104, '算法与系统'],
  ]
  return specs.map(([id, title, topicId, topicName], idx) => ({
    id,
    title,
    summary: '点击下方真实文章或专题列表浏览完整技术日志。',
    topicId,
    topicName,
    createTime: new Date(Date.now() - idx * 86400_000 * 4).toISOString(),
    updateTime: new Date(Date.now() - idx * 86400_000 * 4).toISOString(),
    wordCount: 2400 + (idx % 4) * 600,
  }))
}

export function buildConstellationLayout(
  rawTopics: TopicStat[],
  rawArticles: ArticleGraphNode[],
): ConstellationLayoutResult {
  const isDemo = rawArticles.length === 0
  const articles = isDemo ? createDemoArticles() : rawArticles

  const topicMap = new Map<number, { id: number; name: string; count: number }>()
  for (const t of isDemo ? DEMO_TOPICS : rawTopics) {
    topicMap.set(t.id, { id: t.id, name: t.topicName, count: t.articleCount })
  }
  for (const a of articles) {
    const tid = a.topicId || 0
    if (!topicMap.has(tid)) {
      topicMap.set(tid, { id: tid, name: a.topicName || '未分类', count: 0 })
    }
    if (!isDemo) {
      const entry = topicMap.get(tid)!
      entry.count = Math.max(entry.count, 1)
    }
  }

  const topicList = Array.from(topicMap.values())
  const clusters: ConstellationTopicCluster[] = []
  const clusterById = new Map<number, ConstellationTopicCluster>()

  const count = Math.max(1, topicList.length)
  topicList.forEach((topic, i) => {
    const yNorm = count === 1 ? 0 : 1 - (i / (count - 1)) * 2
    const radiusAtY = Math.sqrt(Math.max(0.08, 1 - yNorm * yNorm))
    const theta = GOLDEN_ANGLE * i + 0.65
    const spreadX = 3.9
    const spreadY = 2.05
    const spreadZ = 2.4

    const center = new THREE.Vector3(
      Math.cos(theta) * radiusAtY * spreadX,
      yNorm * spreadY,
      Math.sin(theta) * radiusAtY * spreadZ - 0.3,
    )

    const cluster: ConstellationTopicCluster = {
      topicId: topic.id,
      topicName: topic.name,
      articleCount: topic.count,
      center,
      colorMix: (hashInt(topic.id) % 1000) / 1000,
    }
    clusters.push(cluster)
    clusterById.set(topic.id, cluster)
  })

  // Group articles by topic and sort newest -> oldest
  const grouped = new Map<number, ArticleGraphNode[]>()
  for (const art of articles) {
    const tid = art.topicId || 0
    if (!grouped.has(tid)) grouped.set(tid, [])
    grouped.get(tid)!.push(art)
  }

  const stars: ConstellationStarNode[] = []
  const edgeCoords: number[] = []

  for (const [tid, list] of grouped.entries()) {
    const cluster = clusterById.get(tid) ?? clusters[0]
    list.sort((a, b) => new Date(b.createTime).getTime() - new Date(a.createTime).getTime())

    const topicStarPositions: THREE.Vector3[] = []

    list.forEach((article, idx) => {
      const rand = createSeededRandom(hashInt(article.id * 31 + tid * 7))
      const angle = idx * 1.45 + rand() * 0.45
      const orbitR = 0.55 + Math.min(1.15, idx * 0.14) + rand() * 0.22
      const tilt = (rand() - 0.5) * 0.9

      const pos = new THREE.Vector3(
        cluster.center.x + Math.cos(angle) * orbitR,
        cluster.center.y + tilt * 0.55 + Math.sin(angle * 0.5) * 0.25,
        cluster.center.z + Math.sin(angle) * orbitR * 0.78,
      )

      const recencyBoost = idx < 2 ? 1.35 : idx < 5 ? 1.05 : 0.85
      stars.push({
        article,
        position: pos,
        scale: recencyBoost,
        colorMix: idx === 0 ? 1.0 : cluster.colorMix * 0.7,
        isDemo,
      })
      topicStarPositions.push(pos)
    })

    // Chronological trajectory lines within each topic cluster
    for (let i = 0; i < topicStarPositions.length - 1; i++) {
      const p1 = topicStarPositions[i]
      const p2 = topicStarPositions[i + 1]
      edgeCoords.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z)
    }
  }

  return {
    clusters,
    stars,
    edgePositions: new Float32Array(edgeCoords),
    isDemo,
  }
}
