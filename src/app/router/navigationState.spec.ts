import { createMemoryHistory, createRouter } from 'vue-router'
import { navigationPending, trackNavigation } from './navigationState'

const Blank = { render: () => null }

function setup() {
  let finishSlow = () => {}
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: Blank },
      { path: '/rapida', component: Blank },
      {
        path: '/lenta',
        component: () =>
          new Promise((resolve) => {
            finishSlow = () => resolve(Blank)
          }),
      },
    ],
  })
  trackNavigation(router)
  return { router, finishSlow: () => finishSlow() }
}

describe('navigationPending', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('não aparece na primeira navegação, que fica com a tela de carregamento', async () => {
    const { router } = setup()
    const first = router.push('/lenta')

    await vi.advanceTimersByTimeAsync(500)

    expect(navigationPending.value).toBe(false)
    void first
  })

  it('aparece quando a navegação demora e some quando termina', async () => {
    const { router, finishSlow } = setup()
    await router.push('/')

    const navigation = router.push('/lenta')
    await vi.advanceTimersByTimeAsync(100)
    expect(navigationPending.value).toBe(false)

    await vi.advanceTimersByTimeAsync(100)
    expect(navigationPending.value).toBe(true)

    finishSlow()
    await navigation
    expect(navigationPending.value).toBe(false)
  })

  it('navegação rápida não pisca o skeleton', async () => {
    const { router } = setup()
    await router.push('/')

    await router.push('/rapida')
    await vi.advanceTimersByTimeAsync(500)

    expect(navigationPending.value).toBe(false)
  })
})
