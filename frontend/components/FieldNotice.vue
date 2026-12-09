<script lang="ts">
/** How the visit turned out, which colors the marked word of the title. */
export type NoticeTone = 'done' | 'waiting' | 'warning' | 'refused'
</script>

<script setup lang="ts">
// One sentence a visitor came for, standing in the field like the opening of the homepage: a small line, the heading
// with its last words marked as on the homepage, what it means, and what they can do next.
defineProps<{
  lead: string
  title: string
  marked: string
  tone: NoticeTone
  text: string
}>()
</script>

<template>
  <section class="field-notice" aria-labelledby="notice-title" aria-live="polite">
    <p class="lead" data-field-block="text">{{ lead }}</p>
    <h1 id="notice-title" class="title" data-field-block="text" data-field-title data-cast="text">
      {{ title }} <span class="marked" data-cast="box" :data-tone="tone">{{ marked }}</span>
    </h1>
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

.marked {
  padding: 0 var(--mark-pad-inline) var(--mark-pad-bottom);
  color: var(--ink);
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}

.marked[data-tone='done'] {
  background: var(--mark-done);
}

.marked[data-tone='waiting'] {
  background: var(--mark-waiting);
}

.marked[data-tone='warning'] {
  background: var(--mark-warning);
}

.marked[data-tone='refused'] {
  background: var(--mark-refused);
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
