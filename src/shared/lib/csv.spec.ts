import { downloadCsv, toCsv } from './csv'

describe('toCsv', () => {
  it('usa ponto e vírgula, vírgula decimal e BOM, como o Excel em português espera', () => {
    const csv = toCsv([
      ['Vendedor', 'Faturamento'],
      ['Ana', 1234.5],
    ])

    expect(csv).toBe('﻿Vendedor;Faturamento\r\nAna;1234,5')
  })

  it('protege campos com separador, aspas e quebra de linha', () => {
    expect(toCsv([['a;b', 'diz "oi"', 'linha\nnova']])).toBe('﻿"a;b";"diz ""oi""";"linha\nnova"')
  })

  it('neutraliza fórmulas para o Excel não executar o conteúdo', () => {
    expect(toCsv([['=1+1', '+cmd', '-2', '@x']])).toBe("﻿'=1+1;'+cmd;'-2;'@x")
  })

  it('não confunde número negativo com fórmula', () => {
    expect(toCsv([[-2]])).toBe('﻿-2')
  })
})

describe('downloadCsv', () => {
  it('baixa o arquivo com o nome e o tipo certos', () => {
    const createObjectURL = vi.fn(() => 'blob:csv')
    const revokeObjectURL = vi.fn()
    Object.assign(URL, { createObjectURL, revokeObjectURL })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    vi.useFakeTimers()
    downloadCsv('vendedores-2026-11.csv', 'conteúdo')
    expect(revokeObjectURL).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1000)
    vi.useRealTimers()

    const blob = (createObjectURL.mock.calls[0] as unknown as [Blob])[0]
    expect(blob.type).toBe('text/csv;charset=utf-8')
    expect(click).toHaveBeenCalled()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:csv')
  })
})
