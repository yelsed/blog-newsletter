<script setup lang="ts">
import { newsletter, type ConfirmationOutcome } from '~/lib/request/endpoints/newsletter'

// Confirms the address of a confirmation link as soon as the page opens, and says how it turned out. It owns the call
// and its outcome; the page only hands over the token.
const props = defineProps<{ token?: string }>()

const { t: translate } = useI18n()
const request = Reyuest()
const outcome = ref<ConfirmationOutcome | 'checking'>(props.token ? 'checking' : 'unknown')
/** How long a link works, as the API says, so the page never names a different number. */
const lifetimeDays = ref<number>()

/** The outcomes after which the visitor signs up again for a new link. */
const asksForNewLink = computed(() => outcome.value === 'expired' || outcome.value === 'unknown')

async function confirm() {
  if (!props.token) return
  outcome.value = 'checking'
  await request.get(newsletter.confirm(props.token), {
    then: (answer) => {
      outcome.value = answer.outcome
      lifetimeDays.value = answer.lifetime_days
    },
  })
}

onMounted(confirm)
</script>

<template>
  <FieldNotice
    v-if="request.failure.value"
    :data-state="'failed'"
    :lead="translate('confirmation.lead')"
    :title="translate('confirmation.failed_title')"
    :text="request.failure.value"
  >
    <PressButton @click="confirm">{{ translate('confirmation.try_again') }}</PressButton>
  </FieldNotice>
  <FieldNotice
    v-else
    :data-state="outcome"
    :lead="translate('confirmation.lead')"
    :title="translate(`confirmation.${outcome}_title`)"
    :text="translate(`confirmation.${outcome}_text`, { days: lifetimeDays })"
  >
    <PressButton v-if="asksForNewLink" to="/#nieuwsbrief" arrow="→">{{ translate('confirmation.sign_up_again') }}</PressButton>
    <PillLink v-else-if="outcome !== 'checking'" to="/">{{ translate('common.back_home') }}</PillLink>
  </FieldNotice>
</template>
