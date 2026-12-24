<script setup lang="ts">
import { newsletter } from '~/lib/request/endpoints/newsletter'

// The signup of components/yelsed/signup-field in the component library. It owns its own state: what is typed,
// whether the address can be sent, the call, and the sentence that answers the visitor.
const { t: translate } = useI18n()
const request = Reyuest()
const email = ref('')
const field = ref<HTMLInputElement>()
/** Why the address cannot be sent, before any call is made. */
const refusedHere = ref<'empty' | 'wrong'>()

const notice = computed(() => {
  if (refusedHere.value) return translate(`form.${refusedHere.value}`)
  return request.failure.value || request.said.value
})
const state = computed(() => {
  if (request.busy.value) return 'busy'
  if (refusedHere.value) return refusedHere.value
  if (request.failure.value) return 'refused'
  return request.said.value ? 'accepted' : 'empty'
})

async function subscribe() {
  const input = field.value
  if (!input) return
  request.clear()
  refusedHere.value = !email.value.trim() ? 'empty' : input.validity.valid ? undefined : 'wrong'
  if (refusedHere.value) return input.focus()
  await request.post(newsletter.subscribe, { email: email.value.trim() }, {
    saying: answer => translate('form.success', { minutes: answer.resend_after_minutes }),
    then: () => (email.value = ''),
  })
}
</script>

<template>
  <form class="signup-field" novalidate :data-state="state" @submit.prevent="subscribe">
    <label for="signup-email">{{ $t('form.email_label') }}</label>
    <input
      id="signup-email"
      ref="field"
      v-model="email"
      name="email"
      type="email"
      autocomplete="email"
      required
      :placeholder="$t('form.email_placeholder')"
      :aria-invalid="Boolean(refusedHere || request.failure.value)"
      aria-describedby="signup-promise signup-notice"
      data-cast="box"
      @input="refusedHere = undefined"
    >
    <PressButton class="send" type="submit" :aria-disabled="request.busy.value">
      {{ request.busy.value ? $t('form.submitting') : $t('form.submit') }} <span aria-hidden="true">→</span>
    </PressButton>
    <p id="signup-promise" class="promise">{{ $t('form.promise') }} <NuxtLink class="privacy-link" to="/privacy">{{ $t('form.privacy') }}</NuxtLink></p>
    <p id="signup-notice" class="notice" role="status">{{ notice }}</p>
  </form>
</template>

<style scoped>
/* On a narrow window the button goes under the field. */
.signup-field {
  grid-template-columns: minmax(0, 1fr);
}

.signup-field input {
  border-right: var(--rule) solid var(--ink);
}

.send {
  justify-content: center;
  min-height: var(--control-height-large);
  margin-top: var(--space-2);
  padding-inline: var(--space-5);
}

.send[aria-disabled='true'] {
  cursor: progress;
}

.privacy-link {
  text-decoration: underline;
  text-underline-offset: var(--underline-offset);
}

@media (width > 48rem) {
  .signup-field {
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .signup-field input {
    border-right: 0;
  }

  .send {
    margin-top: 0;
  }
}
</style>
