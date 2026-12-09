/** Item vendido: uma fórmula manipulada ou um produto acabado dentro de uma venda. */
export interface SaleItem {
  saleId: number
  /** Data da venda, AAAA-MM-DD. */
  date: string
  /** Canal de origem: Balcão, WhatsApp, E-commerce... */
  channel: string
  kind: 'formula' | 'acabado'
  /** Custo de matéria-prima. */
  cost: number
  /** Custo fixo rateado do item (no sistema atual, R$ 73 por fórmula). */
  fixedCost: number
  /** Custos adicionais do item, como o sistema os informa. */
  additional: number
  /** Valor de venda. */
  price: number
}
