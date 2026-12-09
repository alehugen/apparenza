import { mount } from '@vue/test-utils'
import { ref } from 'vue'
import PwaUpdatePrompt from './PwaUpdatePrompt.vue'

const needRefresh = ref(false)
const update = vi.fn()
const dismiss = vi.fn(() => {
  needRefresh.value = false
})
vi.mock('@/shared/composables/usePwaUpdate', () => ({ usePwaUpdate: () => ({ needRefresh, update, dismiss }) }))

describe('PwaUpdatePrompt', () => {
  beforeEach(() => {
    needRefresh.value = false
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
})
