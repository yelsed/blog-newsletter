<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <header class="masthead" :class="{ 'on-plain-ground': !route.meta.runsUnderHeader }">
    <BrandLogo />
    <PillLink class="newsletter-pill" to="/#nieuwsbrief">{{ $t('header.newsletter') }}</PillLink>
    <LanguageToggle class="languages" />
  </header>
</template>

<style scoped>
/* The header lies over the sky and lets a press through everywhere except on its own parts, so the sun stays within reach. */
.masthead {
  position: fixed;
  inset: 0 0 auto;
  z-index: 7;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: var(--masthead-height);
  padding-inline: var(--gutter);
  pointer-events: none;
}

/* A page without the field has no sky behind the header, so the header brings its own ground and content passes under it unseen. */
.on-plain-ground {
  background: var(--field);
}

.masthead > * {
  flex: none;
  pointer-events: auto;
}

/* On a narrow window the pill returns with the menu. Until then the flags take the right-hand side. */
.newsletter-pill {
  display: none;
}

.languages {
  margin-left: auto;
}

@media (width > 48rem) {
  .newsletter-pill {
    display: inline-flex;
    margin-left: auto;
  }

  .languages {
    margin-left: 0;
  }
}
</style>
