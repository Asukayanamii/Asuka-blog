import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import TacticalPagination from '../TacticalPagination.vue'

describe('TacticalPagination', () => {
  it('hides pagination when total fits in one page', () => {
    const wrapper = mount(TacticalPagination, {
      props: { currentPage: 1, pageSize: 10, total: 8 },
    })
    expect(wrapper.find('nav').exists()).toBe(false)
  })

  it('emits page change and disables prev on first page', async () => {
    const wrapper = mount(TacticalPagination, {
      props: { currentPage: 1, pageSize: 10, total: 35 },
    })
    const prevBtn = wrapper.find('button[aria-label="上一页"]')
    const nextBtn = wrapper.find('button[aria-label="下一页"]')
    expect((prevBtn.element as HTMLButtonElement).disabled).toBe(true)
    expect((nextBtn.element as HTMLButtonElement).disabled).toBe(false)

    await nextBtn.trigger('click')
    expect(wrapper.emitted('change')?.[0]).toEqual([2])
  })

  it('renders ellipsis for large page counts', () => {
    const wrapper = mount(TacticalPagination, {
      props: { currentPage: 5, pageSize: 10, total: 120 },
    })
    expect(wrapper.text()).toContain('···')
    expect(wrapper.text()).toContain('12')
  })
})
