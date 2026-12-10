import { createMemoryHistory, createRouter } from 'vue-router'
import { isChunkLoadError, reloadOnChunkError } from './chunkReload'

const Blank = { render: () => null }

function setup(fail: () => boolean) {
  const lazyFailing = () =>
    fail() ? Promise.reject(new TypeError('Failed to fetch dynamically imported module: /assets/x.js')) : Promise.resolve(Blank)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: Blank },
      { path: '/financeiro', component: lazyFailing },
      { path: '/comercial', component: () => Promise.resolve(Blank) },
    ],
  })
  const reload = vi.fn()
  const storage = new Map<string, string>()
  reloadOnChunkError(router, {
    reload,
    storage: { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: (key) => storage.delete(key) },
  })
  return { router, reload, storage }
}

describe('reloadOnChunkError', () => {
  it('reconhece erro de chunk que sumiu do servidor', () => {
    expect(isChunkLoadError(new TypeError('Failed to fetch dynamically imported module: /a.js'))).toBe(true)
    expect(isChunkLoadError(new Error('Importing a module script failed.'))).toBe(true)
    expect(isChunkLoadError(new Error('outro erro'))).toBe(false)
  })

  it('recarrega a página no destino uma única vez, sem entrar em laço', async () => {
    const { router, reload } = setup(() => true)
    await router.push('/')

    await router.push('/financeiro').catch(() => {})
    await router.push('/financeiro').catch(() => {})

    expect(reload).toHaveBeenCalledTimes(1)
    expect(reload).toHaveBeenCalledWith('/financeiro')
  })

  it('libera nova tentativa depois de uma navegação bem-sucedida', async () => {
    const { router, reload } = setup(() => true)
    await router.push('/')
    await router.push('/financeiro').catch(() => {})

    // Uma navegação que dá certo limpa a marca (o router guarda em cache as páginas que carregaram).
    await router.push('/comercial')
    await router.push('/financeiro').catch(() => {})

    expect(reload).toHaveBeenCalledTimes(2)
  })
})
