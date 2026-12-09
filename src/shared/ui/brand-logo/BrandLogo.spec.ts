import { mount } from '@vue/test-utils'
import BrandLogo from './BrandLogo.vue'

describe('BrandLogo', () => {
  it('desenha o símbolo como SVG inline na cor do texto', () => {
    const svg = mount(BrandLogo, { props: { variant: 'mark' } }).get('svg')

    expect(svg.attributes('fill')).toBe('currentColor')
    expect(svg.findAll('path').length).toBeGreaterThan(0)
    expect(svg.attributes('aria-label')).toBe('Apparenza Farmácia de Manipulação')
  })

  it('desenha o logo completo alinhado à esquerda por padrão', () => {
    const logo = mount(BrandLogo).get('[role="img"]')

    expect(logo.element.tagName).toBe('SPAN')
    expect(logo.attributes('style')).toContain('mask-position: left center')
  })

  it('pode centralizar o logo completo', () => {
    const logo = mount(BrandLogo, { props: { align: 'center' } }).get('[role="img"]')

    expect(logo.attributes('style')).toContain('mask-position: center')
  })
})
