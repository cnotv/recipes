import type { DatabaseSync } from 'node:sqlite'
import { translateRecipe } from './model-recipe.ts'
import { listAllPublishedRecipes } from './recipes.ts'
import type { ModelCall } from './submission-types.ts'
import { userMessage } from './user-error.ts'

type BackfillLanguage = 'it'

type BackfillResult = { translated: string[]; failed: { slug: string; reason: string }[] }

/**
 * Adds one language to every published recipe that lacks it, from the recipe's English text.
 * Only that language's row is written; the existing translations are never touched.
 */
export const backfillLanguage = async (database: DatabaseSync, callModel: ModelCall, language: BackfillLanguage): Promise<BackfillResult> => {
  const missing = listAllPublishedRecipes(database).filter((recipe) => recipe.languages[language] === undefined && recipe.languages.en !== undefined)
  const insert = database.prepare(
    'INSERT INTO recipe_translations (recipe_id, language, title, description, ingredients, steps) VALUES ((SELECT id FROM recipes WHERE slug = ?), ?, ?, ?, ?, ?)',
  )
  // Sequential on purpose: the free model tier rate limits parallel calls.
  const outcomes = await missing.reduce<Promise<BackfillResult>>(async (previous, recipe) => {
    const result = await previous
    const english = recipe.languages.en
    try {
      const translated = (await translateRecipe(callModel, { ...english, difficulty: recipe.difficulty, steps: english.steps.map((step) => step.content) }, 'en'))[language]
      insert.run(
        recipe.slug,
        language,
        translated.title,
        translated.description ?? null,
        JSON.stringify(translated.ingredients),
        // The model sees step text only; the pictures belong to the step, so they carry over by position.
        JSON.stringify(translated.steps.map((step, index) => ({ content: step.content, image: english.steps[index].image }))),
      )
      return { ...result, translated: [...result.translated, recipe.slug] }
    } catch (error) {
      return { ...result, failed: [...result.failed, { slug: recipe.slug, reason: userMessage(error, 'The translation failed') }] }
    }
  }, Promise.resolve({ translated: [], failed: [] }))
  return outcomes
}
