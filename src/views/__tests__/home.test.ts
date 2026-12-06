// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { buildMetadata, createTestRouter, testPlugins } from './support'
import HomeView from '../HomeView.vue'
import { useCuisinePreference } from '../../composables/useCuisinePreference'
import { useRecipeSearch } from '../../composables/useRecipeSearch'
import { useLanguagePreference } from '../../composables/useLanguagePreference'

const recipes = [
  buildMetadata({ slug: 'curry', title: 'Green curry', cuisine: 'Thai', languages: ['en', 'de'] }),
  buildMetadata({ slug: 'sushi', title: 'Sushi rolls', cuisine: 'Japanese', languages: ['de'] }),
  ...Array.from({ length: 14 }, (_, index) =>
    buildMetadata({ slug: `pasta-${index}`, title: `Pasta number ${index}`, cuisine: 'Italian' }),
  ),
]

// jsdom has no ResizeObserver, which the time sliders in the filter panel measure with.
vi.stubGlobal('ResizeObserver', function ResizeObserverStub() {
  return { observe: () => undefined, unobserve: () => undefined, disconnect: () => undefined }
})

const loadRecipeIndex = vi.hoisted(() => vi.fn())

vi.mock('../../composables/useRecipes', () => ({
  useRecipes: () => ({ loadRecipeIndex, loadRecipe: async () => undefined }),
}))

const openFilter = async (wrapper: Awaited<ReturnType<typeof mountHome>>['wrapper'], name: string) => {
  await wrapper.findAll('.ui-filter-button').find((button) => button.text().startsWith(name))?.trigger('click')
  await flushPromises()
}

const mountHome = async (path = '/') => {
  const router = createTestRouter()
  await router.push(path)
  const wrapper = mount(HomeView, { global: { plugins: testPlugins(router) } })
  await flushPromises()
  return { wrapper, router }
}

describe('home view', () => {
  beforeEach(() => {
    loadRecipeIndex.mockImplementation(async (search = '') =>
      recipes.filter((recipe) => recipe.title.toLowerCase().includes(search.toLowerCase())),
    )
    localStorage.clear()
    useCuisinePreference().selectedCuisines.value = []
    useRecipeSearch().closeSearch()
    useLanguagePreference().setLanguage('en')
  })

  afterEach(() => vi.useRealTimers())

  it('starts filtered by the ingredient a recipe linked to', async () => {
    loadRecipeIndex.mockImplementation(async () => [
      buildMetadata({ slug: 'curry', title: 'Green curry', ingredients: ['200 g tofu'] }),
      buildMetadata({ slug: 'stew', title: 'Beef stew', ingredients: ['500 g beef'] }),
    ])
    const { wrapper } = await mountHome('/?ingredient=tofu')
    expect(wrapper.text()).toContain('Green curry')
    expect(wrapper.text()).not.toContain('Beef stew')
  })

  it('shows the first page of recipes in the chosen language', async () => {
    const { wrapper } = await mountHome()
    expect(wrapper.text()).toContain('Pasta number 0')
    expect(wrapper.text()).toContain('Green curry')
    expect(wrapper.text()).not.toContain('Pasta number 13')
    expect(wrapper.text()).not.toContain('Sushi rolls')
  })

  it('asks for matching recipes after the search text changes and shows them', async () => {
    vi.useFakeTimers()
    const { wrapper } = await mountHome()
    useRecipeSearch().searchText.value = 'sushi'
    await vi.advanceTimersByTimeAsync(300)
    await flushPromises()
    expect(loadRecipeIndex).toHaveBeenLastCalledWith('sushi')
    expect(wrapper.text()).not.toContain('Pasta number 0')
  })

  it('says nothing matched when the search finds no recipe', async () => {
    vi.useFakeTimers()
    const { wrapper } = await mountHome()
    useRecipeSearch().searchText.value = 'zzz'
    await vi.advanceTimersByTimeAsync(300)
    await flushPromises()
    expect(wrapper.text()).toContain('No recipes match your search')
  })

  it('narrows the list to the preferred cuisine', async () => {
    useCuisinePreference().selectedCuisines.value = ['Thai']
    const { wrapper } = await mountHome()
    expect(wrapper.text()).toContain('Green curry')
    expect(wrapper.text()).not.toContain('Pasta number 0')
  })

  it('is headed Recipes and narrows the list by every cuisine chip pressed', async () => {
    const { wrapper } = await mountHome()
    expect(wrapper.find('h1').text()).toBe('Recipes')
    const chip = (name: string) => wrapper.findAll('.ui-chips button').find((button) => button.text() === name)
    await openFilter(wrapper, 'Cuisine')
    await chip('Thai')?.trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('Green curry')
    expect(wrapper.text()).not.toContain('Pasta number 0')
    await chip('Italian')?.trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('Green curry')
    expect(wrapper.text()).toContain('Pasta number 0')
    await chip('Thai')?.trigger('click')
    await chip('Italian')?.trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('Pasta number 0')
    expect(wrapper.text()).toContain('Green curry')
  })

  it('filters by diet and says when nothing matches', async () => {
    loadRecipeIndex.mockResolvedValue([
      buildMetadata({ slug: 'salad', title: 'Green salad', diets: ['vegetarian', 'vegan'] }),
      buildMetadata({ slug: 'steak', title: 'Steak', diets: [] }),
    ])
    const { wrapper } = await mountHome()
    const chip = (name: string) => wrapper.findAll('.ui-chips button').find((button) => button.text() === name)
    await openFilter(wrapper, 'Diet and intolerances')
    await chip('Vegan')?.trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('Green salad')
    expect(wrapper.text()).not.toContain('Steak')
    await chip('Gluten free')?.trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('No recipe matches these filters')
  })

  it('shows hours and minutes, the difficulty and whether the recipe is vegan under each card', async () => {
    loadRecipeIndex.mockResolvedValue([
      buildMetadata({ slug: 'salad', title: 'Green salad', difficulty: 'Easy', estimatedTime: 95, diets: ['vegan'] }),
      buildMetadata({ slug: 'steak', title: 'Steak', difficulty: 'Hard', estimatedTime: 40, diets: [] }),
    ])
    const { wrapper } = await mountHome()
    const cards = wrapper.findAll('.ui-recipe-card')
    expect(cards[0].find('.ui-recipe-card__meta').text()).toBe('Italian, 1 h 35 min')
    expect(cards[0].find('.ui-recipe-card__badges').text()).toBe('EasyVegan')
    expect(cards[1].find('.ui-recipe-card__badges').text()).toBe('HardNot vegan')
  })

  it('follows the language preference and writes it to the address', async () => {
    const { wrapper, router } = await mountHome()
    useLanguagePreference().setLanguage('de')
    await flushPromises()
    expect(wrapper.text()).toContain('Sushi rolls')
    expect(wrapper.text()).not.toContain('Pasta number 0')
    expect(router.currentRoute.value.query.lang).toBe('de')
  })

  it('loads the next page when the reader scrolls to the bottom', async () => {
    const { wrapper } = await mountHome()
    vi.useFakeTimers()
    window.dispatchEvent(new Event('scroll'))
    await vi.advanceTimersByTimeAsync(600)
    await flushPromises()
    expect(wrapper.text()).toContain('Pasta number 13')
  })

  it('opens a recipe with its language in the address', async () => {
    const { wrapper, router } = await mountHome()
    const open = wrapper.findAll('button').find((button) => button.text().includes('Green curry') || button.text().includes('View Recipe'))
    expect(open).toBeDefined()
    await open?.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('recipe-detail')
    expect(router.currentRoute.value.query.lang).toBe('en')
  })
})
