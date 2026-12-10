import { createPinia, type StoreGeneric } from 'pinia'

/**
 * Pinia do app com um jeito de descartar as stores de dados (tudo menos a de autenticação).
 * Usado quando o usuário muda: os dados de um usuário não podem aparecer para o próximo.
 */
export function createAppPinia() {
  const pinia = createPinia()
  const dataStores = new Set<StoreGeneric>()
  pinia.use(({ store }) => {
    if (store.$id !== 'auth') dataStores.add(store)
  })

  function resetDataStores() {
    for (const store of dataStores) {
      // $dispose para os efeitos da store; apagar o estado faz a próxima chamada criar uma store nova.
      store.$dispose()
      delete pinia.state.value[store.$id]
    }
    dataStores.clear()
  }

  return { pinia, resetDataStores }
}
