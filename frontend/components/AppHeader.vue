<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <header class="masthead" :class="{ 'on-plain-ground': !route.meta.runsUnderHeader }">
    <BrandLogo />
    <PillLink class="newsletter-pill" to="/#nieuwsbrief">
      <span class="long">{{ $t('header.newsletter') }}</span><span class="short">{{ $t('header.newsletter_short') }}</span>
    </PillLink>
    <SiteMenu class="menu-place" />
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
  gap: var(--space-2);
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

/* On a narrow window the folded menu stands beside the logo and the pill says one word. On the narrowest the three
   do not fit side by side: the pill goes, and the menu, which holds the same link, takes the far side. */
.newsletter-pill {
  display: none;
}

.menu-place {
  margin-left: auto;
}

@media (width > 22.5rem) {
  .newsletter-pill {
    display: inline-flex;
    order: 1;
    gap: var(--space-1);
    margin-left: auto;
    padding-left: var(--space-3);
    font-size: var(--text-small);
  }

  .menu-place {
    margin-left: 0;
  }
}

.long {
  display: none;
}

@media (width > 48rem) {
  .masthead {
    gap: var(--space-3);
  }

  .newsletter-pill {
    order: 0;
    gap: var(--space-3);
    padding-left: var(--space-4);
    font-size: var(--text-note);
  }

  .long {
    display: inline;
  }

  .short {
    display: none;
  }
}
</style>
