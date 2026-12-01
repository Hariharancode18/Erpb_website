import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../../context/StoreContext'
import { useToast } from '../../context/ToastContext'
import { DEMO_TODAY, fmtDate } from '../../utils/format'
import type { GRNItem } from '../../types'
import { Button, Field, Modal, Select, TextArea, TextInput } from '../ui'
import { cn } from '../../utils/cn'

interface Row {
  productId: string
  name: string
  ordered: number
  received: number
  accepted: number
  damaged: number
}

export function GRNForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, addGRN } = useStore()
  const { toast } = useToast()

  const eligiblePOs = useMemo(
    () => state.purchaseOrders.filter((p) => p.status === 'Approved' || p.status === 'Pending Approval' || p.status === 'Completed'),
    [state.purchaseOrders],
  )

  const [poId, setPoId] = useState('')
  const [date, setDate] = useState(DEMO_TODAY)
  const [remarks, setRemarks] = useState('')
  const [rows, setRows] = useState<Row[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    if (!open) return
    setPoId('')
    setDate(DEMO_TODAY)
    setRemarks('')
    setRows([])
    setErrors({})
    setTouched(false)
  }, [open])

  const selectedPO = state.purchaseOrders.find((p) => p.id === poId)

  function choosePO(id: string) {
    setPoId(id)
    const po = state.purchaseOrders.find((p) => p.id === id)
    setRows(
      po
        ? po.items.map((it) => ({
            productId: it.productId,
            name: it.name,
            ordered: it.qty,
            received: it.qty,
            accepted: it.qty,
            damaged: 0,
          }))
        : [],
    )
    setErrors((prev) => ({ ...prev, po: '', items: '' }))
  }

  function updateRow(index: number, patch: Partial<Row>) {
    setRows((prev) =>
      prev.map((r, i) => {
        if (i !== index) return r
        const next = { ...r, ...patch }
        // keep accepted + damaged consistent with received
        if (patch.received !== undefined || patch.damaged !== undefined) {
          next.accepted = Math.max(0, next.received - next.damaged)
        }
        if (patch.accepted !== undefined) {
          next.damaged = Math.max(0, next.received - Math.max(0, patch.accepted))
        }
        return next
      }),
    )
  }

  const totals = rows.reduce(
    (acc, r) => ({
      ordered: acc.ordered + r.ordered,
      received: acc.received + r.received,
      accepted: acc.accepted + r.accepted,
      damaged: acc.damaged + r.damaged,
    }),
    { ordered: 0, received: 0, accepted: 0, damaged: 0 },
  )

  function validate(): Record<string, string> {
    const next: Record<string, string> = {}
    if (!poId) next.po = 'Select the purchase order this receipt belongs to.'
    if (!date) next.date = 'Receipt date is required.'
    if (rows.length === 0) next.items = 'No line items available for this purchase order.'
    for (const r of rows) {
      if (r.received < 0 || r.accepted < 0 || r.damaged < 0) {
        next.items = 'Quantities cannot be negative.'
        break
      }
      if (r.received === 0) {
        next.items = `Enter received quantity for “${r.name}”.`
        break
      }
      if (r.received > r.ordered) {
        next.items = `“${r.name}” is over-received (ordered ${r.ordered}). Reduce or split the receipt.`
        break
      }
      if (r.accepted + r.damaged !== r.received) {
        next.items = `Accepted + damaged must equal received for “${r.name}”.`
        break
      }
    }
    return next
  }

  function submit() {
    setTouched(true)
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) {
      toast('Goods receipt could not be saved', { description: Object.values(next)[0], kind: 'warning' })
      return
    }
    const items: GRNItem[] = rows.map((r) => ({
      productId: r.productId,
      name: r.name,
      received: r.received,
      accepted: r.accepted,
      damaged: r.damaged,
    }))
    const grn = addGRN({ poId, date, items, remarks })
    toast('Goods receipt note recorded', {
      description: `${grn.id} · ${totals.accepted} units accepted into stock, ${totals.damaged} damaged`,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Record goods receipt (GRN)"
      subtitle="Log received, accepted and damaged quantities against an approved purchase order."
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit}>
            Record receipt
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Purchase order" required error={touched ? errors.po : undefined}>
            <Select value={poId} onChange={(e) => choosePO(e.target.value)}>
              <option value="">Select an approved purchase order…</option>
              {eligiblePOs.map((po) => (
                <option key={po.id} value={po.id}>
                  {po.id} · {po.supplierName} · {po.status}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Receipt date" required error={touched ? errors.date : undefined}>
            <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
        </div>

        {selectedPO && (
          <div className="flex flex-wrap gap-x-6 gap-y-1 rounded-lg bg-ink-50 px-3.5 py-2.5 text-[12px] text-ink-600 ring-1 ring-inset ring-ink-100">
            <span><span className="text-ink-400">Supplier:</span> {selectedPO.supplierName}</span>
            <span><span className="text-ink-400">PO date:</span> {fmtDate(selectedPO.date)}</span>
            <span><span className="text-ink-400">Expected:</span> {fmtDate(selectedPO.expectedDate)}</span>
            <span><span className="text-ink-400">Lines:</span> {selectedPO.items.length}</span>
          </div>
        )}

        {rows.length > 0 ? (
          <div className="overflow-hidden rounded-xl border border-ink-100">
            <table className="w-full">
              <thead className="bg-ink-50">
                <tr>
                  <th className="th">Product</th>
                  <th className="th text-right">Ordered</th>
                  <th className="th text-center">Received</th>
                  <th className="th text-center">Accepted</th>
                  <th className="th text-center">Damaged</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {rows.map((r, i) => (
                  <tr key={r.productId} className={cn(touched && errors.items && r.received === 0 && 'bg-amber-50/40')}>
                    <td className="td max-w-[280px]">
                      <p className="truncate text-[12.5px] font-medium text-ink-900">{r.name}</p>
                    </td>
                    <td className="td text-right text-[12.5px] tabular-nums text-ink-500">{r.ordered}</td>
                    <td className="td">
                      <input
                        type="number"
                        min={0}
                        value={r.received}
                        onChange={(e) => updateRow(i, { received: Math.max(0, Number(e.target.value) || 0) })}
                        className="input mx-auto h-8 w-[74px] text-center tabular-nums"
                        aria-label={`Received quantity for ${r.name}`}
                      />
                    </td>
                    <td className="td">
                      <input
                        type="number"
                        min={0}
                        value={r.accepted}
                        onChange={(e) => updateRow(i, { accepted: Math.max(0, Number(e.target.value) || 0) })}
                        className="input mx-auto h-8 w-[74px] text-center tabular-nums"
                        aria-label={`Accepted quantity for ${r.name}`}
                      />
                    </td>
                    <td className="td">
                      <input
                        type="number"
                        min={0}
                        value={r.damaged}
                        onChange={(e) => updateRow(i, { damaged: Math.max(0, Number(e.target.value) || 0) })}
                        className={cn(
                          'input mx-auto h-8 w-[74px] text-center tabular-nums',
                          r.damaged > 0 && 'border-rose-300 bg-rose-50/50 text-rose-700',
                        )}
                        aria-label={`Damaged quantity for ${r.name}`}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-ink-50/70 text-[12px] font-medium text-ink-700">
                <tr>
                  <td className="px-4 py-2.5">Totals</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{totals.ordered}</td>
                  <td className="px-4 py-2.5 text-center tabular-nums">{totals.received}</td>
                  <td className="px-4 py-2.5 text-center tabular-nums text-brand-800">{totals.accepted}</td>
                  <td className="px-4 py-2.5 text-center tabular-nums text-rose-600">{totals.damaged}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-ink-200 px-4 py-8 text-center text-[12.5px] text-ink-400">
            Select a purchase order to load its line items.
          </div>
        )}

        {touched && errors.items && <p className="text-[12px] font-medium text-rose-600">{errors.items}</p>}

        <Field label="Remarks" hint="Record transit damage, short supply or supplier follow-ups.">
          <TextArea
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="e.g. Two units dented in transit; replacement requested"
          />
        </Field>

        <div className="rounded-lg bg-brand-50 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-brand-900/80 ring-1 ring-inset ring-brand-600/10">
          Accepted quantities are added to demo stock levels and the linked purchase order moves to <strong>Completed</strong>.
          This is a prototype action — no real inventory is affected.
        </div>
      </div>
    </Modal>
  )
}
