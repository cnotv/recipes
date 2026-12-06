import type { Diet } from '../../scripts/recipe-types'
import type { RecipeMetadata } from '../composables/useRecipes'
import { ingredientName } from './ingredientParts'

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

// Forms of an ingredient that are still that ingredient ("garlic cloves", "garlic paste").
const FORM_WORDS = new Set(['clove', 'cloves', 'paste', 'powder', 'leaves', 'seeds', 'flakes'])

const isVarietyOf = (name: string, other: string): boolean =>
  name.endsWith(` ${other}`) ||
  (name.startsWith(`${other} `) && FORM_WORDS.has(name.slice(other.length + 1))) ||
  name === `${other}s` ||
  name === `${other}es`

/** Every distinct ingredient across the recipes, for the filter's choices. A variety folds into the plain ingredient when that is listed too ("kosher salt" and "garlic cloves" into "salt" and "garlic"). */
export const ingredientNames = (recipes: RecipeMetadata[]): string[] => {
  const names = new Set(recipes.flatMap((recipe) => recipe.ingredients.map(ingredientName)).filter(Boolean))
  const plainest = (name: string): string => {
    const plainer = [...names].filter((other) => other !== name && isVarietyOf(name, other)).sort((first, second) => first.length - second.length)[0]
    return plainer === undefined ? name : plainest(plainer)
  }
  return [...new Set([...names].map(plainest))].sort((first, second) => first.localeCompare(second))
}
