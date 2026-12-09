<script setup lang="ts">
// About Desley: a few lines, the cats, and three tiles that each say one thing with a picture that answers a hand.
const tiles = ['websites', 'wink', 'grows'] as const
</script>

<template>
  <section id="over" class="about" aria-labelledby="about-title">
    <SectionHeading title-id="about-title" :title="$t('about.title')" :aside="$t('about.aside')" />
    <div class="body">
      <div class="text" data-field-block="text">
        <p>{{ $t('about.text_first') }}</p>
        <p>{{ $t('about.text_second') }}</p>
      </div>
      <CatDrawings class="cats" data-field-block />
    </div>
    <ul class="tiles">
      <li v-for="tile in tiles" :key="tile" class="tile" data-field-block :data-tile="tile">
        <div class="art">
          <RibbonMonitor v-if="tile === 'websites'" />
          <MarkTreatments v-else-if="tile === 'wink'" />
          <TilePlant v-else />
        </div>
        <p class="words">{{ $t(`about.tiles.${tile}`) }}</p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.about {
  padding: var(--section-top) var(--gutter) 0;
}

.body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: end;
  gap: var(--space-6) var(--split-gap);
  margin-top: var(--section-gap);
}

.text p {
  max-width: var(--measure-about);
  font-size: var(--text-about);
  font-weight: var(--weight-text);
}

.text p + p {
  margin-top: var(--space-3);
}

.tiles {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--tiles-gap-narrow);
  margin: var(--tiles-top) 0 0;
  padding: 0;
  list-style: none;
}

.art {
  display: grid;
  place-items: center;
  height: var(--tile-art-height);
}

.words {
  margin-top: var(--space-4);
  font-family: var(--font-display);
  font-size: var(--text-tile);
  font-weight: var(--weight-label);
  line-height: var(--leading-opening);
  letter-spacing: var(--tracking-title);
}

/* On a wide window the cats stand left of the text, as in the rows of the work. */
@media (width > 48rem) {
  .body {
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  }

  .text {
    grid-column: 2;
    grid-row: 1;
  }

  .cats {
    grid-column: 1;
    grid-row: 1;
  }

  .tiles {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--split-gap);
  }
}
</style>
