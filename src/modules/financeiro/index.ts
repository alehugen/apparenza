import { createDemoFinanceRepository } from './infrastructure/demoFinanceRepository'
import { createDemoPayablesRepository } from './infrastructure/demoPayablesRepository'
import { createFinanceStore } from './presentation/stores/financeStore'
import { createPayablesStore } from './presentation/stores/payablesStore'

// shortcut: só existe a fonte de demonstração; troque pela integração com o sistema da farmácia quando ela existir.
const repository = createDemoFinanceRepository()

/** Os números são simulados: a tela precisa dizer isso (skill dataviz). */
export const isFinanceDemo = true

export const useFinanceStore = createFinanceStore(repository)
export const usePayablesStore = createPayablesStore(createDemoPayablesRepository())

export { financeRoutes } from './presentation/routes'
