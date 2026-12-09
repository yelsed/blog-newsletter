<script setup lang="ts">
import type { FieldFigure } from '~/composables/useFieldFigure'
import { newsletter, type ConfirmationOutcome } from '~/lib/request/endpoints/newsletter'

// Confirms the address of a confirmation link when the reader presses the button: a mail scanner that opens the link
// presses nothing. It owns the call and its outcome; the page only hands over the token.
const props = defineProps<{ token?: string }>()

const { t: translate } = useI18n()
const request = Reyuest()
const outcome = ref<ConfirmationOutcome | 'asking'>(props.token ? 'asking' : 'unknown')
/** How long a link works, as the API says, so the page never names a different number. */
const lifetimeDays = ref<number>()

/** What the flowers in the field write for each outcome; while it asks they write the y of the logo. */
const figures: Record<ConfirmationOutcome | 'asking' | 'failed', FieldFigure | undefined> = {
  asking: undefined,
  confirmed: { shape: 'check', bloom: 'green' },
  used: { shape: 'check', bloom: 'green' },
  expired: { shape: 'cross', bloom: 'orange' },
  unknown: { shape: 'cross', bloom: 'red' },
  failed: { shape: 'cross', bloom: 'red' },
}
const state = computed(() => (request.failure.value ? 'failed' : outcome.value))
const figure = useFieldFigure()
watch(state, (now) => {
  figure.value = figures[now]
}, { immediate: true })
/** The outcomes after which the visitor signs up again for a new link. */
const asksForNewLink = computed(() => outcome.value === 'expired' || outcome.value === 'unknown')

async function confirm() {
  if (!props.token) return
  await request.post(newsletter.confirm(props.token), {}, {
    then: (answer) => {
      outcome.value = answer.outcome
      lifetimeDays.value = answer.lifetime_days
    },
  })
}
</script>

<template>
  <FieldNotice
    :data-state="state"
    :lead="translate('confirmation.lead')"
    :title="translate(`confirmation.${state}_title`)"
    :text="state === 'failed' ? request.failure.value : translate(`confirmation.${state}_text`, { days: lifetimeDays })"
  >
    <PressButton
      v-if="state === 'asking' || state === 'failed'"
      class="confirm-button"
      :aria-disabled="request.busy.value"
      @click="confirm"
    >
      {{ request.busy.value ? translate('confirmation.busy') : translate(state === 'failed' ? 'confirmation.try_again' : 'confirmation.confirm') }}
    </PressButton>
    <PressButton v-else-if="asksForNewLink" to="/#nieuwsbrief" arrow="→">{{ translate('confirmation.sign_up_again') }}</PressButton>
    <PillLink v-else to="/">{{ translate('common.back_home') }}</PillLink>
  </FieldNotice>
</template>

<style scoped>
.confirm-button[aria-disabled='true'] {
  cursor: progress;
}
</style>
