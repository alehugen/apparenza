import { defineStore } from 'pinia'
import { createApp, ref } from 'vue'
import { createAppPinia } from './pinia'

const useAuth = defineStore('auth', () => ({ user: ref<string | null>('ana') }))
const useData = defineStore('data', () => ({ rows: ref<string[]>([]) }))

describe('createAppPinia', () => {
  it('descarta as stores de dados e mantém a de autenticação', () => {
    const { pinia, resetDataStores } = createAppPinia()
    // O Pinia só ativa plugins depois de instalado num app.
    createApp({}).use(pinia)
    const data = useData(pinia)
    data.rows = ['do usuário anterior']
    useAuth(pinia)

    resetDataStores()

    expect(useData(pinia).rows).toEqual([])
    expect(useData(pinia)).not.toBe(data)
    expect(useAuth(pinia).user).toBe('ana')
  })
})
