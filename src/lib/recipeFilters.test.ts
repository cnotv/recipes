import { describe, expect, it } from 'vitest'
import { activeFilterCount, filterRecipes, ingredientNames, NO_FILTERS, timeBounds } from './recipeFilters'
import { buildMetadata } from '../views/__tests__/support'

const curry = buildMetadata({
  slug: 'curry', title: 'Curry', cuisine: 'Thai', difficulty: 'Easy', estimatedTime: 40, preparationMinutes: 25, cookingMinutes: 15,
  ingredients: ['1 can coconut milk', '2 tbsp curry paste', '200 g tofu'], diets: ['vegetarian', 'vegan'],
})
const stew = buildMetadata({
  slug: 'stew', title: 'Stew', cuisine: 'German', difficulty: 'Hard', estimatedTime: 180, preparationMinutes: 30, cookingMinutes: 150,
  ingredients: ['500 g beef', '2 carrots'], diets: [],
})
const mystery = buildMetadata({ slug: 'mystery', title: 'Mystery', cuisine: undefined, ingredients: [], diets: [] })
const recipes = [curry, stew, mystery]
const slugs = (filters: Partial<typeof NO_FILTERS>) => filterRecipes(recipes, { ...NO_FILTERS, ...filters }).map((recipe) => recipe.slug)

describe('filterRecipes', () => {
  it('keeps everything without filters', () => {
    expect(slugs({})).toEqual(['curry', 'stew', 'mystery'])
  })

  it('matches any chosen cuisine, Unknown for a recipe without one', () => {
    expect(slugs({ cuisines: ['Thai', 'German'] })).toEqual(['curry', 'stew'])
    expect(slugs({ cuisines: ['Unknown'] })).toEqual(['mystery'])
  })

  it('needs every ingredient term, whatever the letter case', () => {
    expect(slugs({ ingredients: ['Tofu', 'coconut'] })).toEqual(['curry'])
    expect(slugs({ ingredients: ['tofu', 'beef'] })).toEqual([])
  })

  it('matches any chosen difficulty', () => {
    expect(slugs({ difficulties: ['hard'] })).toEqual(['stew'])
  })

  it('needs every chosen diet', () => {
    expect(slugs({ diets: ['vegan'] })).toEqual(['curry'])
    expect(slugs({ diets: ['vegan', 'glutenFree'] })).toEqual([])
  })

  it('limits total, preparation and cooking time separately', () => {
    expect(slugs({ totalMinutes: [0, 60] })).toEqual(['curry', 'mystery'])
    expect(slugs({ cookingMinutes: [60, 200] })).toEqual(['stew'])
    expect(slugs({ preparationMinutes: [0, 30], cookingMinutes: [0, 20] })).toEqual(['curry', 'mystery'])
  })
})

describe('timeBounds', () => {
  it('runs from zero to the longest recipe rounded up to five minutes', () => {
    expect(timeBounds(recipes, 'estimatedTime')).toEqual([0, 180])
    expect(timeBounds([buildMetadata({ slug: 'a', title: 'A', cookingMinutes: 7 })], 'cookingMinutes')).toEqual([0, 10])
    expect(timeBounds([], 'cookingMinutes')).toEqual([0, 5])
  })
})

describe('activeFilterCount', () => {
  it('counts each chosen value and each time range', () => {
    expect(activeFilterCount(NO_FILTERS)).toBe(0)
    expect(activeFilterCount({ ...NO_FILTERS, cuisines: ['Thai', 'German'], diets: ['vegan'], totalMinutes: [0, 30] })).toBe(4)
  })
})

describe('ingredientNames', () => {
  it('folds forms and plurals into the plain ingredient when it is listed', () => {
    const garlic = buildMetadata({
      slug: 'garlic', title: 'Garlic', diets: [],
      ingredients: ['2 garlic', '3 garlic cloves', '1 garlic clove', '1 tbsp garlic paste', '2 onions', '1 onion', '1 tbsp curry paste'],
    })
    expect(ingredientNames([garlic])).toEqual(['curry paste', 'garlic', 'onion'])
  })

  it('lists each distinct ingredient once, without amounts, units or notes, sorted', () => {
    const salad = buildMetadata({ slug: 'salad', title: 'Salad', ingredients: ['1 1/2 cups Tofu, cubed', '2 carrots (large)', 'salt'], diets: [] })
    const sauces = buildMetadata({
      slug: 'sauces', title: 'Sauces', diets: [],
      ingredients: ['15 ml Tonkatsu sauce or regular soy sauce', '10 to 15 ml garam masala', 'Black pepper to taste', 'A pinch salt', '15 g of sugar', '1 red onion for garnish'],
    })
    const salts = buildMetadata({
      slug: 'salts', title: 'Salts', diets: [],
      ingredients: ['1 tsp kosher salt', '1 tsp Diamond Crystal kosher salt', 'As needed salt', 'Fine salt to taste', 'a pinch of salt', '1 tsp salt for noodles'],
    })
    expect(ingredientNames([curry, stew, salad, sauces, salts, mystery])).toEqual([
      'beef', 'black pepper', 'carrots', 'coconut milk', 'curry paste', 'garam masala', 'red onion', 'salt', 'sugar', 'tofu', 'tonkatsu sauce',
    ])
  })
})
