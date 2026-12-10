import { mount } from '@vue/test-utils'
import FilterSelect from './FilterSelect.vue'

describe('FilterSelect', () => {
  it('mostra a opção "todos" quando não há filtro', () => {
    const wrapper = mount(FilterSelect, {
      props: { modelValue: null, options: ['Biolife', 'Batel'], allLabel: 'Todas as filiais', label: 'Filial' },
    })

    expect(wrapper.get('[aria-label="Filial"]').text()).toContain('Todas as filiais')
  })

  it('mostra o rótulo da opção escolhida e aceita opções com valor e rótulo', () => {
    const wrapper = mount(FilterSelect, {
      props: {
        modelValue: '124',
        options: [{ value: '124', label: 'Fernanda Lima' }],
        allLabel: 'Todos os vendedores',
        label: 'Vendedor',
      },
    })

    expect(wrapper.get('[aria-label="Vendedor"]').text()).toContain('Fernanda Lima')
  })
})
