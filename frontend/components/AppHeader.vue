<template>
  <header class="masthead">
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

.masthead > * {
  flex: none;
  pointer-events: auto;
}

.newsletter-pill {
  margin-left: auto;
}

/* On a narrow window the pill returns with the menu. Until then the flags take the right-hand side. */
@media (max-width: 48rem) {
  .newsletter-pill {
    display: none;
  }

  .languages {
    margin-left: auto;
  }
}
</style>
