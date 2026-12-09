<script setup lang="ts">
import { PhCheckCircle, PhDownloadSimple, PhExport } from '@phosphor-icons/vue'
import { usePwaInstall } from '@/shared/composables/usePwaInstall'
import { Button } from '@/shared/ui/button'

const { canInstall, isInstalled, isIos, install } = usePwaInstall()
</script>

<template>
  <p
    v-if="isInstalled"
    class="flex items-center gap-2 text-sm text-muted-foreground"
  >
    <PhCheckCircle
      class="size-5 text-success"
      weight="fill"
      aria-hidden="true"
    />
    O app já está instalado neste aparelho.
  </p>
  <Button
    v-else-if="canInstall"
    @click="install"
  >
    <PhDownloadSimple aria-hidden="true" />
    Instalar app
  </Button>
  <p
    v-else-if="isIos"
    class="text-sm text-muted-foreground"
  >
    No iPhone ou iPad, toque em
    <PhExport
      class="inline size-4 align-text-bottom"
      aria-label="Compartilhar"
    />
    Compartilhar e depois em Adicionar à Tela de Início.
  </p>
  <p
    v-else
    class="text-sm text-muted-foreground"
  >
    Para instalar, abra o menu do navegador e escolha instalar o app ou adicionar à tela inicial.
  </p>
</template>
