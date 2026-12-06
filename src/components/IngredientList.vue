<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import UiButton from '../ui/UiButton.vue'
import UiSelect from '../ui/UiSelect.vue'
import { ingredientKey, splitIngredient } from '../lib/ingredientParts'
import { resolveAmounts, scaleIngredient } from '../lib/ingredientScale'
import type { UnitSystem } from '../lib/ingredientScale'

const props = defineProps<{ ingredients: string[]; stepTexts: string[] }>()
const { t } = useI18n()

// ponytail: recipes carry no yield, so the amounts are read as written for this many people;
// add a servings field to the recipe when imports can supply it.
const ORIGINAL_SERVINGS = 4
const MAX_SERVINGS = 24

const servingsChoice = ref(String(ORIGINAL_SERVINGS))
const unitSystem = ref<UnitSystem>('original')

const servings = computed(() => Number.parseInt(servingsChoice.value, 10))
const factor = computed(() => servings.value / ORIGINAL_SERVINGS)
const isOriginal = computed(() => factor.value === 1 && unitSystem.value === 'original')

const resolved = computed(() => resolveAmounts(props.ingredients, props.stepTexts, ORIGINAL_SERVINGS))

const servingOptions = computed(() =>
  Array.from({ length: MAX_SERVINGS }, (_, index) => index + 1).map((count) => ({
    value: String(count),
    label: count === ORIGINAL_SERVINGS ? `${count} (${t('servingsOriginal')})` : String(count),
  })),
)

// One button that steps through the systems, so the original is always one press from a conversion.
const UNIT_CYCLE: UnitSystem[] = ['original', 'metric', 'us']
const unitLabels = computed<Record<UnitSystem, string>>(() => ({
  original: t('unitOriginal'),
  metric: t('unitMetric'),
  us: t('unitUs'),
}))
const nextUnitSystem = () => {
  unitSystem.value = UNIT_CYCLE[(UNIT_CYCLE.indexOf(unitSystem.value) + 1) % UNIT_CYCLE.length]
}
const reset = () => {
  servingsChoice.value = String(ORIGINAL_SERVINGS)
  unitSystem.value = 'original'
}
</script>

<template>
  <div class="ingredient-scale">
    <span class="ingredient-scale__original">{{ t('servings') }}: {{ ORIGINAL_SERVINGS }}</span>
    <UiSelect v-model="servingsChoice" :label="t('servingsSplit')" hide-label :options="servingOptions" />
    <UiButton variant="secondary" size="sm" :aria-label="t('unitsLabel')" @click="nextUnitSystem">{{ unitLabels[unitSystem] }}</UiButton>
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
  flex-wrap: wrap;
  align-items: center;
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
