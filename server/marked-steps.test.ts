import { describe, expect, it } from 'vitest'
import { extractMarkedSteps } from './marked-steps.ts'

const block = (strip: string, paragraph: string) =>
  `<div class="gz-content-recipe-step"><div class="gz-content-recipe-step-img-container"><picture><img src="${strip}" alt="x" /></picture></div><p>${paragraph}</p></div>`
const marker = (n: number) => `<span class="num-step">${n}</span>`

const html = `<div class="gz-content-recipe">${block(
  '/images/a_1-3.jpg',
  `Mondate la cipolla ${marker(1)}. Versate la cipolla ${marker(2)}, la pancetta ${marker(3)}`,
)}
${block('/images/a_4-6.jpg', `e olio ${marker(4)}. Unite la polpa ${marker(5)}, salate ${marker(6)}, mescolate e cuocete.`)}
</div>`

describe('extractMarkedSteps', () => {
  it('cuts the text after every marker and puts the strip on the first part of its step', () => {
    expect(extractMarkedSteps(html, 'https://site.test/r.html')).toEqual([
      { text: 'Mondate la cipolla.', image: 'https://site.test/images/a_1-3.jpg' },
      { text: 'Versate la cipolla,', image: '' },
      { text: 'la pancetta', image: '' },
      { text: 'e olio.', image: 'https://site.test/images/a_4-6.jpg' },
      { text: 'Unite la polpa,', image: '' },
      { text: 'salate, mescolate e cuocete.', image: '' },
    ])
  })

  it('returns undefined for a page without numbered markers', () => {
    expect(extractMarkedSteps(block('/a.jpg', 'Plain step.'), 'https://site.test/')).toBeUndefined()
  })
})
