<script setup lang="ts">
import UiBadge from './UiBadge.vue'
import UiIcon from './UiIcon.vue'
import type { RecipeCardData } from './types'

withDefaults(defineProps<{
  recipe: RecipeCardData
  headingLevel?: 2 | 3
  /** Marks the card as the vote winner, with this text on a blue badge. */
  highlight?: string
  /** Loads the picture at once and first; set it for the cards that are in view when the page opens. */
  eager?: boolean
}>(), { headingLevel: 3, highlight: undefined, eager: false })
const emit = defineEmits<{ open: [] }>()
</script>

<template>
  <article class="ui-recipe-card">
    <div class="ui-recipe-card__media" :class="{ 'ui-recipe-card__media--empty': !recipe.imageUrl }">
      <img
        v-if="recipe.imageUrl"
        :src="recipe.imageUrl"
        alt=""
        :loading="eager ? 'eager' : 'lazy'"
        :fetchpriority="eager ? 'high' : 'auto'"
      />
      <UiIcon v-else name="star" :size="32" />
      <UiBadge v-if="highlight" tone="highlight" class="ui-recipe-card__flag">{{ highlight }}</UiBadge>
    </div>
    <div class="ui-recipe-card__body">
      <component :is="`h${headingLevel}`" class="ui-recipe-card__title">
        <button class="ui-recipe-card__open" type="button" @click="emit('open')">{{ recipe.title }}</button>
      </component>
      <p class="ui-recipe-card__meta">{{ [recipe.cuisine, recipe.duration].filter(Boolean).join(', ') }}</p>
      <ul v-if="recipe.badges?.length" class="ui-recipe-card__badges">
        <li v-for="badge in recipe.badges" :key="badge.text"><UiBadge :tone="badge.tone">{{ badge.text }}</UiBadge></li>
      </ul>
    </div>
  </article>
</template>

<style>
.ui-recipe-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  border-radius: var(--radius-lg);
}

.ui-recipe-card:focus-within {
  outline: var(--size-border-strong) solid var(--color-border-focus);
  outline-offset: 4px;
}

/* One shape for every picture, so rows line up whatever the source site sent. */
.ui-recipe-card__media {
  position: relative;
  display: grid;
  place-items: center;
  aspect-ratio: 5 / 4;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--color-bg-subtle);
  color: var(--color-text-brand);
}

.ui-recipe-card__media img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ui-recipe-card__flag {
  position: absolute;
  top: var(--space-3);
  left: var(--space-3);
}

.ui-recipe-card__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.ui-recipe-card__title {
  font: 700 var(--font-size-lg) / var(--font-line-snug) var(--font-family-display);
  letter-spacing: -0.015em;
}

.ui-recipe-card__open {
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-text-primary);
  font: inherit;
  letter-spacing: inherit;
  text-align: left;
  cursor: pointer;
}

/* Stretches the one real button over the whole card so it is a single tab stop. */
.ui-recipe-card__open::after {
  content: '';
  position: absolute;
  inset: 0;
}

.ui-recipe-card__open:focus-visible {
  outline: none;
}

.ui-recipe-card:hover .ui-recipe-card__open {
  color: var(--color-text-brand);
}

.ui-recipe-card__badges {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: var(--space-1);
  padding: 0;
  list-style: none;
}

.ui-recipe-card__meta {
  color: var(--color-text-secondary);
  font: 500 var(--font-size-sm) / var(--font-line-snug) var(--font-family-body);
}
</style>
