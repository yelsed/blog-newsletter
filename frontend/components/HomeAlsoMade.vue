<script setup lang="ts">
import { smallProjects } from '~/config/projects'
</script>

<template>
  <section id="ook-gemaakt" class="also-made" aria-labelledby="also-made-title">
    <SectionHeading title-id="also-made-title" :title="$t('also_made.title')" :aside="$t('also_made.aside')" />
    <ul class="projects">
      <li v-for="(project, order) in smallProjects" :key="project.id" data-field-block>
        <SmallProject :project="project" :order="order" />
      </li>
    </ul>
    <StickerBoard data-field-block />
  </section>
</template>

<style scoped>
.also-made {
  padding: var(--section-top) var(--gutter) 0;
}

.projects {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--split-gap);
  max-width: var(--small-projects-width);
  margin: var(--section-gap) 0 0;
  padding: 0;
  list-style: none;
}

/* Room above each project for its plant. */
.projects li {
  display: flex;
  flex-direction: column;
  padding-top: var(--small-project-top);
}
</style>
