import type { Ref } from 'vue'
import { useOnline as useVueUseOnline } from '@vueuse/core'

let online: Readonly<Ref<boolean>> | undefined

/** Estado da conexão, compartilhado pelo app inteiro. */
export function useOnline() {
  online ??= useVueUseOnline()
  return online
}
