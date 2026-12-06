<script setup lang="ts">
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui'
import './chips.css'
import type { SelectOption } from './types'

defineProps<{ label: string; options: SelectOption[] }>()
const model = defineModel<string[]>({ required: true })

// Narrows what the group reports to the strings the options carry.
const choose = (value: unknown) => {
  model.value = Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : []
}
</script>

<template>
  <ToggleGroupRoot type="multiple" class="ui-chips" :aria-label="label" :model-value="model" @update:model-value="choose">
    <ToggleGroupItem v-for="option in options" :key="option.value" :value="option.value" class="ui-chips__item">
      {{ option.label }}
    </ToggleGroupItem>
  </ToggleGroupRoot>
</template>
