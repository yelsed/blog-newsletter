<script setup lang="ts">
import { menuLinks } from '~/config/menu'

// The foot of every page: the meadow, the logo, the same links as the menu, and whose site it is.
const year = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer">
    <FooterMeadow />
    <div class="row">
      <BrandLogo class="logo" />
      <nav class="links" :aria-label="$t('footer.label')">
        <template v-for="link in menuLinks" :key="link.id">
          <NuxtLink v-if="'section' in link" :to="`/#${link.section}`">{{ $t(`menu.${link.id}`) }}</NuxtLink>
          <a v-else :href="link.address" rel="noopener noreferrer">{{ $t(`menu.${link.id}`) }}</a>
        </template>
        <NuxtLink to="/privacy">{{ $t('footer.privacy') }}</NuxtLink>
      </nav>
    </div>
    <p class="colophon">{{ $t('footer.colophon', { year }) }}</p>
  </footer>
</template>

<style scoped>
.site-footer {
  padding: 0 var(--gutter) var(--space-4);
  color: var(--ink);
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: var(--space-3) var(--space-6);
  padding-top: var(--space-5);
}

.logo {
  display: block;
  width: var(--footer-logo-width);
}

.logo :deep(svg) {
  display: block;
  width: 100%;
  height: auto;
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 0 var(--space-5);
  padding: 0 var(--space-4);
  border-radius: calc(var(--touch-target) / 2);
  background: var(--ink);
  color: var(--paper);
  font-weight: var(--weight-label);
}

.links a {
  display: inline-flex;
  align-items: center;
  min-height: var(--touch-target);
  text-decoration: none;
  transition: color var(--duration-color);
}

.colophon {
  display: inline-block;
  margin-top: var(--space-3);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  background: var(--ink);
  color: var(--paper);
  font-size: var(--text-note);
  font-weight: var(--weight-strong);
}

@media (hover: hover) {
  .links a:hover {
    color: var(--accent);
  }
}

@media (prefers-reduced-motion: reduce) {
  .links a {
    transition: none;
  }
}
</style>
