<script setup lang="ts">
import { PhFlask } from '@phosphor-icons/vue'
import { Badge } from '@/shared/ui/badge'
</script>

<template>
  <!-- Dados simulados sempre avisados na tela (skill dataviz). -->
  <Badge
    variant="secondary"
    class="h-8 gap-1.5 rounded-full px-3"
  >
    <PhFlask aria-hidden="true" />
    Dados de demonstração
  </Badge>
</template>
