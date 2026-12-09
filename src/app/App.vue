<script setup lang="ts">
import { useRoute } from 'vue-router'
import { PwaUpdatePrompt } from '@/shared/ui/pwa-update-prompt'
import AppLayout from './layouts/AppLayout.vue'

const route = useRoute()
</script>

<template>
  <!-- Troca de layout (login <-> app) e de página com a transição `page` do design system. -->
  <Transition
    name="page"
    mode="out-in"
  >
    <RouterView v-if="route.meta.layout === 'blank'" />
    <AppLayout v-else>
      <RouterView v-slot="{ Component, route: current }">
        <Transition
          name="page"
          mode="out-in"
        >
          <component
            :is="Component"
            :key="current.path"
          />
        </Transition>
      </RouterView>
    </AppLayout>
  </Transition>
  <PwaUpdatePrompt />
</template>
