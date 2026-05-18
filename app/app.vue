<script setup lang="ts">
useHead({
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' }
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' }
  ],
  htmlAttrs: {
    lang: 'en'
  }
})

const title = 'Scheduler'
const description = 'Employee self-scheduling application'

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
})

const { seed } = useSeedData()
seed()
</script>

<template>
  <UApp>
    <NuxtPage />
  </UApp>
</template>
