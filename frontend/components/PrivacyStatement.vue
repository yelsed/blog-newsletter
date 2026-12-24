<script setup lang="ts">
import { contact } from '~/config/contact'
import { business, privacyParts, retention } from '~/config/privacy'

// What the site keeps about a visitor, in plain sentences. It stands on the plain field, so nothing moves behind the text.
const terms = { owner: business.owner, days: retention.unconfirmedDays }
</script>

<template>
  <article class="privacy" aria-labelledby="privacy-title">
    <h1 id="privacy-title" class="title">{{ $t('privacy.title') }}</h1>
    <p class="lead">{{ $t('privacy.lead') }}</p>

    <section v-for="part in privacyParts" :key="part.id" class="part" :aria-labelledby="`privacy-${part.id}`">
      <h2 :id="`privacy-${part.id}`" class="part-title">{{ $t(`privacy.${part.id}.title`) }}</h2>
      <div class="words">
        <p v-for="paragraph in part.paragraphs" :key="paragraph">{{ $t(`privacy.${part.id}.${paragraph}`, terms) }}</p>
        <dl v-if="part.id === 'who'" class="business">
          <div><dt>{{ $t('privacy.business.name') }}</dt><dd>{{ business.name }}, {{ business.owner }}</dd></div>
          <div><dt>{{ $t('privacy.business.chamber') }}</dt><dd>{{ business.chamberOfCommerceNumber }}</dd></div>
          <div><dt>{{ $t('privacy.business.mail') }}</dt><dd><a :href="`mailto:${contact.address}`">{{ contact.address }}</a></dd></div>
        </dl>
      </div>
    </section>

    <p class="changed">{{ $t('privacy.changed') }}</p>
  </article>
</template>

<style scoped>
.privacy {
  padding: var(--space-6) var(--gutter) var(--section-top);
  font-weight: var(--weight-text);
}

.title {
  font-family: var(--font-display);
  font-size: var(--text-heading);
  font-weight: var(--weight-heading);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
}

.lead {
  max-width: var(--measure-wide);
  margin-top: var(--space-4);
  font-size: var(--text-lead);
  font-weight: var(--weight-strong);
}

.part {
  display: grid;
  gap: var(--space-3) var(--split-gap);
  margin-top: var(--section-gap);
  padding-top: var(--space-4);
  border-top: var(--rule) solid var(--ink);
}

.part-title {
  font-family: var(--font-display);
  font-size: var(--text-title-row);
  font-weight: var(--weight-title);
  line-height: var(--leading-title);
  letter-spacing: var(--tracking-title);
}

.words {
  display: grid;
  gap: var(--space-3);
  max-width: var(--small-projects-width);
}

.business {
  display: grid;
  gap: var(--space-2);
}

.business dt {
  font-size: var(--text-note);
  font-weight: var(--weight-label);
}

.business a {
  text-decoration: underline;
  text-underline-offset: var(--underline-offset);
}

.changed {
  margin-top: var(--section-gap);
  font-size: var(--text-note);
  font-weight: var(--weight-strong);
}

@media (width > 48rem) {
  .part {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  }
}
</style>
