<script setup lang="ts">
import { PhArrowClockwise, PhWarningCircle } from '@phosphor-icons/vue'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'

defineProps<{ message: string }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <Alert
    variant="destructive"
    class="mb-6"
  >
    <PhWarningCircle aria-hidden="true" />
    <AlertTitle>{{ message }}</AlertTitle>
    <AlertDescription>
      <Button
        variant="outline"
        class="mt-2"
        @click="$emit('retry')"
      >
        <PhArrowClockwise aria-hidden="true" />
        Tentar de novo
      </Button>
    </AlertDescription>
  </Alert>
</template>
