<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import RecipeFilters from '../components/RecipeFilters.vue'
import RecipeSkeleton from '../components/RecipeSkeleton.vue'
import UiButton from '../ui/UiButton.vue'
import UiEmptyState from '../ui/UiEmptyState.vue'
import UiRecipeCard from '../ui/UiRecipeCard.vue'
import UiToast from '../ui/UiToast.vue'
import { useCuisinePreference } from '../composables/useCuisinePreference'
import { useInfiniteScroll } from '../composables/useInfiniteScroll'
import { isSupportedLanguage, useLanguagePreference } from '../composables/useLanguagePreference'
import { useRecipeSearch } from '../composables/useRecipeSearch'
import { useRecipes } from '../composables/useRecipes'
import type { RecipeMetadata } from '../composables/useRecipes'
import { formatDuration } from '../lib/duration'
import { activeFilterCount, filterRecipes, NO_FILTERS } from '../lib/recipeFilters'
import type { RecipeFilters as RecipeFilterState } from '../lib/recipeFilters'
import type { SupportedLanguage } from '../types/Recipe'

const recipesPerPage = 12
const SEARCH_DELAY_MS = 250

const cuisineOf = (recipe: RecipeMetadata) => recipe.cuisine || 'Unknown'

const router = useRouter()
const route = useRoute()
const { t } = useI18n()
const { currentLanguage, getLanguageName, wasLanguageAutoDetected, setLanguage } = useLanguagePreference()
const { selectedCuisines } = useCuisinePreference()
const { loadRecipeIndex } = useRecipes()
const { searchText } = useRecipeSearch()

const showLanguageDetectionInfo = ref(false)
const recipeMetadata = ref<RecipeMetadata[]>([])
const loading = ref(true)
const error = ref('')
const currentDisplayCount = ref(recipesPerPage)
const isLoadingMore = ref(false)

// A link from a recipe's ingredient arrives as ?ingredient=<name>.
const linkedIngredients = [route.query.ingredient].flat().filter((name): name is string => typeof name === 'string' && name !== '')
const filters = ref<RecipeFilterState>({ ...NO_FILTERS, cuisines: selectedCuisines.value, ingredients: linkedIngredients })

const filteredRecipes = computed(() =>
  filterRecipes(
    recipeMetadata.value.filter((recipe) => recipe.languages.includes(currentLanguage.value)),
    filters.value,
  ),
)

const displayedRecipes = computed(() => filteredRecipes.value.slice(0, currentDisplayCount.value))
const hasMoreRecipes = computed(() => currentDisplayCount.value < filteredRecipes.value.length)
const filtersActive = computed(() => activeFilterCount(filters.value) > 0)

const cardOf = (recipe: RecipeMetadata) => ({
  title: recipe.title,
  cuisine: cuisineOf(recipe),
  duration: formatDuration(recipe.estimatedTime, { hours: t('hoursShort'), minutes: t('minutes') }),
  imageUrl: recipe.featuredImage ?? undefined,
  badges: [
    { text: t(`difficulty${recipe.difficulty.charAt(0).toUpperCase()}${recipe.difficulty.slice(1).toLowerCase()}`), tone: 'neutral' as const },
    recipe.diets.includes('vegan') ? { text: t('dietVegan'), tone: 'success' as const } : { text: t('notVegan'), tone: 'neutral' as const },
  ],
})

const { reset: resetInfiniteScroll } = useInfiniteScroll(() => {
  if (isLoadingMore.value) return
  isLoadingMore.value = true
  // A short pause keeps the skeleton row visible long enough to read as progress.
  setTimeout(() => {
    currentDisplayCount.value = Math.min(currentDisplayCount.value + recipesPerPage, filteredRecipes.value.length)
    isLoadingMore.value = false
  }, 500)
})

const resetDisplayedRecipes = () => {
  currentDisplayCount.value = recipesPerPage
  resetInfiniteScroll()
}

const loadRecipes = async () => {
  try {
    loading.value = true
    error.value = ''
    recipeMetadata.value = await loadRecipeIndex(searchText.value)
  } catch (caught) {
    error.value = caught instanceof Error ? caught.message : t('error')
    console.error('Error loading recipes:', caught)
  } finally {
    loading.value = false
    resetDisplayedRecipes()
  }
}

const viewRecipe = (recipe: RecipeMetadata, language: SupportedLanguage) =>
  router.push({ name: 'recipe-detail', params: { slug: recipe.slug }, query: { lang: language } })

onMounted(async () => {
  const urlLanguage = route.query.lang
  if (isSupportedLanguage(urlLanguage)) setLanguage(urlLanguage)
  await loadRecipes()
  showLanguageDetectionInfo.value = wasLanguageAutoDetected.value
})

watch([currentLanguage, filters], resetDisplayedRecipes)
watch(() => filters.value.cuisines, (cuisines) => {
  selectedCuisines.value = cuisines
})

// The server matches title and every ingredient, so typing reloads the list after a pause.
// ponytail: out of order replies are not guarded; add a request counter if the API gets slow.
let searchTimer: ReturnType<typeof setTimeout> | undefined
watch(searchText, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(loadRecipes, SEARCH_DELAY_MS)
})
onBeforeUnmount(() => clearTimeout(searchTimer))

watch(currentLanguage, (language) => router.replace({ ...route, query: { ...route.query, lang: language } }), { flush: 'post' })
</script>

<template>
  <div class="page">
    <h1 class="visually-hidden">{{ t('recipes') }}</h1>

    <RecipeFilters v-if="!loading && !error" v-model="filters" :recipes="recipeMetadata" />

    <UiToast
      v-if="showLanguageDetectionInfo"
      v-model:open="showLanguageDetectionInfo"
      tone="info"
      :title="t('languageAutoSet', { language: getLanguageName(currentLanguage) })"
      :description="t('languageAutoSetDescription')"
      :close-label="t('close')"
      :duration="8000"
    />

    <div v-if="loading" class="recipes-grid" aria-busy="true">
      <RecipeSkeleton v-for="placeholder in recipesPerPage / 2" :key="placeholder" />
    </div>

    <UiEmptyState v-else-if="error" :heading-level="2" icon="alert" :title="t('error')" :description="error">
      <UiButton @click="loadRecipes">{{ t('retry') }}</UiButton>
    </UiEmptyState>

    <UiEmptyState
      v-else-if="filteredRecipes.length === 0"
      :heading-level="2"
      icon="search"
      :title="filtersActive ? t('noFilterMatch') : searchText.trim() === '' ? t('noRecipes') : t('noSearchResults')"
      :description="t('noRecipesAvailable', { language: getLanguageName(currentLanguage) })"
    />

    <template v-else>
      <div class="recipes-grid">
        <UiRecipeCard
          v-for="(recipe, position) in displayedRecipes"
          :key="recipe.slug"
          :recipe="cardOf(recipe)"
          :heading-level="2"
          :eager="position < 2"
          @open="viewRecipe(recipe, currentLanguage)"
        />
        <template v-if="isLoadingMore">
          <RecipeSkeleton v-for="placeholder in 3" :key="`more-${placeholder}`" />
        </template>
      </div>
      <p v-if="isLoadingMore" class="visually-hidden" role="status">{{ t('loadingMore') }}</p>
      <p v-if="!hasMoreRecipes" class="page-note">{{ t('allRecipesLoaded') }}</p>
    </template>
  </div>
</template>
