import { parseIngredient } from './ingredientScale'

export type IngredientParts = { amount: string; name: string; note: string }

// Counting words that belong to the amount ("1 can", "a pinch of", "as needed").
const LEADING_MEASURE = /^(?:as needed\s+|as required\s+|(?:an?\s+)?(?:(?:cans?|servings?|pinch|dash|handful|bunch|sprigs?|slices?|pieces?|stalks?|cloves?|packages?)\s+)?of\s+|(?:an?\s+)?(?:cans?|servings?|pinch|dash|handful|bunch|sprigs?|slices?|pieces?|stalks?|cloves?|packages?)\s+)/i
// Where the name ends: a comma, a bracket, an alternative or a cooking note.
const NAME_END = /[,(;]|\s+or\s+|\s+(?:to taste|as needed|as required|for\s|such as\s|approximately\s|about\s)/i
const TRAILING_AMOUNT = /\s+(\d[\d.,/]*\s*[\p{L}\p{M}]*\.?)$/u
const MOST_WORDS_IN_A_NAME = 5

/** A recipe line as amount, ingredient name and the rest of it ("2 tbsp", "garlic", "minced"). */
export const splitIngredient = (line: string): IngredientParts => {
  const text = line.replace(/(\d)\s+to\s+(\d)/g, '$1-$2').trim()
  const parsed = parseIngredient(text)
  const trailing = parsed ? undefined : text.match(TRAILING_AMOUNT)
  const rest = parsed?.rest ?? (trailing ? text.slice(0, trailing.index) : text)
  const leading = parsed ? text.slice(0, text.length - parsed.rest.length).trim() : (trailing?.[1] ?? '')
  const measure = rest.match(LEADING_MEASURE)?.[0] ?? ''
  const afterMeasure = rest.slice(measure.length)
  const end = afterMeasure.search(NAME_END)
  const name = (end === -1 ? afterMeasure : afterMeasure.slice(0, end)).trim()
  const note = (end === -1 ? '' : afterMeasure.slice(end)).replace(/^\s*[,;]\s*/, '').trim()
  return { amount: [leading, measure.trim()].filter(Boolean).join(' '), name, note }
}

/** The lower case name of the ingredient on a line; empty when the line is not one clear ingredient. */
export const ingredientName = (line: string): string => {
  const { name } = splitIngredient(line)
  return name.split(/\s+/).length > MOST_WORDS_IN_A_NAME ? '' : name.toLowerCase()
}
