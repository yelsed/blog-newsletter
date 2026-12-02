<script setup lang="ts">
// The section heading of components/yelsed/section-heading in the component library. It stands in the field: it casts
// a shadow, and on a wide window flowers come up under it.
defineProps<{
  /** The id of the heading, for the section to name itself by. */
  titleId: string
  title: string
  aside?: string
}>()
</script>

<template>
  <div class="section-heading">
    <h2 :id="titleId" class="title" data-field-block="text" data-field-rooted="heading" data-cast="text">{{ title }}</h2>
    <span v-if="aside" class="aside" data-field-block="text">{{ aside }}</span>
  </div>
</template>
