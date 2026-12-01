import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../../context/StoreContext'
import { useToast } from '../../context/ToastContext'
import { DEMO_TODAY, inrExact } from '../../utils/format'
import type { OrderItem } from '../../types'
import { Button, Field, Modal, Select, TextArea, TextInput } from '../ui'
import { LineItemEditor, emptyItem } from '../LineItemEditor'
import { orderTotals } from '../../utils/calc'
import { cn } from '../../utils/cn'

export function SalesOrderForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, addSalesOrder } = useStore()
  const { toast } = useToast()

  const [customerId, setCustomerId] = useState('')
  const [date, setDate] = useState(DEMO_TODAY)
  const [expectedDate, setExpectedDate] = useState(addDays(DEMO_TODAY, 4))
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState<OrderItem[]>([emptyItem()])
  const [createInvoice, setCreateInvoice] = useState(true)
  const [createShipment, setCreateShipment] = useState(false)
  const [transporter, setTransporter] = useState('Kongu Roadways, Erode')
  const [vehicleNo, setVehicleNo] = useState('TN 33 C 4521')
  const [driverName, setDriverName] = useState('K. Muthusamy')
  const [driverPhone, setDriverPhone] = useState('+91 98432 88210')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    if (!open) return
    setCustomerId('')
    setDate(DEMO_TODAY)
    setExpectedDate(addDays(DEMO_TODAY, 4))
    setNotes('')
    setItems([emptyItem()])
    setCreateInvoice(true)
    setCreateShipment(false)
    setTransporter('Kongu Roadways, Erode')
    setVehicleNo('TN 33 C 4521')
    setDriverName('K. Muthusamy')
    setDriverPhone('+91 98432 88210')
    setErrors({})
    setTouched(false)
  }, [open])

  const totals = useMemo(() => orderTotals(items), [items])

  function validate(): Record<string, string> {
    const next: Record<string, string> = {}
    if (!customerId) next.customer = 'Select a customer for this sales order.'
    if (!date) next.date = 'Order date is required.'
    if (!expectedDate) next.expectedDate = 'Delivery date is required.'
    else if (expectedDate < date) next.expectedDate = 'Delivery date cannot be before the order date.'
    if (items.some((i) => !i.productId)) next.items = 'Every line needs a product selected.'
    else if (items.some((i) => i.qty <= 0)) next.items = 'Quantities must be greater than zero.'
    else if (new Set(items.map((i) => i.productId)).size !== items.length)
      next.items = 'The same product appears on more than one line.'
    if (totals.total <= 0) next.items = 'Order value must be greater than zero.'
    if (createShipment && !vehicleNo.trim()) next.shipment = 'Vehicle number is required for dispatch.'
    return next
  }

  function submit() {
    setTouched(true)
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) {
      toast('Please review the highlighted fields', { kind: 'warning' })
      return
    }
    const so = addSalesOrder({
      customerId,
      date,
      expectedDate,
      items,
      notes,
      createInvoice,
      createShipment,
      transporter,
      vehicleNo,
      driverName,
      driverPhone,
    })
    toast('Sales order created', {
      description: `${so.id} · ${so.customerName} · ${inrExact(totals.total)}${createInvoice ? ' · invoice generated' : ''}`,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create sales order"
      subtitle="Book a customer order, optionally raising an invoice and dispatch plan."
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit}>
            Create sales order
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Customer" required error={touched ? errors.customer : undefined}>
            <Select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">Select customer…</option>
              {state.customers.map((c) => (
                <option key={c.id} value={c.id} disabled={c.status === 'Inactive'}>
                  {c.name}
                  {c.status === 'Inactive' ? ' (inactive)' : ''}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Order date" required error={touched ? errors.date : undefined}>
            <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Delivery date" required error={touched ? errors.expectedDate : undefined}>
            <TextInput type="date" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)} />
          </Field>
        </div>

        <LineItemEditor items={items} products={state.products} onChange={setItems} error={touched ? errors.items : undefined} />

        <div className="grid gap-2.5 sm:grid-cols-2">
          <label
            className={cn(
              'flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors',
              createInvoice ? 'border-brand-600/40 bg-brand-50/50' : 'border-ink-100 hover:border-ink-200',
            )}
          >
            <input
              type="checkbox"
              checked={createInvoice}
              onChange={(e) => setCreateInvoice(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-brand-700"
            />
            <span>
              <span className="block text-[12.5px] font-medium text-ink-900">Generate tax invoice</span>
              <span className="block text-[11px] text-ink-500">Unpaid, 30-day credit terms</span>
            </span>
          </label>
          <label
            className={cn(
              'flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors',
              createShipment ? 'border-brand-600/40 bg-brand-50/50' : 'border-ink-100 hover:border-ink-200',
            )}
          >
            <input
              type="checkbox"
              checked={createShipment}
              onChange={(e) => setCreateShipment(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-brand-700"
            />
            <span>
              <span className="block text-[12.5px] font-medium text-ink-900">Plan dispatch shipment</span>
              <span className="block text-[11px] text-ink-500">Creates a shipment in “Preparing”</span>
            </span>
          </label>
        </div>

        {createShipment && (
          <div className="rounded-xl border border-ink-100 bg-ink-50/40 p-3">
            <p className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-ink-500">Transport & vehicle</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Transporter">
                <TextInput value={transporter} onChange={(e) => setTransporter(e.target.value)} />
              </Field>
              <Field label="Vehicle number" error={touched ? errors.shipment : undefined}>
                <TextInput value={vehicleNo} onChange={(e) => setVehicleNo(e.target.value)} placeholder="TN 33 C 0000" />
              </Field>
              <Field label="Driver name">
                <TextInput value={driverName} onChange={(e) => setDriverName(e.target.value)} />
              </Field>
              <Field label="Driver phone">
                <TextInput value={driverPhone} onChange={(e) => setDriverPhone(e.target.value)} placeholder="+91 …" />
              </Field>
            </div>
          </div>
        )}

        <Field label="Order notes">
          <TextArea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Retail counter stock for December" />
        </Field>
      </div>
    </Modal>
  )
}

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00`)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}
