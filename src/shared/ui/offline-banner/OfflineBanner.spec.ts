import { mount } from '@vue/test-utils'
import { ref } from 'vue'
import OfflineBanner from './OfflineBanner.vue'

const online = ref(true)
vi.mock('@/shared/composables/useOnline', () => ({ useOnline: () => online }))

describe('OfflineBanner', () => {
  it('fica escondido com conexão', () => {
    online.value = true
    expect(mount(OfflineBanner).text()).toBe('')
  })

  it('avisa quando está sem conexão', () => {
    online.value = false
    const wrapper = mount(OfflineBanner)

    expect(wrapper.get('[role="status"]').text()).toContain('Sem conexão')
  })
})
