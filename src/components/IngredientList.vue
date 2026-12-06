<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import UiButton from '../ui/UiButton.vue'
import UiChoiceChips from '../ui/UiChoiceChips.vue'
import UiInput from '../ui/UiInput.vue'
import { ingredientKey, splitIngredient } from '../lib/ingredientParts'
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
      <template v-for="parts in [splitIngredient(scaleIngredient(ingredient.line, factor, unitSystem))]" :key="parts.name">
        <template v-if="parts.amount"><span class="ingredient-amount">{{ parts.amount }}</span>{{ ' ' }}</template>
        <template v-if="parts.descriptor">{{ parts.descriptor }}{{ ' ' }}</template>
        <RouterLink v-if="parts.name" class="ingredient-name" :to="{ name: 'home', query: { ingredient: ingredientKey(parts.name) } }">{{ parts.name }}</RouterLink>
        <template v-if="parts.note">{{ ' ' }}<span class="ingredient-note">{{ parts.note }}</span></template>
      </template><span v-if="ingredient.estimated" class="ingredient-estimate"> ({{ t('amountEstimated') }})</span>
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
.ingredient-amount {
  font-weight: 600;
}
.ingredient-note {
  color: var(--color-text-muted);
}
.ingredient-estimate {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
</style>
