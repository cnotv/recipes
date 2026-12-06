import { describe, expect, it } from 'vitest'
import { ingredientName, splitIngredient } from './ingredientParts'

describe('splitIngredient', () => {
  it('splits amount, name and note', () => {
    expect(splitIngredient('2 tbsp finely chopped garlic, minced')).toEqual({ amount: '2 tbsp', name: 'finely chopped garlic', note: 'minced' })
    expect(splitIngredient('1 1/2 cups Tofu (firm)')).toEqual({ amount: '1 1/2 cups', name: 'Tofu', note: '(firm)' })
  })

  it('keeps counting words with the amount, not the name', () => {
    expect(splitIngredient('1 can coconut milk')).toEqual({ amount: '1 can', name: 'coconut milk', note: '' })
    expect(splitIngredient('a pinch of salt')).toEqual({ amount: 'a pinch of', name: 'salt', note: '' })
    expect(splitIngredient('As needed salt')).toEqual({ amount: 'As needed', name: 'salt', note: '' })
  })

  it('moves cooking notes and alternatives out of the name', () => {
    expect(splitIngredient('Black pepper to taste')).toEqual({ amount: '', name: 'Black pepper', note: 'to taste' })
    expect(splitIngredient('15 ml Tonkatsu sauce or regular soy sauce')).toEqual({ amount: '15 ml', name: 'Tonkatsu sauce', note: 'or regular soy sauce' })
    expect(splitIngredient('10 to 15 ml garam masala')).toEqual({ amount: '10-15 ml', name: 'garam masala', note: '' })
  })

  it('finds a trailing amount', () => {
    expect(splitIngredient('หอมแดง 120 กรัม')).toEqual({ amount: '120 กรัม', name: 'หอมแดง', note: '' })
  })
})

describe('ingredientName', () => {
  it('is the lower case name, empty when it is not a clear single ingredient', () => {
    expect(ingredientName('2 Carrots (large)')).toBe('carrots')
    expect(ingredientName('Stir everything together until the sauce turns glossy')).toBe('')
  })
})
