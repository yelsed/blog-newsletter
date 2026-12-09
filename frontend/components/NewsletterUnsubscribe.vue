<script setup lang="ts">
import { newsletter } from '~/lib/request/endpoints/newsletter'

// Asks before it unsubscribes: a mail scanner that opens the link presses nothing, so only the button sends the call.
// It owns the call and what it says afterwards; the page only hands over the two parts of the link.
const props = defineProps<{ subscriber?: string, signature?: string }>()

const notFound = 404
const { t: translate } = useI18n()
const request = Reyuest()
const done = ref(false)
const linkIsComplete = computed(() => Boolean(props.subscriber && props.signature))

const state = computed(() => {
  if (!linkIsComplete.value) return 'incomplete'
  if (done.value) return 'done'
  if (request.busy.value) return 'busy'
  return request.failure.value ? 'refused' : 'asking'
})

async function unsubscribe() {
  if (!props.subscriber || !props.signature) return
  await request.post(newsletter.unsubscribe(props.subscriber, props.signature), {}, {
    then: () => (done.value = true),
    refusals: { [notFound]: translate('unsubscribe.unknown_link') },
  })
}
</script>

<template>
  <FieldNotice
    v-if="state === 'incomplete'"
    data-state="incomplete"
    :lead="translate('unsubscribe.lead')"
    :title="translate('unsubscribe.incomplete_title')"
    :marked="translate('unsubscribe.incomplete_marked')"
    tone="warning"
    :text="translate('unsubscribe.incomplete_text')"
  >
    <PillLink to="/">{{ translate('common.back_home') }}</PillLink>
  </FieldNotice>
  <FieldNotice
    v-else-if="state === 'done'"
    data-state="done"
    :lead="translate('unsubscribe.lead')"
    :title="translate('unsubscribe.done_title')"
    :marked="translate('unsubscribe.done_marked')"
    tone="done"
    :text="translate('unsubscribe.done_text')"
  >
    <PillLink to="/">{{ translate('common.back_home') }}</PillLink>
  </FieldNotice>
  <FieldNotice
    v-else
    :data-state="state"
    :lead="translate('unsubscribe.lead')"
    :title="translate('unsubscribe.asking_title')"
    :marked="translate('unsubscribe.asking_marked')"
    :tone="state === 'refused' ? 'refused' : 'waiting'"
    :text="translate('unsubscribe.asking_text')"
  >
    <PressButton class="unsubscribe-button" :aria-disabled="request.busy.value" @click="unsubscribe">
      {{ request.busy.value ? translate('unsubscribe.busy') : translate('unsubscribe.confirm') }}
    </PressButton>
    <p class="notice" role="status">{{ request.failure.value }}</p>
  </FieldNotice>
</template>

<style scoped>
.unsubscribe-button[aria-disabled='true'] {
  cursor: progress;
}

.notice {
  flex-basis: 100%;
  max-width: var(--measure-text);
  font-weight: var(--weight-strong);
}

.notice:empty {
  display: none;
}
</style>
