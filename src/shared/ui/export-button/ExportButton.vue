<script setup lang="ts">
import { PhDownloadSimple, PhFilePdf, PhSpinnerGap, PhWarningCircle } from '@phosphor-icons/vue'
import { computed, ref } from 'vue'
import { Button } from '@/shared/ui/button'

// Duas raízes (botão + aviso para leitor de tela): atributos como data-test e title vão para o botão.
defineOptions({ inheritAttrs: false })

const props = defineProps<{
  format: 'pdf' | 'csv'
  /** Gera e baixa o arquivo. Se rejeitar, o botão avisa e oferece tentar de novo. */
  action: () => unknown
  disabled?: boolean
}>()

const state = ref<'idle' | 'busy' | 'failed'>('idle')
const name = computed(() => props.format.toUpperCase())
const icon = computed(() => {
  if (state.value === 'busy') return PhSpinnerGap
  if (state.value === 'failed') return PhWarningCircle
  return props.format === 'pdf' ? PhFilePdf : PhDownloadSimple
})
const label = computed(() => {
  if (state.value === 'busy') return `Gerando ${name.value}…`
  return state.value === 'failed' ? 'Tentar de novo' : `Exportar ${name.value}`
})

async function run() {
  state.value = 'busy'
  try {
    await props.action()
    state.value = 'idle'
  } catch {
    // Ex.: o jsPDF não carregou porque a conexão caiu.
    state.value = 'failed'
  }
}
</script>

<template>
  <Button
    v-bind="$attrs"
    variant="outline"
    :disabled="disabled || state === 'busy'"
    :class="state === 'failed' && 'border-destructive/50 text-destructive'"
    @click="run"
  >
    <component
      :is="icon"
      :class="state === 'busy' && 'animate-spin'"
      aria-hidden="true"
    />
    {{ label }}
  </Button>
  <span
    v-if="state === 'failed'"
    role="alert"
    class="sr-only"
  >Não foi possível gerar o {{ name }}. Verifique a conexão e tente de novo.</span>
</template>
