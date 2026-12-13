import { describe, expect, it } from 'vitest'
import { buildConstellationLayout } from '../constellationLayout'
import { createSeededRandom, damp, hashInt } from '../math'

describe('gl/utils/math', () => {
  it('produces deterministic seeded random sequences', () => {
    const r1 = createSeededRandom(2026)
    const r2 = createSeededRandom(2026)
    expect([r1(), r1(), r1()]).toEqual([r2(), r2(), r2()])
  })

  it('hashes integers deterministically and damps smoothly toward target', () => {
    expect(hashInt(42)).toBe(hashInt(42))
    expect(hashInt(42)).not.toBe(hashInt(43))
    const next = damp(0, 10, 5, 0.1)
    expect(next).toBeGreaterThan(0)
    expect(next).toBeLessThan(10)
  })
})

describe('gl/utils/constellationLayout', () => {
  it('falls back to demo constellation when article list is empty', () => {
    const res = buildConstellationLayout([], [])
    expect(res.isDemo).toBe(true)
    expect(res.clusters.length).toBe(4)
    expect(res.stars.length).toBeGreaterThan(10)
    expect(res.edgePositions.length).toBeGreaterThan(0)
  })

  it('groups real articles by topic and creates chronological trajectory edges', () => {
    const topics = [
      { id: 1, topicName: 'Agent', description: 'AI', articleCount: 2 },
      { id: 2, topicName: 'Backend', description: 'Java', articleCount: 1 },
    ]
    const articles = [
      {
        id: 10,
        title: 'Older Agent Post',
        summary: 's1',
        topicId: 1,
        topicName: 'Agent',
        createTime: '2026-08-01T10:00:00',
        updateTime: '2026-08-01T10:00:00',
        wordCount: 1200,
      },
      {
        id: 11,
        title: 'Newer Agent Post',
        summary: 's2',
        topicId: 1,
        topicName: 'Agent',
        createTime: '2026-09-01T10:00:00',
        updateTime: '2026-09-01T10:00:00',
        wordCount: 2500,
      },
      {
        id: 12,
        title: 'Spring Boot Post',
        summary: 's3',
        topicId: 2,
        topicName: 'Backend',
        createTime: '2026-09-05T10:00:00',
        updateTime: '2026-09-05T10:00:00',
        wordCount: 1800,
      },
    ]

    const res = buildConstellationLayout(topics, articles)
    expect(res.isDemo).toBe(false)
    expect(res.clusters.length).toBe(2)
    expect(res.stars.length).toBe(3)
    // Topic 1 has 2 articles -> 1 edge -> 6 floats
    expect(res.edgePositions.length).toBe(6)
    // Newest article in topic 1 gets colorMix === 1.0
    const newest = res.stars.find((s) => s.article.id === 11)
    expect(newest?.colorMix).toBe(1.0)
  })
})
