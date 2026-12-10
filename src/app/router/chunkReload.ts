import type { Router } from 'vue-router'

const STORAGE_KEY = 'apparenza:chunk-reload'

type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** Erro de import dinâmico: o arquivo da página não existe mais (deploy novo) ou a rede caiu. */
export function isChunkLoadError(error: unknown) {
  return (
    error instanceof Error &&
    /dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(error.message)
  )
}

/**
 * Depois de um deploy, uma aba aberta pode pedir uma página cujo arquivo já sumiu do servidor.
 * Recarrega uma vez no destino para buscar a versão nova; a marca na sessão evita recarregar em laço.
 */
export function reloadOnChunkError(
  router: Router,
  {
    reload = (path: string) => window.location.assign(path),
    storage = sessionStorage as KeyValueStorage,
  }: { reload?: (path: string) => void; storage?: KeyValueStorage } = {},
) {
  router.onError((error, to) => {
    if (!isChunkLoadError(error) || storage.getItem(STORAGE_KEY) === to.fullPath) return
    storage.setItem(STORAGE_KEY, to.fullPath)
    reload(to.fullPath)
  })
  router.afterEach((_to, _from, failure) => {
    if (!failure) storage.removeItem(STORAGE_KEY)
  })
}
