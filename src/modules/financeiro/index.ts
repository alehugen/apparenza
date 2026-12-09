import { createDemoFinanceRepository } from './infrastructure/demoFinanceRepository'
import { createFinanceStore } from './presentation/stores/financeStore'

// shortcut: só existe a fonte de demonstração; troque pela integração com o sistema da farmácia quando ela existir.
const repository = createDemoFinanceRepository()

/** Os números são simulados: a tela precisa dizer isso (skill dataviz). */
export const isFinanceDemo = true

export const useFinanceStore = createFinanceStore(repository)

export { financeRoutes } from './presentation/routes'
