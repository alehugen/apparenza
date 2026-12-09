import type { Ref } from 'vue'
import { useOnline as useVueUseOnline } from '@vueuse/core'
import { effectScope } from 'vue'

let online: Readonly<Ref<boolean>> | undefined

/** Estado da conexão, compartilhado pelo app inteiro. */
export function useOnline() {
  // Escopo destacado: os listeners não podem morrer com o primeiro componente que chamou.
  online ??= effectScope(true).run(() => useVueUseOnline())!
  return online
}
