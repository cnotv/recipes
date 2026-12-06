import { describe, expect, it } from 'vitest'
import { detectDiets } from './dietary.ts'

describe('detectDiets', () => {
  it('finds nothing to judge in an empty list', () => {
    expect(detectDiets([])).toEqual([])
  })

  it('marks a plant only dish vegan, vegetarian and free of every allergen', () => {
    expect(detectDiets(['200 g rice noodles', '1 tbsp olive oil', '1 can coconut milk'])).toEqual([
      'vegetarian', 'vegan', 'glutenFree', 'dairyFree', 'nutFree', 'eggFree',
    ])
  })

  it('rules out meat, fish, dairy, egg and honey for vegan', () => {
    const diets = (line: string) => detectDiets(['salt', line])
    expect(diets('500 g minced beef')).not.toContain('vegetarian')
    expect(diets('2 salmon fillets')).not.toContain('vegetarian')
    expect(diets('50 g butter')).toContain('vegetarian')
    expect(diets('50 g butter')).not.toContain('vegan')
    expect(diets('2 eggs')).not.toContain('vegan')
    expect(diets('1 tbsp honey')).not.toContain('vegan')
  })

  it('flags gluten, dairy, nuts and eggs for the intolerances', () => {
    expect(detectDiets(['300 g wheat flour'])).not.toContain('glutenFree')
    expect(detectDiets(['1 cup rice flour'])).toContain('glutenFree')
    expect(detectDiets(['250 ml milk'])).not.toContain('dairyFree')
    expect(detectDiets(['2 tbsp peanut butter'])).toContain('dairyFree')
    expect(detectDiets(['2 tbsp peanut butter'])).not.toContain('nutFree')
    expect(detectDiets(['1 tsp nutmeg'])).toContain('nutFree')
    expect(detectDiets(['3 eggs'])).not.toContain('eggFree')
  })
})
