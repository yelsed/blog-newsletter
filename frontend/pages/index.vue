<script setup lang="ts">
definePageMeta({ runsUnderHeader: true })

const { t: translate } = useI18n()
useSeoMeta({ title: () => translate('home.page_title'), description: () => translate('opening.pitch') })
</script>

<template>
  <HomeField>
    <HomeOpening />
    <HomeWork />
    <OpenSourceRows />
    <HomeAlsoMade />
    <HomeAbout />
    <section id="nieuwsbrief" class="newsletter" aria-labelledby="newsletter-title">
      <div data-field-block="text">
        <p class="lead">{{ $t('home.newsletter_lead') }}</p>
        <h2 id="newsletter-title" class="title" data-cast="text">{{ $t('home.newsletter_title') }}</h2>
        <p class="text">{{ $t('home.newsletter_text') }}</p>
      </div>
      <TiltCard data-field-block>
        <div class="signup-card">
          <NewsletterForm />
        </div>
      </TiltCard>
    </section>
  </HomeField>
</template>

<style scoped>
.newsletter {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: end;
  gap: var(--split-gap);
  padding: var(--section-top) var(--gutter) var(--section-top);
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

@media (width > 48rem) {
  .newsletter {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
