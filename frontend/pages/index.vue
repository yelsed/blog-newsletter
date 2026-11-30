<script setup lang="ts">
definePageMeta({ runsUnderHeader: true })

const { t: translate } = useI18n()
useSeoMeta({ title: () => translate('home.page_title'), description: () => translate('opening.pitch') })
</script>

<template>
  <div>
    <HomeField />
    <div class="home-content">
      <HomeOpening />
      <section id="nieuwsbrief" class="newsletter" aria-labelledby="newsletter-title">
        <div>
          <p class="lead">{{ $t('home.newsletter_lead') }}</p>
          <h2 id="newsletter-title" class="title">{{ $t('home.newsletter_title') }}</h2>
          <p class="text">{{ $t('home.newsletter_text') }}</p>
        </div>
        <TiltCard>
          <div class="signup-card">
            <NewsletterForm />
          </div>
        </TiltCard>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* Content that scrolls up to the horizon fades out under the sky. The field writes where, in the page. */
.home-content {
  position: relative;
  z-index: 2;
  -webkit-mask-image: linear-gradient(to bottom, transparent var(--fade-from, 0%), black var(--fade-to, 0%));
  mask-image: linear-gradient(to bottom, transparent var(--fade-from, 0%), black var(--fade-to, 0%));
}

.newsletter {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: end;
  gap: var(--split-gap);
  padding: var(--section-top) var(--gutter) var(--section-top);
  scroll-margin-top: var(--masthead-height);
}

.lead {
  font-size: var(--text-lead);
  font-weight: var(--weight-strong);
}

.title {
  font-family: var(--font-display);
  font-size: var(--text-heading);
  font-weight: var(--weight-heading);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
}

.text {
  max-width: var(--measure-text);
  margin-top: var(--space-4);
  font-weight: var(--weight-strong);
}

.signup-card {
  padding: var(--space-6);
  border: var(--rule) solid var(--ink);
  background: var(--slip);
}

@media (max-width: 48rem) {
  .newsletter {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
