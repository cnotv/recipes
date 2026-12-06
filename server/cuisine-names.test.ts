import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { normalizeCuisine } from './cuisine-names.ts'
import { createTestDatabase } from './test-support.ts'

describe('normalizeCuisine', () => {
  it('maps source language names to the English ones', () => {
    expect(normalizeCuisine('Italiana')).toBe('Italian')
    expect(normalizeCuisine(' Japanisch ')).toBe('Japanese')
    expect(normalizeCuisine('อาหารไทย')).toBe('Thai')
  })

  it('keeps English and unknown names', () => {
    expect(normalizeCuisine('Italian')).toBe('Italian')
    expect(normalizeCuisine('Bulgarian')).toBe('Bulgarian')
  })
})

describe('migration 006', () => {
  it('renames Italiana rows and leaves others', () => {
    const database = createTestDatabase([])
    const insert = database.prepare(
      "INSERT INTO recipes (slug, cuisine, difficulty, status, created_at) VALUES (?, ?, 'Easy', 'published', '2026-01-01')",
    )
    insert.run('a', 'Italiana')
    insert.run('b', 'Thai')
    database.exec(readFileSync(join(import.meta.dirname, 'migrations', '006_italiana_cuisine.sql'), 'utf8'))
    expect(database.prepare('SELECT slug, cuisine FROM recipes ORDER BY slug').all().map((row) => ({ ...row }))).toEqual([
      { slug: 'a', cuisine: 'Italian' },
      { slug: 'b', cuisine: 'Thai' },
    ])
  })
})
