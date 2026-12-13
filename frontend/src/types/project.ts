export type ProjectCategory = 'agent' | 'fullstack' | '3d-algo'

export interface ProjectItem {
  id: string
  code: string
  name: string
  subtitle: string
  category: ProjectCategory
  role: string
  period: string
  featured: boolean
  badge?: string
  problem: string
  solution: string
  impact: string
  highlights: string[]
  techStack: string[]
  githubUrl?: string
  extraLinks?: Array<{ label: string; url: string }>
  demoUrl?: string
  repoNote?: string
  coverSeed: number
}
