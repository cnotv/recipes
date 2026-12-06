<script setup lang="ts">
import { TagsInputInput, TagsInputItem, TagsInputItemDelete, TagsInputItemText, TagsInputRoot } from 'reka-ui'
import { useId } from 'vue'
import './field.css'
import UiIcon from './UiIcon.vue'

defineProps<{ label: string; placeholder?: string; removeLabel: string }>()
const model = defineModel<string[]>({ required: true })
const id = useId()
</script>

<template>
  <div class="ui-field">
    <label class="ui-field__label" :for="id">{{ label }}</label>
    <TagsInputRoot v-model="model" class="ui-tags ui-field__control" add-on-blur>
      <TagsInputItem v-for="tag in model" :key="tag" :value="tag" class="ui-tags__item">
        <TagsInputItemText />
        <TagsInputItemDelete class="ui-tags__remove" :aria-label="`${removeLabel}: ${tag}`">
          <UiIcon name="close" :size="12" />
        </TagsInputItemDelete>
      </TagsInputItem>
      <TagsInputInput :id="id" class="ui-tags__input" :placeholder="placeholder" />
    </TagsInputRoot>
  </div>
</template>

<style>
.ui-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-2);
}

.ui-tags__item {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-full);
  background: var(--color-bg-brand-subtle);
  color: var(--color-text-brand);
  font: 600 var(--font-size-sm) / 1 var(--font-family-body);
}

.ui-tags__remove {
  display: inline-grid;
  place-items: center;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;
}

.ui-tags__input {
  flex: 1;
  min-width: 8rem;
  min-height: var(--size-control-sm);
  border: 0;
  background: none;
  color: var(--color-text-primary);
  font: inherit;
}

.ui-tags__input:focus-visible {
  outline: none;
}

.ui-tags:focus-within {
  outline: var(--size-border-strong) solid var(--color-border-focus);
  outline-offset: 1px;
}
</style>
