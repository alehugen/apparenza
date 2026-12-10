import type { Ref } from 'vue'
import { useOnline as useVueUseOnline } from '@vueuse/core'
import { effectScope } from 'vue'

let online: Readonly<Ref<boolean>> | undefined
// Escopo destacado: os listeners não podem morrer com o primeiro componente que chamou.
const scope = effectScope(true)

/** Estado da conexão, compartilhado pelo app inteiro. */
export function useOnline() {
  online ??= scope.run(() => useVueUseOnline())!
  return online
}

// No desenvolvimento, o HMR recarrega este módulo: remove os listeners da instância antiga.
import.meta.hot?.dispose(() => scope.stop())
