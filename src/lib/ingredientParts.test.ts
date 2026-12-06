import { describe, expect, it } from 'vitest'
import { ingredientKey, ingredientName, splitIngredient } from './ingredientParts'

describe('splitIngredient', () => {
  const parts = (amount: string, descriptor: string, name: string, note: string) => ({ amount, descriptor, name, note })

  it('splits amount, describing words, name and note', () => {
    expect(splitIngredient('2 tbsp finely chopped garlic, minced')).toEqual(parts('2 tbsp', 'finely chopped', 'garlic', 'minced'))
    expect(splitIngredient('1 1/2 cups Tofu (firm)')).toEqual(parts('1 1/2 cups', '', 'Tofu', '(firm)'))
    expect(splitIngredient('6 garlic cloves, minced')).toEqual(parts('6', '', 'garlic cloves', 'minced'))
  })

  it('keeps counting words with the amount, not the name', () => {
    expect(splitIngredient('400 mL can full-fat coconut milk')).toEqual(parts('400 mL can', 'full-fat', 'coconut milk', ''))
    expect(splitIngredient('a pinch of salt')).toEqual(parts('a pinch of', '', 'salt', ''))
    expect(splitIngredient('As needed salt')).toEqual(parts('As needed', '', 'salt', ''))
    expect(splitIngredient('5 cm piece fresh ginger, minced or grated')).toEqual(parts('5 cm piece', 'fresh', 'ginger', 'minced or grated'))
    expect(splitIngredient('1 large handful of chopped cilantro leaves and tender stems')).toEqual(
      parts('1 large handful of', 'chopped', 'cilantro leaves', 'and tender stems'),
    )
  })

  it('moves cooking notes and alternatives out of the name', () => {
    expect(splitIngredient('Black pepper to taste')).toEqual(parts('', '', 'Black pepper', 'to taste'))
    expect(splitIngredient('15 ml Tonkatsu sauce or regular soy sauce')).toEqual(parts('15 ml', '', 'Tonkatsu sauce', 'or regular soy sauce'))
    expect(splitIngredient('10 to 15 ml garam masala')).toEqual(parts('10-15 ml', '', 'garam masala', ''))
    expect(splitIngredient('30 mL avocado oil or neutral-flavored oil')).toEqual(parts('30 mL', '', 'avocado oil', 'or neutral-flavored oil'))
  })

  it('does not take "or" between describing words for two ingredients', () => {
    expect(splitIngredient('1 large yellow or red onion, finely diced')).toEqual(parts('1', 'large yellow or red', 'onion', 'finely diced'))
    expect(splitIngredient('15 to 20 fresh or 30 dried curry leaves')).toEqual(parts('15-20', 'fresh or 30 dried', 'curry leaves', ''))
  })

  it('reads a bracket after the amount as part of it', () => {
    expect(splitIngredient('850 g (2 cans) chickpeas, drained and rinsed')).toEqual(parts('850 g (2 cans)', '', 'chickpeas', 'drained and rinsed'))
    expect(splitIngredient('200 g (1 small head) Swiss chard or lacinato kale, ribs removed')).toEqual(
      parts('200 g (1 small head)', '', 'Swiss chard', 'or lacinato kale, ribs removed'),
    )
  })

  it('moves a heading such as "Ground Spices:" to the note', () => {
    expect(splitIngredient('Ground Spices: 7.5 mL curry powder')).toEqual(parts('7.5 mL', '', 'curry powder', '(Ground Spices)'))
  })

  it('finds a trailing amount', () => {
    expect(splitIngredient('หอมแดง 120 กรัม')).toEqual(parts('120 กรัม', '', 'หอมแดง', ''))
  })
})

describe('ingredientKey', () => {
  it('drops clove from a name, leaves a lone word alone', () => {
    expect(ingredientKey('Garlic cloves')).toBe('garlic')
    expect(ingredientKey('garlic clove')).toBe('garlic')
    expect(ingredientKey('clove')).toBe('clove')
  })
})

describe('ingredientName', () => {
  it('is the lower case name, empty when it is not a clear single ingredient', () => {
    expect(ingredientName('2 Carrots (large)')).toBe('carrots')
    expect(ingredientName('Stir everything together until the sauce turns glossy')).toBe('')
  })
})
