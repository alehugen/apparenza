import { err, ok } from '@/shared/domain/result'
import { usePeriodResource, useResource } from './useResource'

describe('useResource', () => {
  it('carrega e guarda o dado', async () => {
    const resource = useResource(async (value: number) => ok(value * 2), 'Falhou.')

    await resource.load(21)

    expect(resource.data.value).toBe(42)
    expect(resource.status.value).toBe('ready')
  })

  it('mostra a mensagem quando a fonte falha ou a promessa rejeita', async () => {
    const failing = useResource(async () => err('unavailable'), 'Falhou.')
    const throwing = useResource(async () => Promise.reject(new Error('rede')), 'Falhou.')

    await Promise.all([failing.load(), throwing.load()])

    expect(failing.error.value).toBe('Falhou.')
    expect(throwing.status.value).toBe('error')
  })

  it('mantém o dado anterior enquanto recarrega', async () => {
    let finish: () => void = () => {}
    const fetch = vi.fn(async (value: number) => ok(value))
    const resource = useResource(fetch, 'Falhou.')
    await resource.load(1)

    fetch.mockImplementationOnce(() => new Promise((resolve) => (finish = () => resolve(ok(2)))))
    const reloading = resource.load(2)

    expect(resource.refreshing.value).toBe(true)
    expect(resource.data.value).toBe(1)
    finish()
    await reloading
    expect(resource.refreshing.value).toBe(false)
  })

  it('descarta a resposta de um pedido que já foi substituído', async () => {
    let finishSlow: () => void = () => {}
    const fetch = vi.fn((value: number) =>
      value === 1 ? new Promise<ReturnType<typeof ok<number>>>((resolve) => (finishSlow = () => resolve(ok(1)))) : Promise.resolve(ok(value)),
    )
    const resource = useResource(fetch, 'Falhou.')

    const slow = resource.load(1)
    await resource.load(2)
    finishSlow()
    await slow

    expect(resource.data.value).toBe(2)
  })
})

describe('usePeriodResource', () => {
  const today = () => new Date(2026, 11, 9)

  it('começa no mês atual e não avança além dele', async () => {
    const fetch = vi.fn(async ({ month }: { month: number }) => ok(month))
    const resource = usePeriodResource(fetch, { today, errorMessage: 'Falhou.' })

    await resource.load()
    expect(resource.data.value).toBe(12)
    expect(resource.canGoNext.value).toBe(false)

    await resource.goToNext()
    expect(fetch).toHaveBeenCalledTimes(1)

    await resource.goToPrevious()
    expect(resource.period.value).toEqual({ year: 2026, month: 11 })
    expect(resource.data.value).toBe(11)
    expect(resource.canGoNext.value).toBe(true)
  })
})
