<template>
  <section id="nieuwsbrief" class="newsletter" aria-labelledby="newsletter-title">
    <div data-field-block="text">
      <p class="lead">{{ $t('home.newsletter_lead') }}</p>
      <h2 id="newsletter-title" class="title" data-field-rooted="heading" data-cast="text">{{ $t('home.newsletter_title') }}</h2>
    </div>
    <div class="side" data-field-block>
      <p class="text">{{ $t('home.newsletter_text') }}</p>
      <NewsletterForm class="form" />
    </div>
  </section>
</template>

<style scoped>
.newsletter {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: var(--space-6) var(--split-gap);
  padding: var(--section-top) var(--gutter) var(--tiles-top);
}

.lead {
  margin-bottom: var(--space-3);
  font-family: var(--font-display);
  font-size: var(--text-lead);
  font-weight: var(--weight-label);
  letter-spacing: var(--tracking-title);
}

.title {
  font-family: var(--font-display);
  font-size: var(--text-heading);
  font-weight: var(--weight-heading);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
}

.text {
  max-width: var(--measure-pitch);
  font-weight: var(--weight-text);
}

.form {
  margin-top: var(--space-5);
}

@media (width > 48rem) {
  .newsletter {
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  }
}
</style>
