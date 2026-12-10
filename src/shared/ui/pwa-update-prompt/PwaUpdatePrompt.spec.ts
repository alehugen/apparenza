import { mount } from '@vue/test-utils'
import { ref } from 'vue'
import PwaUpdatePrompt from './PwaUpdatePrompt.vue'

const needRefresh = ref(false)
const updating = ref(false)
const update = vi.fn()
const dismiss = vi.fn(() => {
  needRefresh.value = false
})
vi.mock('@/shared/composables/usePwaUpdate', () => ({ usePwaUpdate: () => ({ needRefresh, updating, update, dismiss }) }))

describe('PwaUpdatePrompt', () => {
  beforeEach(() => {
    needRefresh.value = false
    updating.value = false
    update.mockClear()
  })

  it('não aparece sem versão nova', () => {
    expect(mount(PwaUpdatePrompt).find('[role="status"]').exists()).toBe(false)
  })

  it('avisa da versão nova e atualiza ao clicar', async () => {
    needRefresh.value = true
    const wrapper = mount(PwaUpdatePrompt)

    expect(wrapper.get('[role="status"]').text()).toContain('Nova versão disponível')
    await wrapper.get('[data-test="update"]').trigger('click')

    expect(update).toHaveBeenCalled()
  })

  it('pode ser deixado para depois', async () => {
    needRefresh.value = true
    const wrapper = mount(PwaUpdatePrompt)

    await wrapper.get('[data-test="dismiss"]').trigger('click')

    expect(wrapper.find('[role="status"]').exists()).toBe(false)
    expect(update).not.toHaveBeenCalled()
  })

  it('mostra que está atualizando e bloqueia novos cliques', async () => {
    needRefresh.value = true
    updating.value = true
    const wrapper = mount(PwaUpdatePrompt)
    const button = wrapper.get('[data-test="update"]')

    expect(button.text()).toContain('Atualizando')
    expect(button.attributes('disabled')).toBeDefined()
  })
})
