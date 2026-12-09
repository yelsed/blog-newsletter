<script setup lang="ts">
// The pill link of components/yelsed/pill-link in the component library.
defineProps<{ to: string }>()
</script>

<template>
  <NuxtLink class="pill-link" :to="to">
    <slot />
    <span class="arrow" aria-hidden="true">→</span>
  </NuxtLink>
</template>
