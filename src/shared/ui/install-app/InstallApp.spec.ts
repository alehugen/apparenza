import { mount } from '@vue/test-utils'
import { ref } from 'vue'
import InstallApp from './InstallApp.vue'

const state = { canInstall: ref(false), isInstalled: ref(false), isIos: ref(false), install: vi.fn() }
vi.mock('@/shared/composables/usePwaInstall', () => ({ usePwaInstall: () => state }))

describe('InstallApp', () => {
  beforeEach(() => {
    state.canInstall.value = false
    state.isInstalled.value = false
    state.isIos.value = false
  })

  it('oferece o botão quando o navegador permite instalar', async () => {
    state.canInstall.value = true
    const wrapper = mount(InstallApp)

    await wrapper.get('button').trigger('click')

    expect(state.install).toHaveBeenCalled()
  })

  it('no iOS mostra como adicionar à tela de início', () => {
    state.isIos.value = true

    expect(mount(InstallApp).text()).toContain('Adicionar à Tela de Início')
  })

  it('já instalado, avisa e não oferece instalar', () => {
    state.isInstalled.value = true
    const wrapper = mount(InstallApp)

    expect(wrapper.find('button').exists()).toBe(false)
    expect(wrapper.text()).toContain('instalado')
  })

  it('sem suporte, explica como instalar pelo navegador', () => {
    const wrapper = mount(InstallApp)

    expect(wrapper.find('button').exists()).toBe(false)
    expect(wrapper.text()).toContain('menu do navegador')
  })
})
