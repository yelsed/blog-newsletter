<script setup lang="ts">
// One sentence a visitor came for, standing in the field like the opening of the homepage: a small line, the heading
// heading, what it means, and what they can do next.
defineProps<{
  lead: string
  title: string
  text: string
}>()
</script>

<template>
  <section class="field-notice" aria-labelledby="notice-title" aria-live="polite">
    <p class="lead" data-field-block="text">{{ lead }}</p>
    <h1 id="notice-title" class="title" data-field-block="text" data-field-title data-cast="text">{{ title }}</h1>
    <p class="text" data-field-block="text">{{ text }}</p>
    <div v-if="$slots.default" class="actions" data-field-block>
      <slot />
    </div>
  </section>
</template>

<style scoped>
/* The words stand low in the first window, with the sky above them, as on the homepage. */
.field-notice {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: var(--window-height);
  padding: calc(var(--sky-tall, var(--masthead-height)) + var(--space-6)) var(--gutter) var(--space-6);
}

.lead {
  font-size: var(--text-lead);
  font-weight: var(--weight-strong);
}

.title {
  max-width: var(--measure-text);
  margin-top: var(--space-2);
  font-family: var(--font-display);
  font-size: var(--text-heading);
  font-weight: var(--weight-heading);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
}


.text {
  max-width: var(--measure-text);
  margin-top: var(--space-4);
  font-size: var(--text-lead);
  font-weight: var(--weight-strong);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) var(--space-4);
  margin-top: var(--space-5);
}
</style>
