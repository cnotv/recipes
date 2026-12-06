<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import UiButton from '../ui/UiButton.vue'
import UiFilterButton from '../ui/UiFilterButton.vue'
import UiCheckbox from '../ui/UiCheckbox.vue'
import UiInput from '../ui/UiInput.vue'
import UiMultiChips from '../ui/UiMultiChips.vue'
import UiRangeSlider from '../ui/UiRangeSlider.vue'
import type { Diet } from '../../scripts/recipe-types'
import type { RecipeMetadata } from '../composables/useRecipes'
import { formatDuration } from '../lib/duration'
import { activeFilterCount, ingredientNames, NO_FILTERS, timeBounds } from '../lib/recipeFilters'
import type { MinuteRange, RecipeFilters } from '../lib/recipeFilters'

const props = defineProps<{ recipes: RecipeMetadata[] }>()
const filters = defineModel<RecipeFilters>({ required: true })
const { t } = useI18n()

const DIETS: Array<{ value: Diet; label: string }> = [
  { value: 'vegetarian', label: 'dietVegetarian' },
  { value: 'vegan', label: 'dietVegan' },
  { value: 'glutenFree', label: 'dietGlutenFree' },
  { value: 'dairyFree', label: 'dietDairyFree' },
  { value: 'nutFree', label: 'dietNutFree' },
  { value: 'eggFree', label: 'dietEggFree' },
]
const DIFFICULTIES = ['easy', 'medium', 'hard']
const TIME_FIELDS = [
  { filter: 'totalMinutes', recipeField: 'estimatedTime', label: 'totalTime' },
  { filter: 'preparationMinutes', recipeField: 'preparationMinutes', label: 'preparationTime' },
  { filter: 'cookingMinutes', recipeField: 'cookingMinutes', label: 'cookingTime' },
] as const
const TIME_STEP_MINUTES = 5

const update = <Key extends keyof RecipeFilters>(key: Key, value: RecipeFilters[Key]) => {
  filters.value = { ...filters.value, [key]: value }
}

const cuisineOptions = computed(() =>
  [...new Set(props.recipes.map((recipe) => recipe.cuisine || 'Unknown'))]
    .sort((first, second) => first.localeCompare(second))
    .map((name) => ({ value: name, label: name })),
)
const ingredientSearch = ref('')
const allIngredients = computed(() => ingredientNames(props.recipes))
// Chosen terms stay listed even when the search hides them, so they can always be unticked.
const visibleIngredients = computed(() =>
  allIngredients.value.filter((name) => name.includes(ingredientSearch.value.trim().toLowerCase()) || filters.value.ingredients.includes(name)),
)
const toggleIngredient = (name: string, on: boolean) =>
  update('ingredients', on ? [...filters.value.ingredients, name] : filters.value.ingredients.filter((chosen) => chosen !== name))
const difficultyOptions = computed(() =>
  DIFFICULTIES.map((value) => ({ value, label: t(`difficulty${value.charAt(0).toUpperCase()}${value.slice(1)}`) })),
)
const dietOptions = computed(() => DIETS.map(({ value, label }) => ({ value, label: t(label) })))
const hoursAndMinutes = computed(() => ({ hours: t('hoursShort'), minutes: t('minutes') }))

const bounds = computed(() =>
  Object.fromEntries(TIME_FIELDS.map(({ filter, recipeField }) => [filter, timeBounds(props.recipes, recipeField)])),
)
const rangeOf = (filter: (typeof TIME_FIELDS)[number]['filter']): MinuteRange => filters.value[filter] ?? bounds.value[filter]
const rangeText = (filter: (typeof TIME_FIELDS)[number]['filter']): string => {
  const [from, to] = rangeOf(filter)
  return filters.value[filter] === null
    ? t('rangeAny')
    : `${formatDuration(from, hoursAndMinutes.value)} - ${formatDuration(to, hoursAndMinutes.value)}`
}
const chooseRange = (filter: (typeof TIME_FIELDS)[number]['filter'], range: MinuteRange) => {
  const [lowest, highest] = bounds.value[filter]
  update(filter, range[0] === lowest && range[1] === highest ? null : range)
}

const timeCount = computed(() => TIME_FIELDS.filter(({ filter }) => filters.value[filter] !== null).length)
const activeCount = computed(() => activeFilterCount(filters.value))
</script>

<template>
  <div class="recipe-filters" role="group" :aria-label="t('filters')">
    <UiFilterButton icon="globe" :label="t('cuisine')" :count="filters.cuisines.length">
      <UiMultiChips :label="t('cuisine')" :options="cuisineOptions" :model-value="filters.cuisines" @update:model-value="update('cuisines', $event)" />
    </UiFilterButton>
    <UiFilterButton icon="signal" :label="t('difficulty')" :count="filters.difficulties.length">
      <UiMultiChips :label="t('difficulty')" :options="difficultyOptions" :model-value="filters.difficulties" @update:model-value="update('difficulties', $event)" />
    </UiFilterButton>
    <UiFilterButton icon="leaf" :label="t('dietFilter')" :count="filters.diets.length">
      <UiMultiChips
        :label="t('dietFilter')"
        :options="dietOptions"
        :model-value="filters.diets"
        @update:model-value="update('diets', $event.filter((value): value is Diet => DIETS.some((diet) => diet.value === value)))"
      />
    </UiFilterButton>
    <UiFilterButton icon="bowl" :label="t('ingredientsFilter')" :count="filters.ingredients.length">
      <UiInput v-model="ingredientSearch" type="search" hide-label :label="t('ingredientsFilter')" :placeholder="t('ingredientsFilterPlaceholder')" />
      <ul class="recipe-filters__ingredients">
        <li v-for="name in visibleIngredients" :key="name">
          <UiCheckbox :label="name" :model-value="filters.ingredients.includes(name)" @update:model-value="toggleIngredient(name, $event === true)" />
        </li>
      </ul>
    </UiFilterButton>
    <UiFilterButton icon="clock" :label="t('timeFilter')" :count="timeCount">
      <UiRangeSlider
        v-for="field in TIME_FIELDS"
        :key="field.filter"
        :label="t(field.label)"
        :from-label="t('rangeFrom')"
        :to-label="t('rangeTo')"
        :value-text="rangeText(field.filter)"
        :min="bounds[field.filter][0]"
        :max="bounds[field.filter][1]"
        :step="TIME_STEP_MINUTES"
        :model-value="rangeOf(field.filter)"
        @update:model-value="chooseRange(field.filter, $event)"
      />
    </UiFilterButton>
    <UiButton v-if="activeCount > 0" variant="ghost" size="sm" @click="filters = { ...NO_FILTERS }">{{ t('clearFilters') }}</UiButton>
  </div>
</template>

<style>
.recipe-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}
.recipe-filters__ingredients {
  display: grid;
  gap: var(--space-2);
  max-height: 16rem;
  margin: var(--space-2) 0 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}
</style>
