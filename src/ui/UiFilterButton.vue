<script setup lang="ts">
import { PopoverContent, PopoverRoot, PopoverTrigger } from 'reka-ui'
import UiIcon from './UiIcon.vue'

defineProps<{ label: string; count?: number }>()
</script>

<template>
  <PopoverRoot>
    <PopoverTrigger class="ui-filter-button" :class="{ 'ui-filter-button--active': (count ?? 0) > 0 }">
      {{ label }}<span v-if="count" class="ui-filter-button__count">{{ count }}</span>
      <UiIcon name="chevron-down" :size="14" />
    </PopoverTrigger>
    <PopoverContent class="ui-filter-button__panel" side="bottom" align="start" :side-offset="8">
      <slot />
    </PopoverContent>
  </PopoverRoot>
</template>

<style>
.ui-filter-button {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: var(--size-control-md);
  padding: 0 var(--space-4);
  border: 0;
  border-radius: var(--radius-full);
  background: var(--color-bg-subtle);
  color: var(--color-text-primary);
  font: 600 var(--font-size-sm) / 1 var(--font-family-body);
  cursor: pointer;
}

.ui-filter-button:hover,
.ui-filter-button[data-state='open'] {
  background: var(--color-bg-brand-subtle);
}

.ui-filter-button--active {
  background: var(--color-bg-brand-subtle);
  color: var(--color-text-brand);
}

.ui-filter-button:focus-visible {
  outline: var(--size-border-strong) solid var(--color-border-focus);
  outline-offset: 2px;
}

.ui-filter-button__count {
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-full);
  background: var(--color-bg-brand);
  color: var(--color-text-on-brand);
  font-size: var(--font-size-xs);
}

.ui-filter-button__panel {
  z-index: 20;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  width: min(22rem, calc(100vw - var(--space-8)));
  max-height: 70vh;
  overflow-y: auto;
  padding: var(--space-4);
  border: var(--size-border) solid var(--color-border-default);
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-raised);
}
</style>
