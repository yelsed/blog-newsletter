<script setup lang="ts">
import { contact } from '~/config/contact'

// The copy button of components/yelsed/copy-button in the component library: the address in one press, for a visitor
// without a mail program set up. It says what happened, also when the browser does not let it copy.
const outcome = ref<'copied' | 'refused'>()
let forgetting = 0

async function copy() {
  if (outcome.value) return
  try {
    await navigator.clipboard.writeText(contact.address)
    outcome.value = 'copied'
  }
  catch {
    outcome.value = 'refused'
  }
  forgetting = window.setTimeout(() => (outcome.value = undefined), contact.copiedLasts)
}

onBeforeUnmount(() => window.clearTimeout(forgetting))
</script>

<template>
  <button class="copy-button" type="button" :data-outcome="outcome" @click="copy">
    <span aria-live="polite">{{ $t(outcome ? `contact.${outcome}` : 'contact.copy') }}</span>
  </button>
</template>
