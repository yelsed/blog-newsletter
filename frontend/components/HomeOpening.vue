<template>
  <section class="opening" aria-labelledby="opening-title">
    <p class="hello" data-field-block="text">{{ $t('opening.hello') }}</p>
    <h1 id="opening-title" class="title" data-field-block="text" data-field-title data-cast="text">
      <span class="first-line">{{ $t('opening.title_first') }}</span> <span class="marked" data-cast="box">{{ $t('opening.title_marked') }}</span>
    </h1>
    <p class="pitch" data-field-block="text">{{ $t('opening.pitch') }}</p>
    <p class="actions" data-field-block>
      <PressButton class="down" to="/#werk" arrow="↓">{{ $t('opening.see_work') }}</PressButton>
    </p>
    <p class="hint" data-field-block="text">{{ $t('opening.hint') }}</p>
  </section>
</template>

<style scoped>
/* On a low window the opening grows past the window instead of pushing its first lines up into the horizon. */
.opening {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: var(--window-height);
  padding: calc(var(--sky-tall, var(--masthead-height)) + var(--space-6)) var(--gutter) var(--space-6);
}

.hello {
  font-size: var(--text-lead);
  font-weight: var(--weight-strong);
}

.title {
  margin-top: var(--space-2);
  font-family: var(--font-display);
  font-size: var(--text-opening-narrow);
  font-weight: var(--weight-heading);
  line-height: var(--leading-opening);
  letter-spacing: var(--tracking-heading);
}

.first-line {
  display: block;
}

.marked {
  padding: 0 var(--mark-pad-inline) var(--mark-pad-bottom);
  background: var(--accent);
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}

.pitch {
  max-width: var(--measure-text);
  margin-top: var(--space-4);
  font-size: var(--text-lead);
  font-weight: var(--weight-strong);
}

.actions {
  align-self: flex-start;
  margin-top: var(--space-5);
}

.hint {
  align-self: flex-start;
  max-width: var(--measure-hint);
  margin-top: var(--space-5);
  font-weight: var(--weight-strong);
}

@media (width > 48rem) {
  .title {
    font-size: var(--text-opening);
  }

  .hint {
    align-self: flex-end;
    text-align: right;
  }
}
</style>
