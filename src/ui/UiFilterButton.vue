<script setup lang="ts">
import { PopoverContent, PopoverRoot, PopoverTrigger } from 'reka-ui'
import UiIcon from './UiIcon.vue'
import type { IconName } from './types'

defineProps<{ label: string; icon: IconName; count?: number }>()
</script>

<template>
  <PopoverRoot>
    <PopoverTrigger class="ui-filter-button" :class="{ 'ui-filter-button--active': (count ?? 0) > 0 }">
      <UiIcon :name="icon" :size="18" />
      <span class="ui-filter-button__label">{{ label }}</span>
      <span v-if="count" class="ui-filter-button__count">{{ count }}</span>
      <UiIcon class="ui-filter-button__chevron" name="chevron-down" :size="14" />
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

/* On a phone the icon alone stands for the filter; the name stays for screen readers. */
@media (max-width: 40rem) {
  .ui-filter-button__label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .ui-filter-button__chevron {
    display: none;
  }

  .ui-filter-button {
    min-width: var(--size-control-md);
    justify-content: center;
    padding: 0 var(--space-3);
  }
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
