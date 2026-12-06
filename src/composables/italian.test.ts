// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { i18n } from './useI18n'
import { supportedLanguages, useLanguagePreference } from './useLanguagePreference'
import { useVoteText } from './voteText'

describe('Italian site language', () => {
  it('is offered by the language switcher with its own name', () => {
    expect(supportedLanguages).toContain('it')
    expect(useLanguagePreference().getLanguageName('it')).toBe('Italiano')
  })

  it('has every interface string English has, translated', () => {
    const english = i18n.global.getLocaleMessage('en') as Record<string, unknown>
    const italian = i18n.global.getLocaleMessage('it') as Record<string, unknown>
    expect(Object.keys(italian).sort()).toEqual(Object.keys(english).sort())
    expect(italian.language).not.toBe(english.language)
  })

  it('shows the vote screens in Italian', () => {
    i18n.global.locale.value = 'it'
    expect(useVoteText()('cancel')).toBe('Annulla')
    i18n.global.locale.value = 'en'
  })
})
