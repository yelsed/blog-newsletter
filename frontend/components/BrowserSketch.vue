<script setup lang="ts">
// A site drawn as a browser window: blocks where its words and pictures stand, and its real address in the bar.
defineProps<{ address: string }>()
</script>

<template>
  <div class="browser-sketch" data-field-rooted="picture" data-cast="box" aria-hidden="true">
    <div class="bar">
      <i /><i /><i /><span class="address">{{ address }}</span>
    </div>
    <div class="page">
      <div class="words">
        <b class="wide" /><b /><b class="short" /><em />
      </div>
      <div class="photo" />
      <div class="cards">
        <span /><span /><span />
      </div>
    </div>
  </div>
</template>

<style scoped>
.browser-sketch {
  border: var(--rule) solid var(--ink);
  background: var(--slip);
}

.bar {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-2) var(--space-3);
  background: var(--ink);
  color: var(--paper);
  font-family: var(--font-code);
  font-size: var(--text-small);
  font-weight: var(--weight-strong);
}

.bar i {
  flex: none;
  width: var(--space-2);
  height: var(--space-2);
  border-radius: 50%;
  background: var(--accent);
}

.address {
  margin-left: var(--space-2);
  overflow-wrap: anywhere;
}

.page {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 4fr);
  gap: var(--space-3);
  padding: var(--space-5);
}

.words {
  display: grid;
  align-content: center;
  gap: var(--space-2);
}

.words b {
  display: block;
  width: 78%;
  height: var(--space-4);
  background: var(--ink);
}

.words b.wide {
  width: 100%;
}

.words b.short {
  width: 46%;
}

.words em {
  display: block;
  width: 60%;
  height: var(--space-6);
  margin-top: var(--space-2);
  background: var(--accent);
}

.photo {
  aspect-ratio: 4 / 3;
  border: var(--rule) solid var(--ink);
  background: repeating-linear-gradient(to bottom right, var(--soft) 0 calc(var(--rule) * 2), transparent calc(var(--rule) * 2) calc(var(--rule) * 4));
}

.cards {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-3);
}

.cards span {
  height: calc(var(--space-5) * 2);
  border: var(--rule) solid var(--ink);
}
</style>
