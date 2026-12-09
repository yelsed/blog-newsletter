<script setup lang="ts">
import type { FeaturedProject } from '~/config/projects'

// One project of the work: its picture standing in the field, and beside or under it what it is.
defineProps<{ project: FeaturedProject }>()
</script>

<template>
  <article :id="project.id" class="work-project" :aria-labelledby="`${project.id}-title`">
    <div class="picture" data-field-block>
      <StreetScene v-if="project.picture === 'street'" />
      <PartyInvite v-else-if="project.picture === 'invitation'" />
      <BrowserSketch v-else :address="project.address ?? ''" />
    </div>
    <div class="caption" data-field-block="text">
      <h3 :id="`${project.id}-title`" class="title" data-cast="text">{{ project.title }}</h3>
      <p class="text">
        {{ $t(`work.projects.${project.id}.text`) }}
        <span class="aside">{{ $t(`work.projects.${project.id}.aside`) }}</span>
      </p>
      <PressButton v-if="project.link" :to="project.link" arrow="↗">{{ $t(`work.projects.${project.id}.link`) }}</PressButton>
    </div>
  </article>
</template>

<style scoped>
.work-project {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: end;
  gap: var(--space-6) var(--split-gap);
}

.caption {
  display: grid;
  justify-items: start;
  gap: var(--space-3);
}

.title {
  max-width: 100%;
  font-family: var(--font-display);
  font-size: var(--text-title-project);
  font-weight: var(--weight-title);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-title);
  overflow-wrap: anywhere;
}

.text {
  max-width: var(--measure-text);
  font-weight: var(--weight-text);
}

.aside {
  display: block;
  margin-top: var(--space-2);
  font-weight: var(--weight-strong);
  color: var(--soft);
}

@media (width > 48rem) {
  .work-project {
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  }
}
</style>
