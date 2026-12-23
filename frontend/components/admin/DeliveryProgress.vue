<script setup lang="ts">
import type { DeliveryCounts, Email } from '~/types/email'

// Where a sent email stands: the count per delivery status, read again while mails are waiting.
const props = defineProps<{ emailId: number, initialCounts: DeliveryCounts }>()

const refreshEvery = 5000
const { api } = useApi()
const counts = ref(props.initialCounts)
const retrying = ref(false)
const errorMessage = ref('')
let timer: ReturnType<typeof setTimeout> | undefined

const underWay = computed(() => counts.value.pending + counts.value.sending > 0)
const rows = computed(() => [
  { key: 'accepted', label: 'Accepted by the mail server', count: counts.value.accepted, note: 'Not proof that it reached the inbox.' },
  { key: 'pending', label: 'Waiting', count: counts.value.pending + counts.value.sending, note: 'Goes out in batches, every minute.' },
  { key: 'failed', label: 'Refused', count: counts.value.failed, note: 'The mail server said no. Safe to send again.' },
  { key: 'uncertain', label: 'Uncertain', count: counts.value.uncertain, note: 'The connection broke halfway. May have arrived, so not sent again.' },
  { key: 'skipped', label: 'Skipped', count: counts.value.skipped, note: 'Unsubscribed before their turn.' },
])

async function read(path: string, method: 'GET' | 'POST') {
  errorMessage.value = ''
  try {
    const email = await api<Email>(path, { method })
    if (email.deliveries) counts.value = email.deliveries
  }
  catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Could not read the delivery.'
  }
}

function readLater() {
  clearTimeout(timer)
  timer = setTimeout(async () => {
    if (underWay.value) await read(`/admin/emails/${props.emailId}`, 'GET')
    readLater()
  }, refreshEvery)
}

async function retryFailed() {
  retrying.value = true
  await read(`/admin/emails/${props.emailId}/retry-failed`, 'POST')
  retrying.value = false
}

onMounted(readLater)
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <section class="rounded-md border border-slate-200 bg-white p-4" aria-labelledby="delivery-title">
    <h2 id="delivery-title" class="mb-3 text-sm font-medium uppercase tracking-wide text-slate-500">
      Delivery
    </h2>
    <dl class="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <div v-for="row in rows" :key="row.key" :data-delivery="row.key">
        <dt class="text-sm text-slate-700">
          {{ row.label }}
        </dt>
        <dd class="text-2xl font-semibold text-slate-900">
          {{ row.count }}
        </dd>
        <dd class="text-xs text-slate-500">
          {{ row.note }}
        </dd>
      </div>
    </dl>
    <button
      v-if="counts.failed > 0"
      type="button"
      :disabled="retrying"
      class="mt-4 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
      @click="retryFailed"
    >
      {{ retrying ? 'Queueing…' : 'Send the refused mails again' }}
    </button>
    <p v-if="errorMessage" role="alert" class="mt-3 text-sm text-red-700">
      {{ errorMessage }}
    </p>
  </section>
</template>
