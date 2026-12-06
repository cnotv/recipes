import type { DatabaseSync } from 'node:sqlite'
import { LANGUAGES, translateRecipe } from './model-recipe.ts'
import { listAllPublishedRecipes } from './recipes.ts'
import type { ModelCall } from './submission-types.ts'
import { userMessage } from './user-error.ts'

type BackfillResult = { translated: string[]; failed: { slug: string; reason: string }[] }

/**
 * Gives every published recipe a translation in every site language it lacks, from its English text
 * (else its first language). Only the missing rows are written, so existing text is never replaced and
 * a recipe that is complete costs no model call. Step pictures carry over by position.
 */
export const backfillTranslations = async (database: DatabaseSync, callModel: ModelCall): Promise<BackfillResult> => {
  const incomplete = listAllPublishedRecipes(database).filter((recipe) => LANGUAGES.some((language) => recipe.languages[language] === undefined))
  const insert = database.prepare(
    'INSERT INTO recipe_translations (recipe_id, language, title, description, ingredients, steps) VALUES ((SELECT id FROM recipes WHERE slug = ?), ?, ?, ?, ?, ?)',
  )
  // Sequential on purpose: the free model tier rate limits parallel calls.
  return incomplete.reduce<Promise<BackfillResult>>(
    async (previous, recipe) => {
      const result = await previous
      const sourceLanguage = LANGUAGES.find((language) => recipe.languages[language] !== undefined)
      if (sourceLanguage === undefined) return result
      const source = recipe.languages[sourceLanguage]
      try {
        const translations = await translateRecipe(callModel, { ...source, difficulty: recipe.difficulty, steps: source.steps.map((step) => step.content) }, sourceLanguage)
        LANGUAGES.filter((language) => recipe.languages[language] === undefined).forEach((language) =>
          insert.run(
            recipe.slug,
            language,
            translations[language].title,
            translations[language].description ?? null,
            JSON.stringify(translations[language].ingredients),
            // The model sees step text only; the pictures belong to the step, so they carry over by position.
            JSON.stringify(translations[language].steps.map((step, index) => ({ content: step.content, image: source.steps[index].image }))),
          ),
        )
        return { ...result, translated: [...result.translated, recipe.slug] }
      } catch (error) {
        return { ...result, failed: [...result.failed, { slug: recipe.slug, reason: userMessage(error, 'The translation failed') }] }
      }
    },
    Promise.resolve({ translated: [], failed: [] }),
  )
}
