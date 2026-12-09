<script setup lang="ts">
import { useRoute } from 'vue-router'
import { PwaUpdatePrompt } from '@/shared/ui/pwa-update-prompt'
import AppLayout from './layouts/AppLayout.vue'

const route = useRoute()
</script>

<template>
  <RouterView v-if="route.meta.layout === 'blank'" />
  <AppLayout v-else>
    <RouterView />
  </AppLayout>
  <PwaUpdatePrompt />
</template>
