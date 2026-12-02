<script setup lang="ts">
import { heartRows } from '~/lib/drawings/cats'

// A small heart in blocks, in the pink of the flowers.
const columns = heartRows[0].length
const blocks = heartRows.flatMap((cells, row) => [...cells].flatMap((cell, column) => (cell === '1' ? [`M${column} ${row}h1v1h-1z`] : []))).join('')
</script>

<template>
  <svg class="block-heart" :viewBox="`0 0 ${columns} ${heartRows.length}`" shape-rendering="crispEdges" aria-hidden="true">
    <path :d="blocks" />
  </svg>
</template>

<style scoped>
.block-heart {
  fill: var(--bloom-pink-light);
}
</style>
