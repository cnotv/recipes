<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import UiButton from '../ui/UiButton.vue'
import UiChoiceChips from '../ui/UiChoiceChips.vue'
import UiInput from '../ui/UiInput.vue'
import { resolveAmounts, scaleIngredient } from '../lib/ingredientScale'
import type { UnitSystem } from '../lib/ingredientScale'

const props = defineProps<{ ingredients: string[]; stepTexts: string[] }>()
const { t } = useI18n()

// ponytail: recipes carry no yield, so the amounts are read as written for this many people;
// add a servings field to the recipe when imports can supply it.
const ORIGINAL_SERVINGS = 4
const MAX_SERVINGS = 99

const servingsText = ref('')
const unitSystem = ref<UnitSystem>('original')

const servings = computed(() => {
  const parsed = Number.parseInt(servingsText.value, 10)
  return Number.isNaN(parsed) || parsed < 1 ? ORIGINAL_SERVINGS : Math.min(parsed, MAX_SERVINGS)
})
const factor = computed(() => servings.value / ORIGINAL_SERVINGS)
const isOriginal = computed(() => factor.value === 1 && unitSystem.value === 'original')

const resolved = computed(() => resolveAmounts(props.ingredients, props.stepTexts, ORIGINAL_SERVINGS))

const unitOptions = computed(() => [
  { value: 'original', label: t('unitOriginal') },
  { value: 'metric', label: t('unitMetric') },
  { value: 'us', label: t('unitUs') },
])

const chooseUnits = (value: string) => {
  unitSystem.value = value === 'metric' || value === 'us' ? value : 'original'
}
const reset = () => {
  servingsText.value = ''
  unitSystem.value = 'original'
}
</script>

<template>
  <div class="ingredient-scale">
    <UiInput v-model="servingsText" type="number" :label="t('servings')" :placeholder="String(ORIGINAL_SERVINGS)" />
    <UiChoiceChips :label="t('unitsLabel')" :options="unitOptions" :model-value="unitSystem" @update:model-value="chooseUnits" />
    <UiButton v-if="!isOriginal" variant="ghost" size="sm" @click="reset">{{ t('resetAmounts') }}</UiButton>
  </div>
  <ul class="ingredient-list">
    <li v-for="(ingredient, index) in resolved" :key="index">
      {{ scaleIngredient(ingredient.line, factor, unitSystem) }}<span v-if="ingredient.estimated" class="ingredient-estimate"> ({{ t('amountEstimated') }})</span>
    </li>
  </ul>
</template>

<style>
.ingredient-scale {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}
.ingredient-estimate {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
</style>
