<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import UiButton from '../ui/UiButton.vue'
import UiMultiChips from '../ui/UiMultiChips.vue'
import UiRangeSlider from '../ui/UiRangeSlider.vue'
import UiTagsInput from '../ui/UiTagsInput.vue'
import type { Diet } from '../../scripts/recipe-types'
import type { RecipeMetadata } from '../composables/useRecipes'
import { formatDuration } from '../lib/duration'
import { activeFilterCount, NO_FILTERS, timeBounds } from '../lib/recipeFilters'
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

const activeCount = computed(() => activeFilterCount(filters.value))
</script>

<template>
  <details class="recipe-filters">
    <summary class="recipe-filters__summary">
      {{ t('filters') }}<span v-if="activeCount > 0" class="recipe-filters__count">{{ activeCount }}</span>
    </summary>
    <div class="recipe-filters__body">
      <div class="recipe-filters__group">
        <h2 class="recipe-filters__title">{{ t('cuisine') }}</h2>
        <UiMultiChips :label="t('cuisine')" :options="cuisineOptions" :model-value="filters.cuisines" @update:model-value="update('cuisines', $event)" />
      </div>
      <div class="recipe-filters__group">
        <h2 class="recipe-filters__title">{{ t('difficulty') }}</h2>
        <UiMultiChips :label="t('difficulty')" :options="difficultyOptions" :model-value="filters.difficulties" @update:model-value="update('difficulties', $event)" />
      </div>
      <div class="recipe-filters__group">
        <h2 class="recipe-filters__title">{{ t('dietFilter') }}</h2>
        <UiMultiChips
          :label="t('dietFilter')"
          :options="dietOptions"
          :model-value="filters.diets"
          @update:model-value="update('diets', $event.filter((value): value is Diet => DIETS.some((diet) => diet.value === value)))"
        />
      </div>
      <UiTagsInput
        :label="t('ingredientsFilter')"
        :placeholder="t('ingredientsFilterPlaceholder')"
        :remove-label="t('removeFilter')"
        :model-value="filters.ingredients"
        @update:model-value="update('ingredients', $event)"
      />
      <div class="recipe-filters__times">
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
      </div>
      <UiButton v-if="activeCount > 0" variant="ghost" size="sm" @click="filters = { ...NO_FILTERS }">{{ t('clearFilters') }}</UiButton>
    </div>
  </details>
</template>

<style>
.recipe-filters__summary {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: var(--size-control-md);
  padding: 0 var(--space-4);
  border-radius: var(--radius-full);
  background: var(--color-bg-subtle);
  font: 600 var(--font-size-sm) / 1 var(--font-family-body);
  cursor: pointer;
}

.recipe-filters__summary:focus-visible {
  outline: var(--size-border-strong) solid var(--color-border-focus);
  outline-offset: 2px;
}

.recipe-filters__count {
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-full);
  background: var(--color-bg-brand);
  color: var(--color-text-on-brand);
  font-size: var(--font-size-xs);
}

.recipe-filters__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  margin-top: var(--space-4);
}

.recipe-filters__group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.recipe-filters__title {
  font: 600 var(--font-size-sm) / var(--font-line-snug) var(--font-family-body);
}

.recipe-filters__times {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: var(--space-5);
}
</style>
