import { describe, expect, it } from 'vitest'
import { FEATURED_PROJECTS, PROJECTS } from '../projects'
import { PROFILE, SKILL_GROUPS, TIMELINE } from '../profile'

describe('portfolio & profile data integrity', () => {
  it('contains 6 curated projects and 4 featured homepage projects', () => {
    expect(PROJECTS.length).toBe(6)
    expect(FEATURED_PROJECTS.length).toBe(4)
  })

  it('contains no personal phone number and only curated public projects', () => {
    const serialized = JSON.stringify({ PROJECTS, PROFILE, SKILL_GROUPS, TIMELINE })
    expect(serialized).not.toMatch(/1[3-9]\d{9}/)
    expect(PROJECTS.map((p) => p.id)).toEqual([
      'r-agent',
      'ai-pr-review',
      'agricooppath',
      'history-atlas',
      'campus-equipment-mgr',
      'asuka-blog-and-nenu',
    ])
  })

  it('honestly labels collaborative and AI-assisted projects', () => {
    const prReview = PROJECTS.find((p) => p.id === 'ai-pr-review')
    const campus = PROJECTS.find((p) => p.id === 'campus-equipment-mgr')
    const history = PROJECTS.find((p) => p.id === 'history-atlas')

    expect(prReview?.role).toContain('后端负责人')
    expect(campus?.role).toContain('后端负责人')
    expect(history?.role).toContain('AI 辅助')
  })
})
