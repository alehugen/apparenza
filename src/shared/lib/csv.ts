export type CsvCell = string | number

function cell(value: CsvCell) {
  if (typeof value === 'number') return value.toLocaleString('pt-BR', { useGrouping: false, maximumFractionDigits: 2 })
  // Texto começando com = + - @ vira fórmula no Excel (CSV injection): prefixa com apóstrofo.
  const text = /^[=+\-@]/.test(value) ? `'${value}` : value
  return /[;"\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** CSV no formato do Excel em português: `;` entre colunas, vírgula decimal e BOM UTF-8 para os acentos. */
export function toCsv(rows: CsvCell[][]) {
  return '﻿' + rows.map((row) => row.map(cell).join(';')).join('\r\n')
}

export function downloadCsv(filename: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  // O Safari pode cancelar o download se o endereço for revogado logo após o clique.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
