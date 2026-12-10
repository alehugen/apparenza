import {
  capitalize,
  formatCurrency,
  formatDate,
  formatInteger,
  formatLongDate,
  formatMonth,
  formatPreviousMonth,
  formatShortDay,
  plural,
  formatMultiplier,
  formatPercent,
  formatSignedPercent,
} from './format'

// Intl usa espaço não separável entre "R$" e o número.
const clean = (value: string) => value.replace(/ /g, ' ')

describe('format', () => {
  it('formata moeda em reais', () => {
    expect(clean(formatCurrency(661158))).toBe('R$ 661.158,00')
    expect(clean(formatCurrency(235.7))).toBe('R$ 235,70')
  })

  it('formata moeda compacta para eixos e destaques', () => {
    expect(clean(formatCurrency(661158, { compact: true }))).toBe('R$ 661 mil')
    expect(clean(formatCurrency(1_250_000, { compact: true }))).toBe('R$ 1,25 mi')
    expect(clean(formatCurrency(950, { compact: true }))).toBe('R$ 950')
  })

  it('formata inteiros com separador de milhar', () => {
    expect(formatInteger(4804)).toBe('4.804')
  })

  it('formata percentuais a partir de razões', () => {
    expect(formatPercent(0.2339)).toBe('23,4%')
    expect(formatPercent(0.8535, 0)).toBe('85%')
  })

  it('formata variação com sinal', () => {
    expect(formatSignedPercent(0.042)).toBe('+4,2%')
    expect(formatSignedPercent(-0.1)).toBe('−10,0%')
    expect(formatSignedPercent(0)).toBe('0,0%')
  })

  it('formata o mês por extenso, com ou sem o ano', () => {
    expect(formatMonth({ year: 2026, month: 11 })).toBe('novembro')
    expect(formatMonth({ year: 2026, month: 11 }, { withYear: true })).toBe('Novembro de 2026')
  })

  it('formata datas AAAA-MM-DD por extenso, sem virar o dia pelo fuso', () => {
    expect(formatLongDate('2026-11-03')).toBe('terça-feira, 3 de novembro')
  })

  it('formata markup como multiplicador', () => {
    expect(formatMultiplier(4.1006)).toBe('4,10×')
  })

  it('formata data curta, por dia e mês, e o mês anterior', () => {
    expect(formatDate('2026-12-09')).toBe('09/12/2026')
    expect(formatShortDay('2026-11-09')).toBe('9 de nov.')
    expect(formatPreviousMonth({ year: 2026, month: 1 })).toBe('dezembro')
  })

  it('concorda o plural com a quantidade', () => {
    expect(plural(1, 'parcela', 'parcelas')).toBe('1 parcela')
    expect(plural(1200, 'parcela', 'parcelas')).toBe('1.200 parcelas')
    expect(plural(0, 'parcela', 'parcelas')).toBe('0 parcelas')
  })

  it('põe a primeira letra em maiúscula', () => {
    expect(capitalize('terça-feira, 3 de novembro')).toBe('Terça-feira, 3 de novembro')
  })
})
