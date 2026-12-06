// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createTestRouter, testPlugins } from './support'
import RecipeDetail from '../RecipeDetail.vue'
import { useLanguagePreference } from '../../composables/useLanguagePreference'
import type { Recipe } from '../../types/Recipe'

const recipe: Recipe = {
  slug: 'curry',
  url: 'https://example.com/curry',
  cuisine: 'Thai',
  languages: {
    en: { title: 'Green curry', ingredients: ['1 cup coconut milk', '200 g tofu', 'basil'], steps: [{ image: '', content: 'Simmer it' }, { image: '', content: 'Serve it' }] },
    de: { title: 'Gruenes Curry', ingredients: ['Kokosmilch'], steps: [{ image: '', content: 'Koecheln' }] },
  },
}

const loadRecipe = vi.fn(async (slug: string) => (slug === 'curry' ? recipe : undefined))
vi.mock('../../composables/useRecipes', () => ({
  useRecipes: () => ({ loadRecipe, loadRecipeIndex: async () => [] }),
}))

const mountDetail = async (path: string) => {
  const router = createTestRouter()
  await router.push(path)
  const wrapper = mount(RecipeDetail, { props: { slug: 'curry' }, global: { plugins: testPlugins(router) } })
  await flushPromises()
  return { wrapper, router }
}

describe('recipe detail view', () => {
  beforeEach(() => useLanguagePreference().setLanguage('en'))

  it('lists title, ingredients, steps and the source link', async () => {
    const { wrapper } = await mountDetail('/recipe/curry')
    expect(wrapper.find('h1').text()).toBe('Green curry')
    expect(wrapper.text()).toContain('1 cup coconut milk')
    expect(wrapper.text()).toContain('Simmer it')
    expect(wrapper.find('a[href="https://example.com/curry"]').exists()).toBe(true)
  })

  it('shows the amount apart from the ingredient, which links to every recipe that uses it', async () => {
    const { wrapper } = await mountDetail('/recipe/curry')
    const first = wrapper.find('.ingredient-list li')
    expect(first.find('.ingredient-amount').text()).toBe('1 cup')
    expect(first.find('a.ingredient-name').attributes('href')).toBe('/?ingredient=coconut+milk')
  })

  it('sums the recipe up in one line', async () => {
    const { wrapper } = await mountDetail('/recipe/curry')
    expect(wrapper.find('.recipe-summary').text()).toBe('Thai, 3 Ingredients, 2 Steps')
  })

  it('keeps the original amounts until the reader scales or converts them', async () => {
    const { wrapper } = await mountDetail('/recipe/curry')
    const items = () => wrapper.findAll('.ingredient-list li').map((item) => item.text())
    expect(items()).toEqual(['1 cup coconut milk', '200 g tofu', 'basil'])
    expect(wrapper.find('.ingredient-scale__original').text()).toBe('Servings: 4')
    wrapper.findComponent({ name: 'UiSelect' }).vm.$emit('update:modelValue', '8')
    await flushPromises()
    expect(items()).toEqual(['2 cups coconut milk', '400 g tofu', 'basil'])
    const unitButton = () => wrapper.findAll('.ingredient-scale button').find((button) => ['Original', 'Metric', 'US'].includes(button.text()))
    await unitButton()?.trigger('click')
    await unitButton()?.trigger('click')
    expect(items()).toEqual(['2 cups coconut milk', '14.11 oz tofu', 'basil'])
    await wrapper.findAll('.ingredient-scale button').find((button) => button.text() === 'Back to original amounts')?.trigger('click')
    expect(items()).toEqual(['1 cup coconut milk', '200 g tofu', 'basil'])
  })

  it('takes the language from the address', async () => {
    const { wrapper } = await mountDetail('/recipe/curry?lang=de')
    expect(wrapper.find('h1').text()).toBe('Gruenes Curry')
  })

  it('opens a step picture large when pressed', async () => {
    loadRecipe.mockResolvedValueOnce({ ...recipe, languages: { en: { title: 'Green curry', ingredients: [], steps: [{ image: '/media/a.webp', content: 'Simmer it' }] } } })
    const { wrapper } = await mountDetail('/recipe/curry')
    expect(document.querySelector('.zoom-image')).toBeNull()
    await wrapper.find('button[aria-label="Enlarge picture: Step 1"]').trigger('click')
    await flushPromises()
    expect(document.querySelector('.zoom-image')?.getAttribute('src')).toBe('/media/a.webp')
    wrapper.unmount()
  })

  it('says so when the recipe does not exist', async () => {
    const router = createTestRouter()
    await router.push('/recipe/nothing')
    const wrapper = mount(RecipeDetail, { props: { slug: 'nothing' }, global: { plugins: testPlugins(router) } })
    await flushPromises()
    expect(wrapper.find('h1').text()).toBe('Recipe not found')
  })

  it('goes back home keeping the language', async () => {
    const { wrapper, router } = await mountDetail('/recipe/curry?lang=de')
    const back = wrapper.findAll('button').find((button) => button.text().includes('Zurück'))
    await back?.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('home')
    expect(router.currentRoute.value.query.lang).toBe('de')
  })
})
