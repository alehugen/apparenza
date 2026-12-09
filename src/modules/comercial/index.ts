import { createDemoSalesRepository } from './infrastructure/demoSalesRepository'
import { createSalesStore } from './presentation/stores/salesStore'

// shortcut: só existe a fonte de demonstração; troque pela integração com o sistema da farmácia quando ela existir.
const repository = createDemoSalesRepository()

/** Os números são simulados: a tela precisa dizer isso (skill dataviz). */
export const isSalesDemo = true

export const useSalesStore = createSalesStore(repository)

export { salesRoutes } from './presentation/routes'
