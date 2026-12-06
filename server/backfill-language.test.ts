import { describe, expect, it } from 'vitest'
import { backfillLanguage } from './backfill-language.ts'
import { findPublishedRecipeBySlug } from './recipes.ts'
import type { ModelCall } from './submission-types.ts'
import { createTestDatabase, curry as bareCurry, soup } from './test-support.ts'

const curry = { ...bareCurry, languages: { en: { ...bareCurry.languages.en, steps: [{ content: 'Cook.', image: '' }] } } }

const italian = (title: string, ingredients: number, steps: number) => ({
  title,
  ingredients: Array.from({ length: ingredients }, (_, index) => `ingrediente ${index}`),
  steps: Array.from({ length: steps }, (_, index) => `passaggio ${index}`),
})

/** Answers a translation request with the right counts, like a model that behaves. */
const model: ModelCall = async ({ user }) => {
  const { title, ingredients, steps } = JSON.parse(user) as { title: string; ingredients: unknown[]; steps: unknown[] }
  const one = italian(`${title} IT`, ingredients.length, steps.length)
  return JSON.stringify({ en: one, de: one, jp: one, th: one, it: one })
}

describe('backfillLanguage', () => {
  it('adds only the missing Italian text, keeps step pictures and leaves other languages alone', async () => {
    const database = createTestDatabase([soup, curry])
    const result = await backfillLanguage(database, model, 'it')
    expect(result).toEqual({ translated: ['tomato-soup', 'chickpea-curry'], failed: [] })
    const stored = findPublishedRecipeBySlug(database, 'tomato-soup')
    expect(Object.keys(stored?.languages ?? {})).toEqual(['en', 'de', 'it'])
    expect(stored?.languages.it.title).toBe('Tomato Soup IT')
    expect(stored?.languages.it.steps).toEqual([{ content: 'passaggio 0', image: 'a.jpg' }])
    expect(stored?.languages.de.title).toBe('Tomatensuppe')
  })

  it('skips a recipe that already has the language, so a rerun costs nothing', async () => {
    const database = createTestDatabase([soup])
    await backfillLanguage(database, model, 'it')
    let calls = 0
    const result = await backfillLanguage(database, async (request) => (calls += 1, model(request)), 'it')
    expect(result.translated).toEqual([])
    expect(calls).toBe(0)
  })

  it('reports a recipe the model fails on and carries on with the rest', async () => {
    const database = createTestDatabase([soup, curry])
    const flaky: ModelCall = async (request) => {
      if (request.user.includes('Chickpea')) return 'not json'
      return model(request)
    }
    const result = await backfillLanguage(database, flaky, 'it')
    expect(result.translated).toEqual(['tomato-soup'])
    expect(result.failed.map((failure) => failure.slug)).toEqual(['chickpea-curry'])
  })
})
