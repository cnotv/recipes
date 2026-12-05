<script setup lang="ts">
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui'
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

<style>
.ui-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.ui-chips__item {
  min-height: var(--size-control-md);
  padding: 0 var(--space-4);
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-bg-subtle);
  color: var(--color-text-primary);
  font: 600 var(--font-size-sm) / 1 var(--font-family-body);
  cursor: pointer;
}

.ui-chips__item:hover {
  background: var(--color-bg-brand-subtle);
}

.ui-chips__item[data-state='on'] {
  background: var(--color-bg-brand);
  color: var(--color-text-on-brand);
}

.ui-chips__item:focus-visible {
  outline: var(--size-border-strong) solid var(--color-border-focus);
  outline-offset: 2px;
}
</style>
