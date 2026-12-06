<script setup lang="ts">
/** While `searching`, the `search` slot takes the whole bar. */
defineProps<{ brand?: string; searching?: boolean }>()
</script>

<template>
  <header class="ui-header" :class="{ 'ui-header--searching': searching }">
    <div v-if="searching" class="ui-header__search"><slot name="search" /></div>
    <template v-else>
    <span v-if="brand" class="ui-header__brand">{{ brand }}</span>
    <nav v-if="$slots.default" class="ui-header__nav"><slot /></nav>
    <div v-if="$slots.actions" class="ui-header__actions"><slot name="actions" /></div>
    </template>
  </header>
</template>

<style>
.ui-header {
  display: flex;
  align-items: center;
  gap: var(--space-2) var(--space-4);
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
  gap: var(--space-1);
}

.ui-header__actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-left: auto;
}

/* Same height as the icon buttons beside it, and no frame: the chevron already says it opens. */
.ui-header__actions .ui-field__control {
  min-height: var(--size-control-md);
  border-color: transparent;
  border-radius: var(--radius-full);
  background: transparent;
  font-size: var(--font-size-sm);
  font-weight: 600;
}

.ui-header__actions .ui-field__control:hover {
  background: var(--color-bg-subtle);
}

/* The brand, the nav and three actions must fit one line on a phone. */
@media (max-width: 40rem) {
  .ui-header {
    gap: var(--space-2);
  }

  .ui-header__actions {
    gap: 0;
  }

  .ui-header__actions .ui-field__control {
    padding: 0 var(--space-2);
  }
}

.ui-header__search {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--space-2);
}

.ui-header__search > :first-child {
  flex: 1;
}

/* The close button beside the box already clears it. */
.ui-header__search input::-webkit-search-cancel-button {
  display: none;
}

</style>
