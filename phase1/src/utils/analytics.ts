import type { DemoState, OrderItem } from '../types'
import { monthBuckets, monthKey } from '../utils/format'
import { orderTotals } from '../utils/calc'

export function monthlySeries(state: DemoState, months = 6) {
  const buckets = monthBuckets(months)
  return buckets.map((b) => {
    const purchase = state.purchaseOrders
      .filter((po) => monthKey(po.date) === b.key && po.status !== 'Draft' && po.status !== 'Rejected')
      .reduce((sum, po) => sum + orderTotals(po.items).total, 0)
    const sales = state.salesOrders
      .filter((so) => monthKey(so.date) === b.key && so.status !== 'Cancelled')
      .reduce((sum, so) => sum + orderTotals(so.items).total, 0)
    return { month: b.label, key: b.key, purchase: Math.round(purchase), sales: Math.round(sales) }
  })
}

export function revenueByCategory(state: DemoState) {
  const map = new Map<string, number>()
  for (const so of state.salesOrders) {
    if (so.status === 'Cancelled') continue
    for (const item of so.items) {
      const product = state.products.find((p) => p.id === item.productId)
      const category = product?.category ?? 'Other'
      map.set(category, (map.get(category) ?? 0) + item.qty * item.unitPrice)
    }
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value)
}

export function topCustomers(state: DemoState, limit = 5) {
  const map = new Map<string, number>()
  for (const inv of state.invoices) {
    map.set(inv.customerName, (map.get(inv.customerName) ?? 0) + inv.total)
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit)
}

export function supplierSpend(state: DemoState, limit = 5) {
  const map = new Map<string, number>()
  for (const po of state.purchaseOrders) {
    if (po.status === 'Draft' || po.status === 'Rejected') continue
    map.set(po.supplierName, (map.get(po.supplierName) ?? 0) + orderTotals(po.items).total)
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit)
}

export function itemsQty(items: OrderItem[]): number {
  return items.reduce((sum, i) => sum + i.qty, 0)
}

export function countBy<T extends string>(values: T[]): Record<T, number> {
  const out = {} as Record<T, number>
  for (const v of values) out[v] = (out[v] ?? 0) + 1
  return out
}
