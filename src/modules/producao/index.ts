import { createDemoProductionRepository } from './infrastructure/demoProductionRepository'
import { createLabStore } from './presentation/stores/labStore'
import { createStockStore } from './presentation/stores/stockStore'

// shortcut: só existe a fonte de demonstração; troque pela integração com o sistema da farmácia quando ela existir.
const repository = createDemoProductionRepository()

/** Os números são simulados: a tela precisa dizer isso (skill dataviz). */
export const isProductionDemo = true

export const useStockStore = createStockStore(repository)
export const useLabStore = createLabStore(repository)

export { productionRoutes } from './presentation/routes'
