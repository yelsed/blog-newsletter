<script setup lang="ts">
import { codeLanguages, openSourceProjects } from '~/config/projects'
</script>

<template>
  <section id="open-source" class="open-source" aria-labelledby="open-source-title">
    <SectionHeading title-id="open-source-title" :title="$t('open_source.title')" />
    <ul class="rows">
      <li v-for="project in openSourceProjects" :key="project.id" data-field-block>
        <a class="project-row" :href="project.link" rel="noopener noreferrer">
          <h3 class="title">{{ project.title }}</h3>
          <p class="text">{{ $t(`open_source.rows.${project.id}`) }}</p>
          <span class="tag">{{ codeLanguages[project.language] }} <span aria-hidden="true">↗</span></span>
          <LanguageLogo class="logo" :language="project.language" />
        </a>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.open-source {
  padding: var(--section-top) var(--gutter) 0;
}

.rows {
  margin: var(--section-gap) 0 0;
  padding: 0;
  border-top: var(--rule) solid var(--ink);
  list-style: none;
}

/* A row keeps room at its end for the logo. On a narrow window its text goes under its title. */
.project-row {
  grid-template-columns: minmax(0, 1fr);
  padding-right: calc(var(--language-logo-size-narrow) + var(--space-4));
}

.project-row .title {
  max-width: 100%;
  overflow-wrap: anywhere;
}

.project-row .text {
  grid-column: auto;
  grid-row: auto;
}

.project-row .tag {
  white-space: nowrap;
}

.logo {
  position: absolute;
  top: var(--space-3);
  right: var(--space-1);
  width: var(--language-logo-size-narrow);
  height: var(--language-logo-size-narrow);
  rotate: calc(var(--lean) * -1);
  transition: scale var(--duration-feedback) var(--ease-spring);
}

li:nth-child(even) .logo {
  rotate: var(--lean);
}

@media (hover: hover) {
  .project-row:hover .logo {
    scale: var(--sticker-hover-grow);
  }

  .project-row:hover .logo :deep(.gear) {
    rotate: 1turn;
  }
}

@media (width > 48rem) {
  .project-row {
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    padding-right: calc(var(--language-logo-size) + var(--space-5));
  }

  .project-row .title,
  .project-row .tag {
    grid-column: 1;
  }

  .project-row .text {
    grid-column: 2;
    grid-row: 1 / span 2;
  }

  .logo {
    width: var(--language-logo-size);
    height: var(--language-logo-size);
  }
}

@media (prefers-reduced-motion: reduce) {
  .logo {
    transition: none;
  }
}
</style>
