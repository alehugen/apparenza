import type { Payable } from './payable'
import {
  agendaByDate,
  amountByAccount,
  amountBySupplier,
  amountByWeek,
  dueStatus,
  filterPayables,
  inWindow,
  summarizePayables,
} from './paymentSchedule'

const today = '2026-12-09'
const payable = (overrides: Partial<Payable>): Payable => ({
  id: '1',
  branch: 'Biolife',
  supplier: 'Alfa',
  account: 'Matéria-prima',
  invoice: '100',
  installment: 1,
  dueDate: today,
  amount: 100,
  ...overrides,
})

const payables: Payable[] = [
  payable({ id: 'a', dueDate: '2026-12-01', amount: 50 }),
  payable({ id: 'b', dueDate: today, amount: 100 }),
  payable({ id: 'c', dueDate: '2026-12-15', amount: 200, supplier: 'Beta' }),
  payable({ id: 'd', dueDate: '2027-01-05', amount: 400, account: 'Impostos', branch: 'Batel' }),
]

describe('dueStatus', () => {
  it('classifica a parcela pela data de hoje', () => {
    expect(dueStatus(payables[0]!, today)).toBe('overdue')
    expect(dueStatus(payables[1]!, today)).toBe('today')
    expect(dueStatus(payables[2]!, today)).toBe('upcoming')
  })
})

describe('inWindow', () => {
  it('separa vencidas, próximos 7 e 30 dias e tudo em aberto', () => {
    const ids = (window: Parameters<typeof inWindow>[1]) => payables.filter((p) => inWindow(p, window, today)).map((p) => p.id)

    expect(ids('overdue')).toEqual(['a'])
    // O dia 15 é hoje + 6: ainda está nos próximos 7 dias.
    expect(ids('next7')).toEqual(['b', 'c'])
    expect(ids('next30')).toEqual(['b', 'c', 'd'])
    expect(ids('all')).toEqual(['a', 'b', 'c', 'd'])
  })
})

describe('summarizePayables', () => {
  it('soma o aberto, o vencido, o de hoje e as próximas janelas', () => {
    expect(summarizePayables(payables, today)).toEqual({
      open: { count: 4, amount: 750 },
      overdue: { count: 1, amount: 50 },
      dueToday: { count: 1, amount: 100 },
      next7: { count: 2, amount: 300 },
      next30: { count: 3, amount: 700 },
    })
  })
})

describe('agendaByDate', () => {
  it('agrupa por vencimento, em ordem, com o total do dia', () => {
    const agenda = agendaByDate([payables[2]!, payables[1]!, payable({ id: 'e', dueDate: today, amount: 25, supplier: 'Aa' })])

    expect(agenda.map((day) => [day.date, day.total, day.items.map((p) => p.id)])).toEqual([
      [today, 125, ['e', 'b']],
      ['2026-12-15', 200, ['c']],
    ])
  })
})

describe('amountByAccount', () => {
  it('soma por conta, da maior para a menor, com a fatia', () => {
    expect(amountByAccount(payables)).toEqual([
      { label: 'Impostos', amount: 400, count: 1, share: 400 / 750 },
      { label: 'Matéria-prima', amount: 350, count: 3, share: 350 / 750 },
    ])
  })
})

describe('amountBySupplier', () => {
  it('mostra os maiores fornecedores e junta o resto em "Outros"', () => {
    const many = Array.from({ length: 5 }, (_, index) => payable({ id: String(index), supplier: `F${index}`, amount: 100 - index }))

    const rows = amountBySupplier(many, 3)

    expect(rows.map((row) => [row.label, row.amount])).toEqual([
      ['F0', 100],
      ['F1', 99],
      ['F2', 98],
      ['Outros fornecedores (2)', 193],
    ])
  })
})

describe('amountByWeek', () => {
  it('soma o que vence em cada semana a partir da atual, sem as vencidas', () => {
    const weeks = amountByWeek(payables, today, 5)

    expect(weeks.map((week) => [week.start, week.amount])).toEqual([
      ['2026-12-07', 100],
      ['2026-12-14', 200],
      ['2026-12-21', 0],
      ['2026-12-28', 0],
      ['2027-01-04', 400],
    ])
  })
})

describe('filterPayables', () => {
  it('filtra por filial e conta; sem filtro, devolve tudo', () => {
    expect(filterPayables(payables, { branch: 'Batel', account: null }).map((p) => p.id)).toEqual(['d'])
    expect(filterPayables(payables, { branch: null, account: 'Matéria-prima' })).toHaveLength(3)
    expect(filterPayables(payables, { branch: null, account: null })).toHaveLength(4)
  })
})
