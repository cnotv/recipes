<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PwaStatus from './components/PwaStatus.vue'
import UiHeader from './ui/UiHeader.vue'
import UiIconButton from './ui/UiIconButton.vue'
import UiInput from './ui/UiInput.vue'
import UiSelect from './ui/UiSelect.vue'
import { isSupportedLanguage, supportedLanguages, useLanguagePreference } from './composables/useLanguagePreference'
import { useRouteHead } from './composables/useHead'
import { useRecipeSearch } from './composables/useRecipeSearch'
import { themeModes, useTheme } from './composables/useTheme'

const { t } = useI18n()
const { currentLanguage, getLanguageName, setLanguage } = useLanguagePreference()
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

const languageOptions = computed(() => supportedLanguages.map((value) => ({ value, label: getLanguageName(value) })))
const themeOptions = computed(() => themeModes.map((value) => ({ value, label: t(value) })))

const chooseLanguage = (value: string | undefined) => {
  if (isSupportedLanguage(value)) setLanguage(value)
}

const chooseTheme = (value: string | undefined) => {
  const chosen = themeModes.find((candidate) => candidate === value)
  if (chosen) setMode(chosen)
}
</script>

<template>
  <div class="app-shell">
    <a class="skip-link" href="#main">{{ t('skipToContent') }}</a>
    <UiHeader :brand="t('recipeCollection')" :searching="searchOpen">
      <router-link class="app-nav-link" to="/">{{ t('recipes') }}</router-link>
      <router-link class="app-nav-link" to="/vote/new">{{ t('navVote') }}</router-link>
      <router-link class="app-nav-link" to="/submit">{{ t('navSubmit') }}</router-link>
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
        <UiSelect hide-label :label="t('theme')" :options="themeOptions" :model-value="mode" @update:model-value="chooseTheme" />
      </template>
    </UiHeader>
    <PwaStatus />
    <main id="main" class="app-main"><router-view /></main>
  </div>
</template>
