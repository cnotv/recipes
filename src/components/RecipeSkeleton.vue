<script setup lang="ts">
import UiSkeleton from '../ui/UiSkeleton.vue'
</script>

<template>
  <div class="recipe-skeleton">
    <UiSkeleton class="recipe-skeleton__media" height="auto" />
    <UiSkeleton width="70%" height="1.25rem" />
    <UiSkeleton width="40%" />
  </div>
</template>

<style>
.recipe-skeleton {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.recipe-skeleton .recipe-skeleton__media {
  aspect-ratio: 5 / 4;
}
</style>
