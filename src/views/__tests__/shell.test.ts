// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createTestRouter, testPlugins } from './support'
import App from '../../App.vue'
import NotFoundView from '../NotFoundView.vue'
import { useTheme } from '../../composables/useTheme'

describe('app shell', () => {
  afterEach(() => useTheme().setMode('system'))

  it('has a header with Home and the theme and language controls, and no footer', async () => {
    const router = createTestRouter()
    await router.push('/daily-vote')
    const wrapper = mount(App, { global: { plugins: testPlugins(router) }, attachTo: document.body })
    await flushPromises()
    expect(wrapper.findAll('header .app-nav-link').map((link) => link.attributes('href'))).toEqual(['/', '/vote/new', '/submit'])
    const labels = wrapper.findAll('header label').map((label) => label.text())
    expect(labels).toEqual(['Language'])
    expect(wrapper.findAll('header .app-nav-link').map((link) => link.attributes('aria-label'))).toEqual([undefined, 'Vote', 'Submit a recipe'])
    expect(wrapper.find('header .ui-select__trigger').text()).toBe('EN')
    expect(wrapper.find('header .ui-header__brand').exists()).toBe(false)
    expect(wrapper.find('footer').exists()).toBe(false)
    wrapper.unmount()
  })
})

describe('theme button', () => {
  afterEach(() => useTheme().setMode('system'))

  it('shows the mode as an icon and steps through the modes', async () => {
    useTheme().setMode('light')
    const router = createTestRouter()
    await router.push('/submit')
    const wrapper = mount(App, { global: { plugins: testPlugins(router) }, attachTo: document.body })
    await flushPromises()
    await wrapper.find('header button[aria-label^="Theme"]').trigger('click')
    expect(useTheme().mode.value).toBe('dark')
    wrapper.unmount()
  })
})

describe('header search', () => {
  it('turns the whole bar into a search box and back', async () => {
    const router = createTestRouter()
    await router.push('/submit')
    const wrapper = mount(App, { global: { plugins: testPlugins(router) }, attachTo: document.body })
    await flushPromises()
    await wrapper.find('header button[aria-label="Search recipes"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('home')
    expect(wrapper.find('header input[type="search"]').exists()).toBe(true)
    expect(wrapper.find('header .app-nav-link').exists()).toBe(false)
    await wrapper.find('header button[aria-label="Close"]').trigger('click')
    expect(wrapper.find('header input[type="search"]').exists()).toBe(false)
    expect(wrapper.find('header .app-nav-link').exists()).toBe(true)
    wrapper.unmount()
  })
})

describe('not found view', () => {
  it('explains the dead end and links home', async () => {
    const router = createTestRouter()
    await router.push('/nowhere')
    const wrapper = mount(NotFoundView, { global: { plugins: testPlugins(router) } })
    expect(wrapper.find('h1').text()).toBe('Page not found')
    await wrapper.find('button').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('home')
  })
})
