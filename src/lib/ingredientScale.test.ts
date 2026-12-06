import { describe, expect, it } from 'vitest'
import { formatAmount, parseIngredient, resolveAmounts, scaleIngredient } from './ingredientScale'

describe('parseIngredient', () => {
  it('reads whole numbers, fractions, mixed numbers and ranges', () => {
    expect(parseIngredient('200 g flour')).toMatchObject({ low: 200, unit: 'g', rest: 'flour' })
    expect(parseIngredient('1/2 tsp salt')).toMatchObject({ low: 0.5, unit: 'tsp' })
    expect(parseIngredient('1 1/2 cups milk')).toMatchObject({ low: 1.5, unit: 'cup', rest: 'milk' })
    expect(parseIngredient('½ cup sugar')).toMatchObject({ low: 0.5, unit: 'cup' })
    expect(parseIngredient('1-2 tbsp oil')).toMatchObject({ low: 1, high: 2, unit: 'tbsp' })
    expect(parseIngredient('250g butter')).toMatchObject({ low: 250, unit: 'g', rest: 'butter' })
  })

  it('has no amount to read when the line starts with a word', () => {
    expect(parseIngredient('salt to taste')).toBeUndefined()
  })

  it('keeps a word that is not a unit as part of the name', () => {
    expect(parseIngredient('3 eggs')).toMatchObject({ low: 3, unit: undefined, rest: 'eggs' })
  })
})

describe('parseIngredient with the amount last', () => {
  it('finds the amount and unit after the name', () => {
    expect(parseIngredient('Penne Rigate 320 g')).toEqual({ low: 320, high: undefined, unit: 'g', rest: 'Penne Rigate' })
    expect(parseIngredient('Cipolle rosse 1')).toMatchObject({ low: 1, unit: undefined, rest: 'Cipolle rosse' })
    expect(parseIngredient('Olio 2 cucchiai')).toMatchObject({ low: 2, unit: 'tbsp', rest: 'Olio' })
  })

  it('leaves a number inside the name alone', () => {
    expect(parseIngredient('flour type 00 for pizza')).toBeUndefined()
  })

  it('scales it', () => {
    expect(scaleIngredient('Penne Rigate 320 g', 2, 'original')).toBe('640 g Penne Rigate')
  })
})

describe('formatAmount', () => {
  it('uses cooking fractions when asked and trimmed decimals otherwise', () => {
    expect(formatAmount(1.5, true)).toBe('1 1/2')
    expect(formatAmount(0.333, true)).toBe('1/3')
    expect(formatAmount(1.5, false)).toBe('1.5')
    expect(formatAmount(2, false)).toBe('2')
    expect(formatAmount(0.125, false)).toBe('0.13')
  })
})

describe('scaleIngredient', () => {
  it('returns the line untouched for the original amounts', () => {
    expect(scaleIngredient('1 1/2 cups milk', 1, 'original')).toBe('1 1/2 cups milk')
  })

  it('scales the amount and keeps the original unit', () => {
    expect(scaleIngredient('200 g flour', 2, 'original')).toBe('400 g flour')
    expect(scaleIngredient('3 eggs', 0.5, 'original')).toBe('1.5 eggs')
    expect(scaleIngredient('1-2 tbsp oil', 2, 'original')).toBe('2-4 tbsp oil')
  })

  it('converts to metric', () => {
    expect(scaleIngredient('1 cup milk', 1, 'metric')).toBe('236.59 ml milk')
    expect(scaleIngredient('1 lb beef', 1, 'metric')).toBe('453.59 g beef')
    expect(scaleIngredient('5 cups water', 1, 'metric')).toBe('1.18 l water')
  })

  it('converts to US units', () => {
    expect(scaleIngredient('480 ml milk', 1, 'us')).toBe('2 cups milk')
    expect(scaleIngredient('15 ml oil', 1, 'us')).toBe('1 tbsp oil')
    expect(scaleIngredient('200 g flour', 1, 'us')).toBe('7.05 oz flour')
  })

  it('leaves lines it cannot read alone', () => {
    expect(scaleIngredient('salt to taste', 4, 'us')).toBe('salt to taste')
  })

  it('does not convert a unit already in the chosen system', () => {
    expect(scaleIngredient('200 g flour', 1, 'metric')).toBe('200 g flour')
  })
})

describe('resolveAmounts', () => {
  it('keeps lines that already have an amount', () => {
    expect(resolveAmounts(['200 g flour'], [], 4)).toEqual([{ line: '200 g flour', estimated: false }])
  })

  it('takes the amount from the steps when they name one', () => {
    const [salt] = resolveAmounts(['salt'], ['Season the stew with 2 tsp of salt and stir.'], 4)
    expect(salt).toEqual({ line: '2 tsp salt', estimated: true })
  })

  it('shares the 100 g per person across the lines that give weight, meat and starch most', () => {
    const result = resolveAmounts(['chicken', 'rice', 'carrot'], [], 1)
    expect(result.map((item) => item.line)).toEqual(['43 g chicken', '43 g rice', '14 g carrot'])
  })

  it('takes what the written amounts already weigh off the share', () => {
    expect(resolveAmounts(['200 g flour', 'beef'], [], 4).map((item) => item.line)).toEqual(['200 g flour', '200 g beef'])
  })

  it('leaves seasonings without an amount', () => {
    expect(resolveAmounts(['salt', 'fresh basil', 'beef'], [], 1)).toEqual([
      { line: 'salt', estimated: false },
      { line: 'fresh basil', estimated: false },
      { line: '100 g beef', estimated: true },
    ])
  })

  it('reads an amount written after the name and does not invent one', () => {
    const lines = ['Polpa di pomodoro 400 ml', 'Cipolle rosse 1', 'Olio extravergine d\'oliva 2 cucchiai', 'Sale fino q.b.', 'Basilico q.b.']
    expect(resolveAmounts(lines, [], 4).map((item) => item.estimated)).toEqual([false, false, false, false, false])
  })
})
