import type { Diet } from './recipe-types.ts'

const wordsPattern = (words: string[]): RegExp => new RegExp(`\\b(?:${words.join('|')})(?:s|es)?\\b`, 'i')

export const MEAT_OR_FISH = wordsPattern([
  'beef', 'pork', 'chicken', 'lamb', 'mutton', 'turkey', 'duck', 'veal', 'bacon', 'ham', 'sausage', 'chorizo', 'salami',
  'prosciutto', 'pancetta', 'guanciale', 'meat', 'mince', 'minced', 'meatball', 'steak', 'rib', 'brisket', 'oxtail', 'liver',
  'lard', 'gelatin', 'gelatine', 'fish', 'salmon', 'tuna', 'cod', 'anchovy', 'anchovies', 'sardine', 'mackerel', 'shrimp',
  'prawn', 'crab', 'lobster', 'squid', 'octopus', 'clam', 'mussel', 'oyster', 'scallop', 'bonito', 'dashi', 'katsuobushi',
])
const DAIRY = wordsPattern([
  'milk', 'buttermilk', 'cheese', 'butter', 'cream', 'yogurt', 'yoghurt', 'ghee', 'parmesan', 'mozzarella', 'ricotta',
  'mascarpone', 'feta', 'cheddar', 'pecorino', 'gorgonzola', 'paneer', 'whey', 'custard',
])
const EGG = wordsPattern(['egg', 'mayonnaise', 'mayo', 'meringue'])
const HONEY = wordsPattern(['honey'])
const GLUTEN = wordsPattern([
  'wheat', 'flour', 'bread', 'breadcrumb', 'panko', 'pasta', 'spaghetti', 'penne', 'macaroni', 'lasagne', 'lasagna', 'gnocchi',
  'noodle', 'udon', 'ramen', 'couscous', 'semolina', 'bulgur', 'barley', 'rye', 'seitan', 'tortilla', 'pizza', 'cracker',
  'biscuit', 'dumpling', 'beer', 'soy sauce',
])
const NUTS = wordsPattern([
  'nut', 'almond', 'walnut', 'cashew', 'pecan', 'hazelnut', 'pistachio', 'peanut', 'pine nut', 'macadamia', 'marzipan', 'nutella',
])

// These read as dairy or gluten but are neither, so they are removed before those two checks.
const NOT_DAIRY = /\b(?:coconut|almond|oat|soy|soya|rice|cashew)\s+(?:milk|cream|yogurt|yoghurt)|(?:peanut|nut|cocoa|cacao|shea)\s+butter/gi
const NOT_GLUTEN = /\b(?:rice|corn|almond|coconut|chickpea|buckwheat|tapioca|potato|gram)\s+(?:flour|noodles?)|gluten[- ]?free/gi

/** Diets an ingredient list is compatible with, judged by words in the lines; a line it cannot read counts as safe. */
export const detectDiets = (ingredients: string[]): Diet[] => {
  if (ingredients.length === 0) return []
  const text = ingredients.join('\n').toLowerCase()
  const dairyText = text.replace(NOT_DAIRY, '')
  const glutenText = text.replace(NOT_GLUTEN, '')
  const hasMeat = MEAT_OR_FISH.test(text)
  const hasDairy = DAIRY.test(dairyText)
  const hasEgg = EGG.test(text)
  const vegetarian = !hasMeat
  return [
    ...(vegetarian ? (['vegetarian'] as const) : []),
    ...(vegetarian && !hasDairy && !hasEgg && !HONEY.test(text) ? (['vegan'] as const) : []),
    ...(GLUTEN.test(glutenText) ? [] : (['glutenFree'] as const)),
    ...(hasDairy ? [] : (['dairyFree'] as const)),
    ...(NUTS.test(text) ? [] : (['nutFree'] as const)),
    ...(hasEgg ? [] : (['eggFree'] as const)),
  ]
}
