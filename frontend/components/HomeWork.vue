<script setup lang="ts">
import { featuredProjects } from '~/config/projects'
</script>

<template>
  <section id="werk" class="work" aria-labelledby="work-title">
    <SectionHeading title-id="work-title" :title="$t('work.title')" :aside="$t('work.aside')" />
    <WorkProject v-for="project in featuredProjects" :key="project.id" class="project" :project="project" />
  </section>
</template>

<style scoped>
.work {
  padding: var(--section-top) var(--gutter) 0;
}

.project {
  margin-top: var(--project-gap);
}

.project:first-of-type {
  margin-top: var(--section-gap);
}
</style>
