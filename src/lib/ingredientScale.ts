import { MEAT_OR_FISH } from '../../scripts/dietary'

export type UnitSystem = 'original' | 'metric' | 'us'

type UnitKind = 'mass' | 'volume'
type Unit = { kind: UnitKind; baseAmount: number; system: 'metric' | 'us'; names: string[] }

// Mass in grams, volume in millilitres. Spoons and cups use the US sizes.
const UNITS: Record<string, Unit> = {
  g: { kind: 'mass', baseAmount: 1, system: 'metric', names: ['g', 'gram', 'grams', 'gramm'] },
  kg: { kind: 'mass', baseAmount: 1000, system: 'metric', names: ['kg', 'kilogram', 'kilograms'] },
  oz: { kind: 'mass', baseAmount: 28.3495, system: 'us', names: ['oz', 'ounce', 'ounces'] },
  lb: { kind: 'mass', baseAmount: 453.592, system: 'us', names: ['lb', 'lbs', 'pound', 'pounds'] },
  ml: { kind: 'volume', baseAmount: 1, system: 'metric', names: ['ml', 'milliliter', 'milliliters', 'millilitre', 'millilitres'] },
  dl: { kind: 'volume', baseAmount: 100, system: 'metric', names: ['dl', 'deciliter', 'deciliters'] },
  l: { kind: 'volume', baseAmount: 1000, system: 'metric', names: ['l', 'liter', 'liters', 'litre', 'litres'] },
  tsp: { kind: 'volume', baseAmount: 4.92892, system: 'us', names: ['tsp', 'teaspoon', 'teaspoons', 'tl', 'cucchiaino', 'cucchiaini'] },
  tbsp: { kind: 'volume', baseAmount: 14.7868, system: 'us', names: ['tbsp', 'tablespoon', 'tablespoons', 'el', 'cucchiaio', 'cucchiai'] },
  cup: { kind: 'volume', baseAmount: 236.588, system: 'us', names: ['cup', 'cups', 'tasse', 'tassen'] },
}

const UNIT_BY_NAME = new Map(Object.entries(UNITS).flatMap(([unit, { names }]) => names.map((name) => [name, unit] as const)))

const UNICODE_FRACTIONS: Record<string, number> = {
  '¼': 0.25, '½': 0.5, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875,
}

const NUMBER = String.raw`\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?\s*[¼½¾⅓⅔⅛⅜⅝⅞]|[¼½¾⅓⅔⅛⅜⅝⅞]|\d+(?:[.,]\d+)?`
const LINE = new RegExp(`^\\s*(${NUMBER})(?:\\s*[-–]\\s*(${NUMBER}))?\\s*([A-Za-zÄÖÜäöü]+\\.?)?(.*)$`)

// Italian and many other imports write the amount after the name: "Penne Rigate 320 g".
const TRAILING_LINE = new RegExp(`^(.+?)\\s+(${NUMBER})(?:\\s*([A-Za-zÄÖÜäöü]+\\.?))?\\s*$`)

export type ParsedIngredient = { low: number; high?: number; unit?: string; rest: string }

const parseNumber = (text: string): number => {
  const trimmed = text.trim()
  const unicode = [...trimmed].find((character) => character in UNICODE_FRACTIONS)
  if (unicode) return (Number.parseFloat(trimmed.replace(unicode, '')) || 0) + UNICODE_FRACTIONS[unicode]
  const mixed = trimmed.match(/^(\d+)\s+(\d+)\/(\d+)$/)
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3])
  const fraction = trimmed.match(/^(\d+)\/(\d+)$/)
  if (fraction) return Number(fraction[1]) / Number(fraction[2])
  return Number.parseFloat(trimmed.replace(',', '.'))
}

const parseTrailing = (line: string): ParsedIngredient | undefined => {
  const match = line.match(TRAILING_LINE)
  if (!match) return undefined
  const [, name, amount, word] = match
  const unit = word === undefined ? undefined : UNIT_BY_NAME.get(word.replace(/\.$/, '').toLowerCase())
  // A trailing word that is no unit means the number is part of the name, such as "flour type 00 for pizza".
  return word !== undefined && unit === undefined ? undefined : { low: parseNumber(amount), unit, rest: name.trim() }
}

/** Splits "1 1/2 cups flour" or "flour 1 1/2 cups" into amount, known unit and the remaining words; undefined when the line has no amount. */
export const parseIngredient = (line: string): ParsedIngredient | undefined => {
  const match = line.match(LINE)
  if (!match) return parseTrailing(line)
  const [, low, high, word = '', tail = ''] = match
  const unit = UNIT_BY_NAME.get(word.replace(/\.$/, '').toLowerCase())
  return {
    low: parseNumber(low),
    high: high === undefined ? undefined : parseNumber(high),
    unit,
    rest: unit ? tail.trim() : `${word}${tail}`.trim(),
  }
}

const FRACTION_STEPS: Array<[number, string]> = [[0.25, '1/4'], [1 / 3, '1/3'], [0.5, '1/2'], [2 / 3, '2/3'], [0.75, '3/4']]
const FRACTION_TOLERANCE = 0.04

/** Quarters and thirds for cooking spoons and cups, otherwise at most two decimals. */
export const formatAmount = (value: number, asFraction: boolean): string => {
  const nearestWhole = Math.round(value)
  if (asFraction && nearestWhole > 0 && Math.abs(value - nearestWhole) < FRACTION_TOLERANCE) return String(nearestWhole)
  const whole = Math.floor(value + FRACTION_TOLERANCE)
  const remainder = value - whole
  const fraction = asFraction ? FRACTION_STEPS.find(([step]) => Math.abs(remainder - step) < FRACTION_TOLERANCE) : undefined
  if (fraction) return `${whole > 0 ? `${whole} ` : ''}${fraction[1]}`
  const rounded = Math.round(value * 100) / 100
  return String(Number.isInteger(rounded) ? rounded : rounded.toFixed(rounded * 10 === Math.round(rounded * 10) ? 1 : 2))
}

const PREFERRED_UNITS: Record<'metric' | 'us', Record<UnitKind, Array<[string, number]>>> = {
  metric: { mass: [['g', 1000], ['kg', Infinity]], volume: [['ml', 1000], ['l', Infinity]] },
  // Upper bounds are in grams or millilitres: a tablespoon reads better than 3 teaspoons.
  us: { mass: [['oz', 453.592], ['lb', Infinity]], volume: [['tsp', 14], ['tbsp', 59], ['cup', Infinity]] },
}

const convert = (amount: number, unit: string, target: 'metric' | 'us'): { amount: number; unit: string } => {
  const { kind, baseAmount, system } = UNITS[unit]
  if (system === target) return { amount, unit }
  const base = amount * baseAmount
  const [targetUnit] = PREFERRED_UNITS[target][kind].find(([, upTo]) => base < upTo) ?? PREFERRED_UNITS[target][kind].at(-1) ?? [unit]
  return { amount: base / UNITS[targetUnit].baseAmount, unit: targetUnit }
}

/** The ingredient line with every amount multiplied by `factor` and, when asked, its unit converted. */
export const scaleIngredient = (line: string, factor: number, system: UnitSystem): string => {
  if (factor === 1 && system === 'original') return line
  const parsed = parseIngredient(line)
  if (!parsed) return line
  const target = system === 'original' ? undefined : system
  const low = parsed.unit && target ? convert(parsed.low * factor, parsed.unit, target) : { amount: parsed.low * factor, unit: parsed.unit }
  const high = parsed.high === undefined ? undefined : (parsed.unit && target ? convert(parsed.high * factor, parsed.unit, target) : { amount: parsed.high * factor, unit: parsed.unit })
  const asFraction = low.unit === 'cup' || low.unit === 'tbsp' || low.unit === 'tsp'
  // A range keeps the unit of its lower end so both numbers read in the same unit.
  const highAmount = high === undefined || high.unit === low.unit ? high?.amount : undefined
  const amountText = [formatAmount(low.amount, asFraction), highAmount === undefined ? '' : formatAmount(highAmount, asFraction)]
    .filter(Boolean)
    .join('-')
  const unitText = low.unit === 'cup' && low.amount > 1.04 ? 'cups' : (low.unit ?? '')
  return [amountText, unitText, parsed.rest].filter(Boolean).join(' ')
}

export type ResolvedIngredient = { line: string; estimated: boolean }

const GRAMS_PER_PERSON = 100
const MIN_KEYWORD_LENGTH = 4
const NON_NAME_WORDS = new Set(['taste', 'fresh', 'freshly', 'chopped', 'finely', 'ground', 'pinch', 'dash', 'optional', 'sliced', 'minced', 'extra', 'large', 'small', 'with', 'for', 'and', 'the'])

const nameWords = (line: string): string[] =>
  (line.toLowerCase().match(/[a-zäöüß]+/g) ?? []).filter((word) => word.length >= MIN_KEYWORD_LENGTH && !NON_NAME_WORDS.has(word))

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** An amount with a known unit written in the steps just before one of the ingredient's words, such as "add 2 tbsp of the soy sauce". */
const amountInSteps = (line: string, stepTexts: string[]): string | undefined => {
  const text = stepTexts.join(' ')
  return nameWords(line)
    .map((word) => text.match(new RegExp(`(${NUMBER})\\s*([A-Za-z]+\\.?)\\s+(?:of\\s+)?(?:(?:the|your|fresh|chopped|ground)\\s+)?(?:[\\w-]+\\s+){0,1}?${escapeRegExp(word)}`, 'i')))
    .map((match) => (match && UNIT_BY_NAME.has(match[2].replace(/\.$/, '').toLowerCase()) ? `${match[1].trim()} ${match[2]}` : undefined))
    .find((found) => found !== undefined)
}

const SEASONING = /\b(?:salt|pepper|peppercorn|spice|paprika|cumin|turmeric|cinnamon|nutmeg|clove|cardamom|coriander|saffron|curry powder|chili|chilli|herb|basil|parsley|cilantro|thyme|oregano|rosemary|mint|dill|chive|sage|bay|vanilla|oil|vinegar|sugar|honey|sauce|paste|stock|broth|bouillon|wine|water|garlic|ginger|lemon|lime|zest|yeast|baking|msg|dashi|sale|pepe|olio|basilico|aceto|zucchero|prezzemolo|aglio|q\.?\s?b)/i
// Meat, fish and starches carry most of a dish's weight.
const STAPLE = /\b(?:rice|potato|bean|lentil|chickpea|quinoa|oat|corn|noodle|pasta|bread|flour|couscous|udon|ramen|gnocchi|dumpling|spaetzle|spätzle)/i
const HEAVY_WEIGHT = 3

const weightOf = (line: string): number => (MEAT_OR_FISH.test(line) || STAPLE.test(line) ? HEAVY_WEIGHT : 1)

const gramsWritten = (line: string): number => {
  const parsed = parseIngredient(line)
  const unit = parsed?.unit ? UNITS[parsed.unit] : undefined
  return parsed && unit ? parsed.low * unit.baseAmount : 0
}

/**
 * Gives every line without an amount one: the amount the steps mention, otherwise a share of the dish's
 * 100 g per person. The share goes to the lines that give a dish its weight, meat and starch most of all,
 * and what the other lines already weigh is taken off first. Seasonings stay as written.
 */
export const resolveAmounts = (ingredients: string[], stepTexts: string[], servings: number): ResolvedIngredient[] => {
  const withoutAmount = ingredients.filter((line) => parseIngredient(line) === undefined)
  const fromSteps = new Map(withoutAmount.map((line) => [line, amountInSteps(line, stepTexts)] as const))
  const bulkLines = withoutAmount.filter((line) => fromSteps.get(line) === undefined && !SEASONING.test(line))
  const totalWeight = bulkLines.reduce((sum, line) => sum + weightOf(line), 0)
  const writtenGrams = ingredients.reduce((sum, line) => sum + gramsWritten(line), 0)
  const remainingGrams = Math.max(0, GRAMS_PER_PERSON * servings - writtenGrams)
  return ingredients.map((line) => {
    if (parseIngredient(line) !== undefined) return { line, estimated: false }
    const found = fromSteps.get(line)
    if (found !== undefined) return { line: `${found} ${line}`, estimated: true }
    if (!bulkLines.includes(line) || remainingGrams === 0) return { line, estimated: false }
    return { line: `${Math.max(1, Math.round((remainingGrams * weightOf(line)) / totalWeight))} g ${line}`, estimated: true }
  })
}
