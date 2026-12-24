<script setup lang="ts">
definePageMeta({ runsUnderHeader: true })

const route = useRoute()
const { t: translate } = useI18n()
useSeoMeta({ title: () => translate('confirmation.page_title'), robots: 'noindex' })
const token = computed(() => (typeof route.query.token === 'string' ? route.query.token : undefined))
</script>

<template>
  <HomeField>
    <NewsletterConfirmation :token="token" />
  </HomeField>
</template>
