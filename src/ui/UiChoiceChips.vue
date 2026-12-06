<script setup lang="ts">
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui'
import './chips.css'
import type { SelectOption } from './types'

defineProps<{ label: string; options: SelectOption[] }>()
const model = defineModel<string>({ required: true })

// Pressing the chosen chip reports nothing chosen, which this single choice does not allow.
const choose = (value: unknown) => {
  if (typeof value === 'string' && value !== '') model.value = value
}
</script>

<template>
  <ToggleGroupRoot type="single" class="ui-chips" :aria-label="label" :model-value="model" @update:model-value="choose">
    <ToggleGroupItem v-for="option in options" :key="option.value" :value="option.value" class="ui-chips__item">
      {{ option.label }}
    </ToggleGroupItem>
  </ToggleGroupRoot>
</template>
