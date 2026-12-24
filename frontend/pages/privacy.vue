<script setup lang="ts">
const { t: translate } = useI18n()
useSeoMeta({ title: () => translate('privacy.page_title'), description: () => translate('privacy.lead') })
</script>

<template>
  <PrivacyStatement />
</template>
