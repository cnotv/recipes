import type { Diet } from '../../scripts/recipe-types'
import type { RecipeMetadata } from '../composables/useRecipes'
import { parseIngredient } from './ingredientScale'

export type MinuteRange = [from: number, to: number]

export type RecipeFilters = {
  cuisines: string[]
  /** Every term must appear in some ingredient line. */
  ingredients: string[]
  difficulties: string[]
  /** Every chosen diet or intolerance must hold. */
  diets: Diet[]
  /** A null range does not restrict. */
  totalMinutes: MinuteRange | null
  preparationMinutes: MinuteRange | null
  cookingMinutes: MinuteRange | null
}

export const NO_FILTERS: RecipeFilters = {
  cuisines: [],
  ingredients: [],
  difficulties: [],
  diets: [],
  totalMinutes: null,
  preparationMinutes: null,
  cookingMinutes: null,
}

const inRange = (minutes: number, range: MinuteRange | null): boolean => range === null || (minutes >= range[0] && minutes <= range[1])

const hasIngredient = (recipe: RecipeMetadata, term: string): boolean =>
  recipe.ingredients.some((line) => line.toLowerCase().includes(term.toLowerCase()))

/** The recipes that pass every chosen filter. */
export const filterRecipes = (recipes: RecipeMetadata[], filters: RecipeFilters): RecipeMetadata[] =>
  recipes.filter(
    (recipe) =>
      (filters.cuisines.length === 0 || filters.cuisines.includes(recipe.cuisine || 'Unknown')) &&
      filters.ingredients.every((term) => hasIngredient(recipe, term)) &&
      (filters.difficulties.length === 0 || filters.difficulties.includes(recipe.difficulty.toLowerCase())) &&
      filters.diets.every((diet) => recipe.diets.includes(diet)) &&
      inRange(recipe.estimatedTime, filters.totalMinutes) &&
      inRange(recipe.preparationMinutes, filters.preparationMinutes) &&
      inRange(recipe.cookingMinutes, filters.cookingMinutes),
  )

const SLIDER_STEP_MINUTES = 5

/** The slider bounds of one time field: zero up to the longest recipe, rounded up to a slider step. */
export const timeBounds = (recipes: RecipeMetadata[], field: 'estimatedTime' | 'preparationMinutes' | 'cookingMinutes'): MinuteRange => [
  0,
  Math.max(SLIDER_STEP_MINUTES, Math.ceil(Math.max(0, ...recipes.map((recipe) => recipe[field])) / SLIDER_STEP_MINUTES) * SLIDER_STEP_MINUTES),
]

/** How many filters are narrowing the list, for the summary on the filter panel. */
export const activeFilterCount = (filters: RecipeFilters): number =>
  filters.cuisines.length +
  filters.ingredients.length +
  filters.difficulties.length +
  filters.diets.length +
  [filters.totalMinutes, filters.preparationMinutes, filters.cookingMinutes].filter((range) => range !== null).length

// Counting words that precede the real name ("1 can coconut milk", "a pinch salt", "15 g of sugar").
const LEADING_MEASURE = /^(?:(?:as needed|as required)\s+)?(?:(?:an?\s+)?(?:cans?|servings?|pinch|dash|handful|bunch|sprigs?|slices?|pieces?|stalks?|cloves?|packages?)\s+)?(?:of\s+)?/
// Cooking notes that follow the name ("black pepper to taste", "diced onion for garnish", "beef such as ribeye").
const TRAILING_NOTE = /\s+(?:to taste|as needed|as required|for\s|such as\s|approximately\s|about\s).*$/
const TRAILING_AMOUNT = /\s+\d[\d.,/]*\s*\p{L}*\.?$/u
const MOST_WORDS_IN_A_NAME = 5

/** One ingredient out of a recipe line: no amount, unit, note or alternative; empty when the line is not a clear single ingredient. */
const ingredientName = (line: string): string => {
  const unranged = line.replace(/(\d)\s+to\s+(\d)/g, '$1-$2')
  const bare = (parseIngredient(unranged)?.rest ?? unranged).replace(TRAILING_AMOUNT, '')
  const name = bare
    .split(/[,(;]|\s+or\s+|\s+and\/or\s+/)[0]
    .trim()
    .toLowerCase()
    .replace(LEADING_MEASURE, '')
    .replace(TRAILING_NOTE, '')
    .trim()
  return name.split(/\s+/).length > MOST_WORDS_IN_A_NAME ? '' : name
}

/** Every distinct ingredient across the recipes, for the filter's choices. A variety folds into the plain ingredient when that is listed too ("kosher salt" into "salt"). */
export const ingredientNames = (recipes: RecipeMetadata[]): string[] => {
  const names = new Set(recipes.flatMap((recipe) => recipe.ingredients.map(ingredientName)).filter(Boolean))
  const plainest = (name: string): string =>
    [...names].filter((other) => name.endsWith(` ${other}`)).sort((first, second) => first.length - second.length)[0] ?? name
  return [...new Set([...names].map(plainest))].sort((first, second) => first.localeCompare(second))
}
