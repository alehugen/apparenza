/** Setor do laboratório (cápsulas, semissólidos...) e quantas fórmulas ele produz por dia útil. */
export interface Sector {
  id: string
  name: string
  dailyCapacity: number
}

/** Fórmulas produzidas por um setor num dia. */
export interface ProductionRecord {
  /** AAAA-MM-DD. */
  date: string
  sectorId: string
  formulas: number
}

export interface StockLot {
  lot: string
  /** Validade, AAAA-MM-DD. */
  expiry: string
  quantity: number
}

/** Insumo do laboratório: matéria-prima, embalagem ou cápsula vazia. */
export interface StockItem {
  code: string
  name: string
  /** Unidade de medida: un, g, mL. */
  unit: string
  category: string
  quantity: number
  /** Estoque mínimo definido pelo laboratório. */
  minimum: number
  /** Dias entre pedir e receber. */
  leadTimeDays: number
  /** Quanto o item consome por fórmula, em cada setor que o usa. */
  usage: { sectorId: string; perFormula: number }[]
  lots: StockLot[]
}
