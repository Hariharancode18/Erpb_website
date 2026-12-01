import type { OrderItem } from '../types'

export interface Totals {
  subtotal: number
  taxTotal: number
  total: number
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100
}

export function lineBase(item: Pick<OrderItem, 'qty' | 'unitPrice'>): number {
  return round2(item.qty * item.unitPrice)
}

export function lineTax(item: Pick<OrderItem, 'qty' | 'unitPrice' | 'taxPct'>): number {
  return round2((item.qty * item.unitPrice * item.taxPct) / 100)
}

export function orderTotals(items: OrderItem[]): Totals {
  let subtotal = 0
  let taxTotal = 0
  for (const item of items) {
    subtotal += item.qty * item.unitPrice
    taxTotal += (item.qty * item.unitPrice * item.taxPct) / 100
  }
  return {
    subtotal: round2(subtotal),
    taxTotal: round2(taxTotal),
    total: round2(subtotal + taxTotal),
  }
}
