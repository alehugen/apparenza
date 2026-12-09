import { addDays, daysBetween, startOfWeek, toDateKey } from './date'

describe('date', () => {
  it('converte uma data local em AAAA-MM-DD', () => {
    expect(toDateKey(new Date(2026, 11, 9, 23, 30))).toBe('2026-12-09')
  })

  it('soma e subtrai dias atravessando mês e ano', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('conta os dias entre duas datas', () => {
    expect(daysBetween('2026-12-01', '2026-12-09')).toBe(8)
    expect(daysBetween('2026-12-09', '2026-12-01')).toBe(-8)
  })

  it('acha a segunda-feira da semana', () => {
    expect(startOfWeek('2026-12-09')).toBe('2026-12-07')
    expect(startOfWeek('2026-12-13')).toBe('2026-12-07')
    expect(startOfWeek('2026-12-07')).toBe('2026-12-07')
  })
})
