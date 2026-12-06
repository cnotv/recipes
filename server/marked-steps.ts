import { cleanText } from './import-recipe.ts'

export type MarkedStep = { text: string; image: string }

const STEP_BLOCK = /<div class="gz-content-recipe-step">([\s\S]*?)<\/div>\s*(?=<div class="gz-content-recipe-step">|<\/div>)/g
const STEP_PICTURE = /<img[^>]*\ssrc="([^"]+)"/i
const STEP_PARAGRAPH = /<p>([\s\S]*?)<\/p>/i
const MARKER = /<span class="num-step">\d+<\/span>\s*([.,;:]?)/g

const cut = (paragraph: string): string[] => {
  const pieces = [...paragraph.matchAll(MARKER)].reduce<{ parts: string[]; from: number }>(
    (state, marker) => ({
      parts: [...state.parts, `${paragraph.slice(state.from, marker.index).trimEnd()}${marker[1]}`],
      from: marker.index + marker[0].length,
    }),
    { parts: [], from: 0 },
  )
  const tail = paragraph.slice(pieces.from)
  const parts = pieces.parts.map((part) => cleanText(part)).filter((part) => part !== '' && part !== '.')
  const rest = cleanText(tail)
  if (rest === '') return parts
  return parts.length === 0 ? [rest] : [...parts.slice(0, -1), `${parts[parts.length - 1]} ${rest}`]
}

/**
 * Recipe pages that number each photo inside the text (GialloZafferano) hold one paragraph and one photo strip per step,
 * and a numbered marker per photo. Each marker closes one part of the text; the strip belongs to the first part of its step.
 * Returns undefined when the page has no such markup, so the JSON-LD steps stay in use.
 */
export const extractMarkedSteps = (html: string, pageUrl: string): MarkedStep[] | undefined => {
  const steps = [...html.matchAll(STEP_BLOCK)].flatMap((block) => {
    const paragraph = STEP_PARAGRAPH.exec(block[1])?.[1]
    if (paragraph === undefined || !paragraph.includes('class="num-step"')) return []
    const source = STEP_PICTURE.exec(block[1])?.[1]
    const image = source === undefined ? '' : new URL(source, pageUrl).href
    return cut(paragraph).map((text, index) => ({ text, image: index === 0 ? image : '' }))
  })
  return steps.length === 0 ? undefined : steps
}
