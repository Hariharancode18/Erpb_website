import { Plus, Trash2 } from 'lucide-react'
import type { OrderItem, Product } from '../types'
import { inr, inrExact } from '../utils/format'
import { lineBase, lineTax, orderTotals } from '../utils/calc'
import { Button, Select } from './ui'
import { cn } from '../utils/cn'

export function emptyItem(): OrderItem {
  return { productId: '', name: '', code: '', unit: 'Nos', qty: 1, unitPrice: 0, taxPct: 18 }
}

export function LineItemEditor({
  items,
  products,
  onChange,
  error,
}: {
  items: OrderItem[]
  products: Product[]
  onChange: (items: OrderItem[]) => void
  error?: string
}) {
  const totals = orderTotals(items)

  function update(index: number, patch: Partial<OrderItem>) {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)))
  }

  function pickProduct(index: number, productId: string) {
    const product = products.find((p) => p.id === productId)
    if (!product) {
      update(index, { productId: '', name: '', code: '', unitPrice: 0 })
      return
    }
    update(index, {
      productId,
      name: product.name,
      code: product.code,
      unit: product.unit,
      unitPrice: product.price,
    })
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[13px] font-semibold text-ink-800">Line items</p>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => onChange([...items, emptyItem()])}
          disabled={items.length >= 12}
        >
          <Plus size={13} /> Add item
        </Button>
      </div>

      <div className="space-y-2">
        {items.map((item, i) => (
          <div
            key={i}
            className={cn(
              'rounded-xl border bg-white p-3',
              item.productId ? 'border-ink-100' : 'border-amber-200 bg-amber-50/30',
            )}
          >
            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-12 sm:col-span-6">
                <Select
                  value={item.productId}
                  onChange={(e) => pickProduct(i, e.target.value)}
                  aria-label={`Product for line ${i + 1}`}
                >
                  <option value="">Select product…</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="col-span-4 sm:col-span-2">
                <div className="relative">
                  <input
                    type="number"
                    min={1}
                    value={item.qty}
                    onChange={(e) => update(i, { qty: Math.max(1, Number(e.target.value) || 0) })}
                    className="input pr-8 text-right tabular-nums"
                    aria-label={`Quantity for line ${i + 1}`}
                  />
                  <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-ink-400">
                    {item.unit}
                  </span>
                </div>
              </div>
              <div className="col-span-4 sm:col-span-2">
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={item.unitPrice}
                  onChange={(e) => update(i, { unitPrice: Math.max(0, Number(e.target.value) || 0) })}
                  className="input text-right tabular-nums"
                  aria-label={`Unit price for line ${i + 1}`}
                  placeholder="Rate"
                />
              </div>
              <div className="col-span-3 sm:col-span-1">
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={28}
                    value={item.taxPct}
                    onChange={(e) => update(i, { taxPct: Math.min(28, Math.max(0, Number(e.target.value) || 0)) })}
                    className="input pr-4 text-right tabular-nums"
                    aria-label={`GST percent for line ${i + 1}`}
                  />
                  <span className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] text-ink-400">
                    %
                  </span>
                </div>
              </div>
              <div className="col-span-1 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => onChange(items.filter((_, idx) => idx !== i))}
                  className="icon-btn h-9 w-8 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                  disabled={items.length === 1}
                  aria-label={`Remove line ${i + 1}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink-400">
              <span>
                {item.code ? `${item.code} · GST ${inr(lineTax(item))}` : 'Pick a product from the catalogue'}
              </span>
              <span className="font-medium tabular-nums text-ink-700">{inr(lineBase(item))}</span>
            </div>
          </div>
        ))}
      </div>

      {error && <p className="mt-1.5 text-[12px] font-medium text-rose-600">{error}</p>}

      <div className="mt-3 rounded-xl bg-ink-50 px-3.5 py-3 ring-1 ring-inset ring-ink-100">
        <div className="flex justify-between text-[12.5px] text-ink-600">
          <span>Taxable value</span>
          <span className="tabular-nums">{inrExact(totals.subtotal)}</span>
        </div>
        <div className="mt-0.5 flex justify-between text-[12.5px] text-ink-600">
          <span>GST</span>
          <span className="tabular-nums">{inrExact(totals.taxTotal)}</span>
        </div>
        <div className="mt-1.5 flex justify-between border-t border-ink-200 pt-1.5 text-[14px] font-semibold text-ink-900">
          <span>Order total</span>
          <span className="tabular-nums text-brand-800">{inrExact(totals.total)}</span>
        </div>
      </div>
    </div>
  )
}
