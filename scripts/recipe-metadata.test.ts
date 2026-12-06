import { describe, expect, it } from 'vitest'
import {
  estimateDifficulty,
  estimateCookingMinutes,
  estimateTime,
  generateSlug,
  processRecipe,
} from './recipe-metadata.ts'
import type { RecipeFile } from './recipe-types.ts'

const now = new Date('2026-01-02T03:04:05.000Z')

const english = {
  title: 'Tomato Soup: The Best!',
  ingredients: ['4 tomatoes', 'salt'],
  steps: [{ content: 'Chop.', image: 'a.jpg' }, 'Simmer for 2 hours.'],
}

const soup: RecipeFile = {
  cuisine: 'Italian',
  languages: {
    en: english,
  },
}

describe('recipe metadata', () => {
  it('builds a slug from the English title', () => {
    expect(generateSlug(soup)).toBe('tomato-soup-the-best')
  })

  it('adds time mentioned in a step to the base estimate', () => {
    expect(estimateTime(english)).toBe(2 * 5 + 2 * 2 + 120)
  })

  it('separates the time the steps name from the preparation', () => {
    expect(estimateCookingMinutes(english)).toBe(120)
    const { metadata } = processRecipe(soup, 'soup.json', now)
    expect(metadata.cookingMinutes).toBe(120)
    expect(metadata.preparationMinutes + metadata.cookingMinutes).toBe(metadata.estimatedTime)
    expect(metadata.ingredients).toEqual(['4 tomatoes', 'salt'])
    expect(metadata.diets).toContain('vegan')
  })

  it('never estimates below fifteen minutes', () => {
    expect(estimateTime({})).toBe(15)
  })

  it('rates a short recipe Easy and a long one Hard', () => {
    expect(estimateDifficulty(english)).toBe('Easy')
    expect(estimateDifficulty({ steps: Array.from({ length: 9 }, () => 'x') })).toBe('Hard')
  })

  it('collects the metadata of one recipe', () => {
    const { metadata } = processRecipe(soup, 'soup.json', now)
    expect(metadata).toMatchObject({
      id: 'soup',
      stepCount: 2,
      featuredImage: 'a.jpg',
      images: [{ url: 'a.jpg', alt: 'Step 1', step: 1 }],
      dateAdded: now.toISOString(),
    })
    expect(metadata.tags).toContain('Vegetarian')
  })
})

describe('card picture', () => {
  const languages = { en: { title: 'Soup', ingredients: ['salt'], steps: [{ image: 'step.jpg', content: 'Stir.' }] } }

  it('prefers the cover, which shows the finished dish, over the first step', () => {
    expect(processRecipe({ cover: 'dish.jpg', languages }, 'soup.json', new Date()).metadata.featuredImage).toBe('dish.jpg')
    expect(processRecipe({ languages }, 'soup.json', new Date()).metadata.featuredImage).toBe('step.jpg')
  })
})

