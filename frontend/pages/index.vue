<script setup lang="ts">
definePageMeta({ runsUnderHeader: true })

const { t: translate } = useI18n()
useSeoMeta({ title: () => translate('home.page_title'), description: () => translate('opening.pitch') })
</script>

<template>
  <HomeField>
    <HomeOpening />
    <HomeWork />
    <OpenSourceRows />
    <HomeAlsoMade />
    <HomeAbout />
    <HomeContact />
    <HomeNewsletter />
  </HomeField>
</template>
