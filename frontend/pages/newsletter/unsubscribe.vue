<script setup lang="ts">
definePageMeta({ runsUnderHeader: true })

const route = useRoute()
const { t: translate } = useI18n()
useSeoMeta({ title: () => translate('unsubscribe.page_title'), robots: 'noindex' })
const queryText = (name: string) => (typeof route.query[name] === 'string' ? route.query[name] : undefined)
</script>

<template>
  <HomeField>
    <NewsletterUnsubscribe :subscriber="queryText('subscriber')" :signature="queryText('signature')" />
  </HomeField>
</template>
