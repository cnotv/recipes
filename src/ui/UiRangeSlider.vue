<script setup lang="ts">
import './field.css'
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from 'reka-ui'

defineProps<{ label: string; min: number; max: number; step?: number; fromLabel: string; toLabel: string; valueText: string }>()
const model = defineModel<[number, number]>({ required: true })

const choose = (value: number[] | undefined) => {
  if (value && value.length === 2) model.value = [value[0], value[1]]
}
</script>

<template>
  <div class="ui-range">
    <div class="ui-range__head">
      <span class="ui-field__label">{{ label }}</span>
      <span class="ui-range__value">{{ valueText }}</span>
    </div>
    <SliderRoot
      class="ui-range__root"
      :model-value="model"
      :min="min"
      :max="max"
      :step="step ?? 1"
      :min-steps-between-thumbs="0"
      @update:model-value="choose"
    >
      <SliderTrack class="ui-range__track"><SliderRange class="ui-range__range" /></SliderTrack>
      <SliderThumb class="ui-range__thumb" :aria-label="`${label}: ${fromLabel}`" />
      <SliderThumb class="ui-range__thumb" :aria-label="`${label}: ${toLabel}`" />
    </SliderRoot>
  </div>
</template>

<style>
.ui-range {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.ui-range__head {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
}

.ui-range__value {
  color: var(--color-text-secondary);
  font: 500 var(--font-size-sm) / var(--font-line-snug) var(--font-family-body);
}

.ui-range__root {
  position: relative;
  display: flex;
  align-items: center;
  height: var(--size-control-sm);
  touch-action: none;
  user-select: none;
}

.ui-range__track {
  position: relative;
  flex: 1;
  height: var(--space-1);
  border-radius: var(--radius-full);
  background: var(--color-bg-subtle);
}

.ui-range__range {
  position: absolute;
  height: 100%;
  border-radius: var(--radius-full);
  background: var(--color-bg-brand);
}

.ui-range__thumb {
  display: block;
  width: var(--size-icon-md);
  height: var(--size-icon-md);
  border: var(--size-border-strong) solid var(--color-bg-brand);
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
  cursor: grab;
}

.ui-range__thumb:focus-visible {
  outline: var(--size-border-strong) solid var(--color-border-focus);
  outline-offset: 2px;
}
</style>
