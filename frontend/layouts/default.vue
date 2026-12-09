<script setup lang="ts">
const route = useRoute()
const localeHead = useLocaleHead()
useHead(() => ({ htmlAttrs: { 'lang': localeHead.value.htmlAttrs?.lang, 'data-theme': 'yelsed-field' } }))
</script>

<template>
  <div id="top" class="site" data-theme="yelsed-field">
    <a class="skip-link" href="#inhoud">{{ $t('header.skip') }}</a>
    <AppHeader />
    <main id="inhoud" class="content" :class="{ 'below-header': !route.meta.runsUnderHeader }" tabindex="-1">
      <slot />
    </main>
    <AppFooter class="footer" />
  </div>
</template>

<style scoped>
.site {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: var(--window-height);
  overflow-x: clip;
}

.skip-link {
  position: fixed;
  top: var(--space-2);
  left: var(--space-2);
  z-index: 9;
  padding: var(--space-2) var(--space-3);
  background: var(--accent);
  color: var(--ink);
  font-weight: var(--weight-strong);
  transform: translateY(-250%);
}

.skip-link:focus {
  transform: none;
}

.content {
  flex: 1;
}

.content:focus {
  outline: none;
}

.below-header {
  padding-top: var(--masthead-height);
}

.footer {
  position: relative;
  z-index: 2;
}
</style>
