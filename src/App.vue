<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PwaStatus from './components/PwaStatus.vue'
import UiIcon from './ui/UiIcon.vue'
import UiHeader from './ui/UiHeader.vue'
import UiIconButton from './ui/UiIconButton.vue'
import UiInput from './ui/UiInput.vue'
import UiSelect from './ui/UiSelect.vue'
import { isSupportedLanguage, supportedLanguages, useLanguagePreference } from './composables/useLanguagePreference'
import { useRouteHead } from './composables/useHead'
import { useRecipeSearch } from './composables/useRecipeSearch'
import type { ThemeMode } from './types/Theme'
import type { IconName } from './ui/types'
import { themeModes, useTheme } from './composables/useTheme'

const { t } = useI18n()
const { currentLanguage, setLanguage } = useLanguagePreference()
const { mode, setMode } = useTheme()
const router = useRouter()
const { searchText, searchOpen, openSearch, closeSearch } = useRecipeSearch()
const searchField = ref<HTMLElement>()
useRouteHead()

// The list lives on the home page, so the search takes the visitor there.
const startSearch = async () => {
  openSearch()
  await router.push('/')
  await nextTick()
  searchField.value?.querySelector('input')?.focus()
}

// Initials keep the bar on one line on a phone.
const languageOptions = computed(() => supportedLanguages.map((value) => ({ value, label: value.toUpperCase() })))
const THEME_ICONS: Record<ThemeMode, IconName> = { light: 'sun', dark: 'moon', system: 'monitor' }

const chooseLanguage = (value: string | undefined) => {
  if (isSupportedLanguage(value)) setLanguage(value)
}

const cycleTheme = () => setMode(themeModes[(themeModes.indexOf(mode.value) + 1) % themeModes.length] ?? 'system')
</script>

<template>
  <div class="app-shell">
    <a class="skip-link" href="#main">{{ t('skipToContent') }}</a>
    <UiHeader :searching="searchOpen">
      <router-link class="app-nav-link" to="/">{{ t('recipes') }}</router-link>
      <router-link class="app-nav-link" to="/vote/new" :aria-label="t('navVote')" :title="t('navVote')">
        <UiIcon name="vote" />
      </router-link>
      <router-link class="app-nav-link" to="/submit" :aria-label="t('navSubmit')" :title="t('navSubmit')">
        <UiIcon name="plus" />
      </router-link>
      <template #search>
        <div ref="searchField" class="app-search" @keydown.esc="closeSearch">
          <UiInput v-model="searchText" type="search" hide-label :label="t('searchLabel')" :placeholder="t('searchPlaceholder')" />
        </div>
        <UiIconButton icon="close" :label="t('close')" @click="closeSearch" />
      </template>
      <template #actions>
        <UiIconButton icon="search" :label="t('searchLabel')" @click="startSearch" />
        <UiSelect
          :label="t('language')"
          hide-label
          :options="languageOptions"
          :model-value="currentLanguage"
          @update:model-value="chooseLanguage"
        />
        <UiIconButton :icon="THEME_ICONS[mode]" :label="`${t('theme')}: ${t(mode)}`" @click="cycleTheme" />
      </template>
    </UiHeader>
    <PwaStatus />
    <main id="main" class="app-main"><router-view /></main>
  </div>
</template>
