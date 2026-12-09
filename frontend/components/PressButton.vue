<script setup lang="ts">
// The press button of components/yelsed/press-button in the component library. With an address it is a link.
defineProps<{
  to?: string
  /** An arrow after the words, which moves a little under the pointer. */
  arrow?: string
}>()
</script>

<template>
  <NuxtLink v-if="to" class="press-button" :to="to">
    <slot /> <span v-if="arrow" class="arrow" aria-hidden="true">{{ arrow }}</span>
  </NuxtLink>
  <button v-else class="press-button" type="button">
    <slot />
  </button>
</template>
