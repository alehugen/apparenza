import { mount } from '@vue/test-utils'
import DataTable from './DataTable.vue'

describe('DataTable', () => {
  it('desenha cabeçalho e linhas, com números alinhados à direita', () => {
    const wrapper = mount(DataTable, {
      props: { head: ['Canal', 'Valor'], align: ['left', 'right'], body: [['WhatsApp', 'R$ 10'], ['Balcão', 'R$ 5']] },
    })

    expect(wrapper.findAll('th').map((th) => th.text())).toEqual(['Canal', 'Valor'])
    expect(wrapper.findAll('tbody tr').map((tr) => tr.text())).toEqual(['WhatsAppR$ 10', 'BalcãoR$ 5'])
    expect(wrapper.findAll('th')[1]!.classes()).toContain('text-right')
    expect(wrapper.findAll('tbody td')[1]!.classes()).toContain('text-right')
  })
})
