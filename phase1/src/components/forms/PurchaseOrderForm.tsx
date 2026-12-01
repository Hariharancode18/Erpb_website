import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../../context/StoreContext'
import { useToast } from '../../context/ToastContext'
import { DEMO_TODAY, inrExact, fmtDate } from '../../utils/format'
import type { OrderItem } from '../../types'
import { Button, Field, Modal, Select, TextArea, TextInput } from '../ui'
import { LineItemEditor, emptyItem } from '../LineItemEditor'
import { orderTotals } from '../../utils/calc'

export function PurchaseOrderForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, addPurchaseOrder } = useStore()
  const { toast } = useToast()

  const [supplierId, setSupplierId] = useState('')
  const [date, setDate] = useState(DEMO_TODAY)
  const [expectedDate, setExpectedDate] = useState(addDays(DEMO_TODAY, 5))
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState<OrderItem[]>([emptyItem()])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    if (!open) return
    setSupplierId('')
    setDate(DEMO_TODAY)
    setExpectedDate(addDays(DEMO_TODAY, 5))
    setNotes('')
    setItems([emptyItem()])
    setErrors({})
    setTouched(false)
  }, [open])

  const totals = useMemo(() => orderTotals(items), [items])

  function validate(): Record<string, string> {
    const next: Record<string, string> = {}
    if (!supplierId) next.supplier = 'Select a supplier for this purchase order.'
    if (!date) next.date = 'Purchase order date is required.'
    if (!expectedDate) next.expectedDate = 'Expected delivery date is required.'
    else if (expectedDate < date) next.expectedDate = 'Expected delivery cannot be before the order date.'
    if (items.some((i) => !i.productId)) next.items = 'Every line needs a product selected.'
    else if (items.some((i) => i.qty <= 0)) next.items = 'Quantities must be greater than zero.'
    else if (new Set(items.map((i) => i.productId)).size !== items.length)
      next.items = 'The same product appears on more than one line.'
    if (totals.total <= 0) next.items = 'Order value must be greater than zero.'
    return next
  }

  function submit(asDraft: boolean) {
    setTouched(true)
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) {
      toast('Please review the highlighted fields', { kind: 'warning' })
      return
    }
    const po = addPurchaseOrder({ supplierId, date, expectedDate, notes, items, submit: !asDraft })
    toast(asDraft ? 'Purchase order saved as draft' : 'Purchase order submitted for approval', {
      description: `${po.id} · ${po.supplierName} · ${inrExact(totals.total)}`,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create purchase order"
      subtitle="Demo workflow — nothing is sent to a supplier or posted to accounting."
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="secondary" onClick={() => submit(true)}>
            Save as draft
          </Button>
          <Button variant="primary" onClick={() => submit(false)}>
            Submit for approval
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Supplier" required error={touched ? errors.supplier : undefined}>
            <Select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
              <option value="">Select supplier…</option>
              {state.suppliers.map((s) => (
                <option key={s.id} value={s.id} disabled={s.status === 'Inactive'}>
                  {s.name}
                  {s.status === 'Inactive' ? ' (inactive)' : ''}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Order date" required error={touched ? errors.date : undefined}>
            <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Expected delivery" required error={touched ? errors.expectedDate : undefined}>
            <TextInput type="date" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)} />
          </Field>
        </div>

        <LineItemEditor items={items} products={state.products} onChange={setItems} error={touched ? errors.items : undefined} />

        <Field label="Internal notes" hint="Optional — visible only to the purchase desk.">
          <TextArea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Festival season stock build-up" />
        </Field>

        <div className="rounded-lg bg-brand-50 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-brand-900/80 ring-1 ring-inset ring-brand-600/10">
          On submit, the purchase order is routed to <strong>Inward → Approvals</strong> with status “Pending Approval”.
          A demo preview date of {fmtDate(date)} is used for all calculations.
        </div>
      </div>
    </Modal>
  )
}

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00`)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}
