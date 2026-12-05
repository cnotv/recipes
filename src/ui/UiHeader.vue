<script setup lang="ts">
defineProps<{ brand: string }>()
</script>

<template>
  <header class="ui-header">
    <span class="ui-header__brand">{{ brand }}</span>
    <nav v-if="$slots.default" class="ui-header__nav"><slot /></nav>
    <div v-if="$slots.actions" class="ui-header__actions"><slot name="actions" /></div>
  </header>
</template>

<style>
.ui-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-6);
  min-height: var(--size-control-lg);
  /* Lines the brand and the selects up with the 72rem content column below. */
  padding: var(--space-4) max(var(--space-4), calc((100% - 72rem) / 2));
  border-bottom: var(--size-border) solid var(--color-bg-disabled);
  background: var(--color-bg-surface);
}

.ui-header__brand {
  color: var(--color-text-primary);
  font: 800 var(--font-size-xl) / 1 var(--font-family-display);
  letter-spacing: var(--font-tracking-tight);
}

.ui-header__nav {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.ui-header__actions {
  display: flex;
  gap: var(--space-2);
  margin-left: auto;
}

.ui-header__actions .ui-field__control {
  min-height: var(--size-control-sm);
  border-color: var(--color-border-default);
  border-radius: var(--radius-full);
  font-size: var(--font-size-sm);
}

@media (max-width: 40rem) {
  .ui-header__nav {
    order: 3;
    flex-basis: 100%;
  }
}
</style>
