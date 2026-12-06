import { parseIngredient } from './ingredientScale'

export type IngredientParts = { amount: string; descriptor: string; name: string; note: string }

// Words that count or measure rather than name ("1 can", "a pinch of", "5 cm piece", "as needed").
const MEASURE = 'cans?|servings?|pinch|dash|handful|bunch|sprigs?|slices?|pieces?|stalks?|cloves?|packages?|heads?|cm|mm|inch(?:es)?|scheiben?|zweige?|prise|st(?:ü|ue)cke?|bund|dosen?|zehen?'
// Words that describe how the ingredient is cut, sized or bought, not which one it is.
const DESCRIBING =
  'large|small|medium|big|heaping|heaped|fresh|freshly|squeezed|finely|roughly|coarsely|thinly|thickly|chopped|diced|minced|sliced|grated|crushed|peeled|dried|frozen|ripe|raw|organic|full-fat|low-fat|unsalted|salted|extra|coarse|fine|kosher|virgin|thin|thick|cooked|cold|warm|lukewarm|lean'
const COLOUR = 'yellow|red|green|white|black|brown'
const WORD = `(?:${DESCRIBING})`
// "yellow or red onion", "fresh or 30 dried curry leaves": the "or" joins two describing words, not two ingredients.
const EITHER = `(?:${DESCRIBING}|${COLOUR})\\s+or\\s+(?:\\d+\\s+)?(?:${DESCRIBING}|${COLOUR})`
const LEADING_MEASURE = new RegExp(
  `^((?:${WORD}\\s+)*)((?:an?\\s+)?(?:(?:${MEASURE})\\s+)+(?:of\\s+)?|(?:an?\\s+)?of\\s+|as\\s+(?:needed|required)\\s+)`,
  'i',
)
const LEADING_DESCRIBING = new RegExp(`^(?:(?:${EITHER}|${WORD})\\s+)+`, 'i')
const LEADING_BRACKET = /^\([^)]*\)\s*/
const LABEL = /^([^:\d(]{2,40}):\s+(.+)$/
// Where the name ends: a comma, a bracket, an alternative or a cooking note.
const NAME_END = /[,(;]|\s+or\s+|\s+(?:and|oder|und)\s+|\s+(?:nach geschmack|to taste|as needed|as required|for\s|such as\s|approximately\s|about\s)/i
const TRAILING_AMOUNT = /\s+(\d[\d.,/]*\s*[\p{L}\p{M}]*\.?)$/u
const MOST_WORDS_IN_A_NAME = 5

const drop = (text: string, match: RegExpMatchArray | null): string => text.slice(match?.[0].length ?? 0)

/** A recipe line as amount, describing words, ingredient name and the rest of it ("2 tbsp", "finely chopped", "garlic", "minced"). */
export const splitIngredient = (line: string): IngredientParts => {
  const labelled = line.trim().match(LABEL)
  const text = (labelled?.[2] ?? line).replace(/(\d)\s+to\s+(\d)/g, '$1-$2').trim()
  const parsed = parseIngredient(text)
  const trailing = parsed ? undefined : text.match(TRAILING_AMOUNT)
  const rest = parsed?.rest ?? (trailing ? text.slice(0, trailing.index) : text)
  const leading = parsed ? text.slice(0, text.length - parsed.rest.length).trim() : (trailing?.[1] ?? '')

  const measure = rest.match(LEADING_MEASURE)
  const afterMeasure = drop(rest, measure)
  const bracket = afterMeasure.match(LEADING_BRACKET)
  const afterBracket = drop(afterMeasure, bracket)
  const describing = afterBracket.match(LEADING_DESCRIBING)
  const afterDescribing = drop(afterBracket, describing)

  const end = afterDescribing.search(NAME_END)
  const name = (end === -1 ? afterDescribing : afterDescribing.slice(0, end)).trim()
  const trailingNote = (end === -1 ? '' : afterDescribing.slice(end)).replace(/^\s*[,;]\s*/, '').trim()
  return {
    amount: [leading, measure?.[0], bracket?.[0]].map((part) => part?.trim()).filter(Boolean).join(' '),
    descriptor: describing?.[0].trim() ?? '',
    name,
    note: [trailingNote, labelled ? `(${labelled[1].trim()})` : ''].filter(Boolean).join(' '),
  }
}

/** The lower case ingredient a name stands for, so "Garlic cloves" searches and lists as "garlic". */
export const ingredientKey = (name: string): string => name.toLowerCase().replace(/(?<=\S)\s+cloves?$/, '')

/** The lower case name of the ingredient on a line; empty when the line is not one clear ingredient. */
export const ingredientName = (line: string): string => {
  const { name } = splitIngredient(line)
  return name.split(/\s+/).length > MOST_WORDS_IN_A_NAME ? '' : ingredientKey(name)
}
