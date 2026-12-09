<script setup lang="ts">
import { PageHeader } from '@/shared/ui/page-header'
</script>

<template>
  <div class="mx-auto max-w-2xl">
    <PageHeader
      title="Página não encontrada"
      description="O endereço pode ter mudado ou não existir mais. Volte ao início para continuar."
      :back="{ name: 'home' }"
    />
  </div>
</template>
