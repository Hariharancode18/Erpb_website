import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, Eye, FileText, MapPin, Printer, ShoppingCart, TicketCheck, Truck } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import type { Invoice, InvoiceStatus, SalesOrder, Shipment, ShipmentStatus, SOStatus } from '../types'
import { DEMO_TODAY, fmtDate, inr, inrExact } from '../utils/format'
import { orderTotals } from '../utils/calc'
import { Avatar, Button, DemoNote, EmptyState, Field, Modal, Pagination, SearchInput, Select, Tabs, TextArea, TextInput } from '../components/ui'
import { InvoiceStatusBadge, ShipmentStatusBadge, SOStatusBadge } from '../components/status'
import { DetailRow, EntityHeader, OrderDetailModal, ShipmentProgress } from '../components/OrderDetail'
import { SalesOrderForm } from '../components/forms/SalesOrderForm'
import { InvoiceDocument } from '../components/InvoiceDocument'
import { cn } from '../utils/cn'

type TabId = 'orders' | 'invoices' | 'shipments'

const PAGE_SIZE = 8

export default function Outward() {
  const [params, setParams] = useSearchParams()
  const tabParam = params.get('tab') as TabId | null
  const tab: TabId = tabParam && ['orders', 'invoices', 'shipments'].includes(tabParam) ? tabParam : 'orders'
  const [soFormOpen, setSoFormOpen] = useState(false)

  useEffect(() => {
    const action = params.get('action')
    if (action === 'new-so') setSoFormOpen(true)
    if (action) {
      const next = new URLSearchParams(params)
      next.delete('action')
      setParams(next, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  function setTab(next: TabId) {
    const p = new URLSearchParams(params)
    p.set('tab', next)
    setParams(p, { replace: true })
  }

  const { state } = useStore()
  const unbilled = state.salesOrders.filter((s) => !s.invoiceId && s.status !== 'Cancelled').length
  const openInvoices = state.invoices.filter((i) => i.status !== 'Paid').length
  const activeShipments = state.shipments.filter((s) => s.status !== 'Delivered').length

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[21px] font-semibold tracking-tight text-ink-900">Outward management</h2>
          <p className="mt-0.5 text-[13px] text-ink-500">
            Customer orders, invoices and dispatch tracking for the Erode sales counter.
          </p>
        </div>
        <DemoNote>Outward module</DemoNote>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          tabs={[
            { id: 'orders', label: 'Sales orders' },
            { id: 'invoices', label: 'Invoices' },
            { id: 'shipments', label: 'Shipments' },
          ]}
          value={tab}
          onChange={setTab}
          counts={{ orders: state.salesOrders.length, invoices: openInvoices, shipments: activeShipments }}
        />
        <Button variant="primary" onClick={() => setSoFormOpen(true)}>
          <ShoppingCart size={15} /> Create sales order
        </Button>
      </div>

      {tab === 'orders' && <SalesOrdersTab unbilled={unbilled} />}
      {tab === 'invoices' && <InvoicesTab />}
      {tab === 'shipments' && <ShipmentsTab />}

      <SalesOrderForm open={soFormOpen} onClose={() => setSoFormOpen(false)} />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Sales orders                                                        */
/* ------------------------------------------------------------------ */

function SalesOrdersTab({ unbilled }: { unbilled: number }) {
  const { state, createInvoiceForSO, createShipmentForSO } = useStore()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'All' | SOStatus>('All')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<SalesOrder | null>(null)
  const [invoiceTarget, setInvoiceTarget] = useState<Invoice | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.salesOrders.filter((so) => {
      const matchesQuery =
        !q || so.id.toLowerCase().includes(q) || so.customerName.toLowerCase().includes(q) || so.items.some((i) => i.name.toLowerCase().includes(q))
      const matchesStatus = status === 'All' || so.status === status
      return matchesQuery && matchesStatus
    }).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1))
  }, [state.salesOrders, query, status])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
  const active = selected ? state.salesOrders.find((s) => s.id === selected.id) ?? selected : null
  const activeInvoice = active?.invoiceId ? state.invoices.find((i) => i.id === active.invoiceId) : undefined

  return (
    <div className="space-y-4">
      {unbilled > 0 && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5">
          <p className="flex items-center gap-2 text-[12.5px] text-violet-900">
            <FileText size={15} className="shrink-0 text-violet-600" />
            <span><span className="font-semibold">{unbilled} confirmed orders</span> are waiting to be invoiced.</span>
          </p>
          <Button size="sm" variant="secondary" onClick={() => setStatus('Confirmed')}>
            Show confirmed
          </Button>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-ink-100 p-4">
          <SearchInput value={query} onChange={(v) => { setQuery(v); setPage(1) }} placeholder="Search SO number, customer or product…" className="w-full sm:max-w-xs" />
          <Select value={status} onChange={(e) => { setStatus(e.target.value as 'All' | SOStatus); setPage(1) }} className="w-full sm:w-52" aria-label="Filter sales orders">
            <option value="All">All statuses</option>
            {(['Pending Confirmation', 'Confirmed', 'Invoiced', 'Shipped', 'Delivered', 'Cancelled'] as SOStatus[]).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
          <span className="ml-auto hidden text-[12px] text-ink-500 md:block">
            {filtered.length} of {state.salesOrders.length} sales orders
          </span>
        </div>

        {rows.length === 0 ? (
          <EmptyState icon={<ShoppingCart size={20} />} title="No sales orders match" description="Try a different search term or status filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-ink-100 bg-ink-50/60">
                <tr>
                  <th className="th">SO number</th>
                  <th className="th">Customer</th>
                  <th className="th">Order date</th>
                  <th className="th">Delivery</th>
                  <th className="th text-right">Value</th>
                  <th className="th">Invoice</th>
                  <th className="th">Status</th>
                  <th className="th text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {rows.map((so) => {
                  const t = orderTotals(so.items)
                  return (
                    <tr key={so.id} className="transition-colors hover:bg-ink-50/50">
                      <td className="td">
                        <button type="button" onClick={() => setSelected(so)} className="font-semibold text-ink-900 hover:text-brand-800">{so.id}</button>
                        <p className="text-[11px] text-ink-400">{so.items.length} lines</p>
                      </td>
                      <td className="td max-w-[210px]">
                        <div className="flex items-center gap-2">
                          <Avatar name={so.customerName} size={26} />
                          <span className="truncate text-[12.5px]">{so.customerName}</span>
                        </div>
                      </td>
                      <td className="td text-[12.5px] text-ink-500">{fmtDate(so.date)}</td>
                      <td className="td text-[12.5px] text-ink-500">{fmtDate(so.expectedDate)}</td>
                      <td className="td text-right font-medium tabular-nums text-ink-900">{inr(t.total)}</td>
                      <td className="td">
                        {so.invoiceId ? (
                          <button
                            type="button"
                            className="text-[12px] font-medium text-brand-700 hover:underline"
                            onClick={() => {
                              const inv = state.invoices.find((i) => i.id === so.invoiceId)
                              if (inv) setInvoiceTarget(inv)
                            }}
                          >
                            {so.invoiceId}
                          </button>
                        ) : (
                          <span className="text-[11.5px] text-ink-400">Not raised</span>
                        )}
                      </td>
                      <td className="td"><SOStatusBadge status={so.status} /></td>
                      <td className="td text-right">
                        <div className="flex items-center justify-end gap-1">
                          {!so.invoiceId && so.status !== 'Cancelled' && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                const inv = createInvoiceForSO(so.id)
                                if (inv) {
                                  toast('Invoice generated', { description: `${inv.id} created for ${so.id} · ${inrExact(inv.total)}` })
                                  setInvoiceTarget(inv)
                                }
                              }}
                            >
                              Invoice
                            </Button>
                          )}
                          <button type="button" className="icon-btn" onClick={() => setSelected(so)} aria-label={`View ${so.id}`}>
                            <Eye size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={safePage} pageCount={pageCount} total={filtered.length} pageSize={PAGE_SIZE} onPage={setPage} />
      </div>

      <OrderDetailModal
        open={!!active}
        onClose={() => setSelected(null)}
        title={active ? `Sales order ${active.id}` : ''}
        subtitle={active ? `${active.customerName} · booked ${fmtDate(active.date)}` : undefined}
        meta={
          active && (
            <div className="grid gap-3 sm:grid-cols-2">
              <EntityHeader
                name={active.customerName}
                sub={`Delivery planned ${fmtDate(active.expectedDate)}`}
                badge={<SOStatusBadge status={active.status} />}
              />
              <div className="rounded-xl border border-ink-100 px-4 py-1">
                <DetailRow label="Invoice">
                  {activeInvoice ? (
                    <button type="button" className="font-semibold text-brand-700 hover:underline" onClick={() => setInvoiceTarget(activeInvoice)}>
                      {activeInvoice.id}
                    </button>
                  ) : 'Not raised'}
                </DetailRow>
                <DetailRow label="Shipment">{active.shipmentId ?? 'Not planned'}</DetailRow>
                <DetailRow label="Notes">{active.notes || '—'}</DetailRow>
              </div>
            </div>
          )
        }
        items={active?.items ?? []}
        footer={
          active && (
            <>
              <Button variant="secondary" onClick={() => setSelected(null)}>Close</Button>
              {!active.invoiceId && active.status !== 'Cancelled' && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    const inv = createInvoiceForSO(active.id)
                    if (inv) {
                      toast('Invoice generated', { description: `${inv.id} · ${inrExact(inv.total)}` })
                      setSelected(null)
                      setInvoiceTarget(inv)
                    }
                  }}
                >
                  <FileText size={14} /> Generate invoice
                </Button>
              )}
              {!active.shipmentId && active.status !== 'Cancelled' && active.status !== 'Delivered' && (
                <Button
                  variant="primary"
                  onClick={() => {
                    const shp = createShipmentForSO(active.id, {
                      transporter: 'Kongu Roadways, Erode',
                      vehicleNo: 'TN 33 AB 7734',
                      driverName: 'R. Palanisamy',
                      driverPhone: '+91 98651 20934',
                      dispatchDate: DEMO_TODAY,
                      expectedDate: active.expectedDate,
                    })
                    if (shp) toast('Shipment plan created', { description: `${shp.id} · ${active.id} · Preparing for dispatch.` })
                    setSelected(null)
                  }}
                >
                  <Truck size={14} /> Plan dispatch
                </Button>
              )}
            </>
          )
        }
      />

      <InvoiceSheetModal invoice={invoiceTarget} onClose={() => setInvoiceTarget(null)} />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Invoices                                                            */
/* ------------------------------------------------------------------ */

function InvoicesTab() {
  const { state, recordInvoicePayment } = useStore()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'All' | InvoiceStatus>('All')
  const [page, setPage] = useState(1)
  const [preview, setPreview] = useState<Invoice | null>(null)
  const [payTarget, setPayTarget] = useState<Invoice | null>(null)
  const [payAmount, setPayAmount] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.invoices
      .filter((inv) => {
        const matchesQuery = !q || inv.id.toLowerCase().includes(q) || inv.customerName.toLowerCase().includes(q) || inv.soId.toLowerCase().includes(q)
        const matchesStatus = status === 'All' || inv.status === status
        return matchesQuery && matchesStatus
      })
      .slice()
      .sort((a, b) => (a.date < b.date ? 1 : -1))
  }, [state.invoices, query, status])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const outstanding = state.invoices.reduce((s, i) => s + (i.total - i.amountPaid), 0)
  const overdue = state.invoices.filter((i) => i.status === 'Overdue').reduce((s, i) => s + (i.total - i.amountPaid), 0)

  function pay(inv: Invoice) {
    recordInvoicePayment(inv.id, Number(payAmount))
    const after = Math.min(inv.total, inv.amountPaid + Number(payAmount))
    toast(after >= inv.total ? 'Invoice fully settled (demo)' : 'Demo receipt recorded', {
      description: `${inv.id} · ${inrExact(Number(payAmount))} recorded. No real funds moved.`,
    })
    setPayTarget(null)
    setPayAmount('')
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-4">
          <p className="text-[11.5px] font-medium text-ink-500">Billed this season (demo)</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink-900">{inr(state.invoices.reduce((s, i) => s + i.total, 0))}</p>
        </div>
        <div className="card p-4">
          <p className="text-[11.5px] font-medium text-ink-500">Outstanding receivables</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-amber-700">{inr(outstanding)}</p>
        </div>
        <div className="card p-4">
          <p className="text-[11.5px] font-medium text-ink-500">Overdue amount</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-rose-600">{inr(overdue)}</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-ink-100 p-4">
          <SearchInput value={query} onChange={(v) => { setQuery(v); setPage(1) }} placeholder="Search invoice, customer or SO…" className="w-full sm:max-w-xs" />
          <Select value={status} onChange={(e) => { setStatus(e.target.value as 'All' | InvoiceStatus); setPage(1) }} className="w-full sm:w-44" aria-label="Filter invoices">
            <option value="All">All invoices</option>
            {(['Paid', 'Partially Paid', 'Unpaid', 'Overdue'] as InvoiceStatus[]).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
          <span className="ml-auto hidden text-[12px] text-ink-500 md:block">{filtered.length} invoices</span>
        </div>

        {rows.length === 0 ? (
          <EmptyState icon={<FileText size={20} />} title="No invoices match" description="Generate an invoice from a sales order or adjust the filters." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-ink-100 bg-ink-50/60">
                <tr>
                  <th className="th">Invoice</th>
                  <th className="th">Customer</th>
                  <th className="th">Date</th>
                  <th className="th">Due</th>
                  <th className="th text-right">Total</th>
                  <th className="th text-right">Balance</th>
                  <th className="th">Status</th>
                  <th className="th text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {rows.map((inv) => (
                  <tr key={inv.id} className="transition-colors hover:bg-ink-50/50">
                    <td className="td">
                      <button type="button" onClick={() => setPreview(inv)} className="font-semibold text-ink-900 hover:text-brand-800">{inv.id}</button>
                      <p className="text-[11px] text-ink-400">{inv.soId}</p>
                    </td>
                    <td className="td max-w-[190px] truncate text-[12.5px]">{inv.customerName}</td>
                    <td className="td text-[12.5px] text-ink-500">{fmtDate(inv.date)}</td>
                    <td className="td">
                      <p className="text-[12.5px] text-ink-500">{fmtDate(inv.dueDate)}</p>
                      {inv.status !== 'Paid' && inv.dueDate < DEMO_TODAY && <p className="text-[10.5px] font-medium text-rose-600">Overdue</p>}
                    </td>
                    <td className="td text-right font-medium tabular-nums text-ink-900">{inr(inv.total)}</td>
                    <td className="td text-right tabular-nums text-ink-600">{inr(inv.total - inv.amountPaid)}</td>
                    <td className="td"><InvoiceStatusBadge status={inv.status} /></td>
                    <td className="td text-right">
                      <div className="flex items-center justify-end gap-1">
                        {inv.status !== 'Paid' && (
                          <Button size="sm" variant="secondary" onClick={() => { setPayTarget(inv); setPayAmount(String(inv.total - inv.amountPaid)) }}>
                            Receipt
                          </Button>
                        )}
                        <button type="button" className="icon-btn" onClick={() => setPreview(inv)} aria-label={`Preview ${inv.id}`}>
                          <Eye size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={safePage} pageCount={pageCount} total={filtered.length} pageSize={PAGE_SIZE} onPage={setPage} />
      </div>

      <InvoiceSheetModal invoice={preview} onClose={() => setPreview(null)} />

      <Modal
        open={!!payTarget}
        onClose={() => setPayTarget(null)}
        title="Record demo receipt"
        subtitle={payTarget ? `${payTarget.id} · ${payTarget.customerName}` : ''}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPayTarget(null)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!payTarget) return
                const amt = Number(payAmount)
                if (!amt || amt <= 0) return toast('Enter a valid receipt amount', { kind: 'warning' })
                if (amt > payTarget.total - payTarget.amountPaid) return toast('Amount exceeds the open balance', { kind: 'warning' })
                pay(payTarget)
              }}
            >
              <CheckCircle2 size={14} /> Record receipt
            </Button>
          </>
        }
      >
        {payTarget && (
          <div className="space-y-3.5">
            <div className="rounded-lg bg-ink-50 px-3 py-2.5 text-[12px] text-ink-600 ring-1 ring-inset ring-ink-100">
              Invoice total <span className="font-semibold text-ink-900">{inrExact(payTarget.total)}</span> · Already received{' '}
              <span className="font-semibold text-ink-900">{inrExact(payTarget.amountPaid)}</span>
            </div>
            <Field label="Receipt amount (₹)" required>
              <TextInput type="number" min={1} value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
            </Field>
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-[11.5px] leading-relaxed text-amber-900 ring-1 ring-inset ring-amber-500/20">
              This only updates the invoice status in the prototype. It does not record a real customer payment.
            </p>
          </div>
        )}
      </Modal>
    </div>
  )
}

function InvoiceSheetModal({ invoice, onClose }: { invoice: Invoice | null; onClose: () => void }) {
  const { state, recordInvoicePayment } = useStore()
  const { toast } = useToast()
  const customer = invoice ? state.customers.find((c) => c.id === invoice.customerId) : undefined

  return (
    <Modal
      open={!!invoice}
      onClose={onClose}
      title={invoice ? `Invoice preview · ${invoice.id}` : ''}
      subtitle="Print-ready layout with Sri Ganesh Agencies branding (illustrative document)."
      size="2xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Close</Button>
          {invoice && invoice.status !== 'Paid' && (
            <Button
              variant="secondary"
              onClick={() => {
                recordInvoicePayment(invoice.id, invoice.total - invoice.amountPaid)
                toast('Marked as paid (demo)', { description: `${invoice.id} balance settled in the prototype only.` })
                onClose()
              }}
            >
              <CheckCircle2 size={14} /> Mark fully paid
            </Button>
          )}
          <Button variant="primary" onClick={() => window.print()}>
            <Printer size={14} /> Print invoice
          </Button>
        </>
      }
    >
      {invoice && (
        <div className="print-scroll -mx-1 overflow-x-auto rounded-xl border border-ink-100">
          <InvoiceDocument invoice={invoice} customer={customer} settings={state.settings} />
        </div>
      )}
    </Modal>
  )
}

/* ------------------------------------------------------------------ */
/* Shipments                                                           */
/* ------------------------------------------------------------------ */

function ShipmentsTab() {
  const { state, advanceShipmentStatus, updateShipment, confirmDelivery } = useStore()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'All' | ShipmentStatus>('All')
  const [selected, setSelected] = useState<Shipment | null>(null)
  const [deliveryTarget, setDeliveryTarget] = useState<Shipment | null>(null)
  const [receivedBy, setReceivedBy] = useState('')
  const [deliveryRemarks, setDeliveryRemarks] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.shipments.filter((s) => {
      const matchesQuery =
        !q ||
        s.id.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q) ||
        s.vehicleNo.toLowerCase().includes(q) ||
        s.transporter.toLowerCase().includes(q)
      const matchesFilter = filter === 'All' || s.status === filter
      return matchesQuery && matchesFilter
    }).sort((a, b) => {
      const rank = { Preparing: 0, Delayed: 1, 'In Transit': 2, Delivered: 3 } as const
      if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status]
      return a.expectedDate < b.expectedDate ? -1 : a.expectedDate > b.expectedDate ? 1 : 0
    })
  }, [state.shipments, query, filter])

  const active = selected ? state.shipments.find((s) => s.id === selected.id) ?? selected : null
  const counts = {
    Preparing: state.shipments.filter((s) => s.status === 'Preparing').length,
    'In Transit': state.shipments.filter((s) => s.status === 'In Transit').length,
    Delivered: state.shipments.filter((s) => s.status === 'Delivered').length,
    Delayed: state.shipments.filter((s) => s.status === 'Delayed').length,
  }

  const columns: { id: ShipmentStatus; label: string; tone: string }[] = [
    { id: 'Preparing', label: 'Preparing', tone: 'bg-ink-400' },
    { id: 'In Transit', label: 'In transit', tone: 'bg-sky-500' },
    { id: 'Delayed', label: 'Delayed', tone: 'bg-rose-500' },
    { id: 'Delivered', label: 'Delivered', tone: 'bg-brand-600' },
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {columns.map((c) => (
          <div key={c.id} className="card flex items-center justify-between p-4">
            <div>
              <p className="text-[11.5px] font-medium text-ink-500">{c.label}</p>
              <p className="mt-0.5 text-[20px] font-semibold tabular-nums text-ink-900">{counts[c.id]}</p>
            </div>
            <span className={cn('h-2 w-2 rounded-full', c.tone)} />
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-ink-100 p-4">
          <SearchInput value={query} onChange={setQuery} placeholder="Search shipment, customer or vehicle…" className="w-full sm:max-w-xs" />
          <Select value={filter} onChange={(e) => setFilter(e.target.value as 'All' | ShipmentStatus)} className="w-full sm:w-44" aria-label="Filter shipments">
            <option value="All">All shipments</option>
            {(['Preparing', 'In Transit', 'Delayed', 'Delivered'] as ShipmentStatus[]).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
          <p className="ml-auto hidden text-[12px] text-ink-500 md:block">{filtered.length} shipments</p>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={<Truck size={20} />} title="No shipments found" description="Plan a dispatch from a sales order to see it on this board." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-ink-100 bg-ink-50/60">
                <tr>
                  <th className="th">Shipment</th>
                  <th className="th">Customer & destination</th>
                  <th className="th">Transporter / vehicle</th>
                  <th className="th">Dispatch</th>
                  <th className="th">ETA</th>
                  <th className="th">Status</th>
                  <th className="th text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {filtered.map((s) => (
                  <tr key={s.id} className="transition-colors hover:bg-ink-50/50">
                    <td className="td">
                      <button type="button" onClick={() => setSelected(s)} className="font-semibold text-ink-900 hover:text-brand-800">{s.id}</button>
                      <p className="text-[11px] text-ink-400">{s.soId}</p>
                    </td>
                    <td className="td max-w-[220px]">
                      <p className="truncate text-[12.5px] font-medium text-ink-800">{s.customerName}</p>
                      <p className="flex items-center gap-1 truncate text-[11px] text-ink-400"><MapPin size={10} /> {s.destination}</p>
                    </td>
                    <td className="td max-w-[200px]">
                      <p className="truncate text-[12px] text-ink-700">{s.transporter}</p>
                      <p className="text-[11px] text-ink-400">{s.vehicleNo} · {s.packages} pkgs</p>
                    </td>
                    <td className="td text-[12.5px] text-ink-500">{fmtDate(s.dispatchDate)}</td>
                    <td className="td">
                      <p className="text-[12.5px] text-ink-500">{fmtDate(s.expectedDate)}</p>
                      {s.status === 'Delivered' && s.deliveredOn && (
                        <p className="text-[10.5px] text-brand-700">On {fmtDate(s.deliveredOn)}</p>
                      )}
                    </td>
                    <td className="td"><ShipmentStatusBadge status={s.status} /></td>
                    <td className="td text-right">
                      <div className="flex items-center justify-end gap-1">
                        {s.status === 'Preparing' && (
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => {
                              advanceShipmentStatus(s.id, 'In Transit')
                              toast('Shipment dispatched', { description: `${s.id} · ${s.vehicleNo} is now in transit (demo).`, kind: 'info' })
                            }}
                          >
                            Dispatch
                          </Button>
                        )}
                        {(s.status === 'In Transit' || s.status === 'Delayed') && (
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => {
                              setDeliveryTarget(s)
                              setReceivedBy('')
                            }}
                          >
                            Confirm delivery
                          </Button>
                        )}
                        <button type="button" className="icon-btn" onClick={() => setSelected(s)} aria-label={`View ${s.id}`}>
                          <Eye size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Shipment detail */}
      <Modal
        open={!!active}
        onClose={() => setSelected(null)}
        title={active ? `Shipment ${active.id}` : ''}
        subtitle={active ? `${active.customerName} · from sales order ${active.soId}` : ''}
        size="lg"
        footer={
          active && (
            <>
              <Button variant="secondary" onClick={() => setSelected(null)}>Close</Button>
              {active.status === 'Preparing' && (
                <Button
                  variant="primary"
                  onClick={() => {
                    advanceShipmentStatus(active.id, 'In Transit')
                    toast('Shipment dispatched', { description: `${active.id} marked in transit (demo).`, kind: 'info' })
                  }}
                >
                  <Truck size={14} /> Mark dispatched
                </Button>
              )}
              {(active.status === 'In Transit' || active.status === 'Delayed') && (
                <Button
                  variant="primary"
                  onClick={() => {
                    setDeliveryTarget(active)
                    setReceivedBy('')
                    setSelected(null)
                  }}
                >
                  <TicketCheck size={14} /> Confirm delivery
                </Button>
              )}
            </>
          )
        }
      >
        {active && (
          <div className="space-y-4">
            <ShipmentProgress shipment={active} />
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-ink-100 px-4 py-1">
                <DetailRow label="Customer">{active.customerName}</DetailRow>
                <DetailRow label="Destination">{active.destination}</DetailRow>
                <DetailRow label="Packages">{active.packages} · {active.weightKg} kg</DetailRow>
                <DetailRow label="Expected">{fmtDate(active.expectedDate)}</DetailRow>
              </div>
              <div className="rounded-xl border border-ink-100 px-4 py-1">
                <DetailRow label="Transporter">{active.transporter}</DetailRow>
                <DetailRow label="Vehicle">{active.vehicleNo}</DetailRow>
                <DetailRow label="Driver">{active.driverName}</DetailRow>
                <DetailRow label="Driver phone">{active.driverPhone}</DetailRow>
              </div>
            </div>
            <p className="rounded-lg bg-ink-50 px-3 py-2 text-[11.5px] text-ink-500 ring-1 ring-inset ring-ink-100">
              Remarks · {active.remarks}
            </p>

            {active.status !== 'Delivered' && (
              <div className="rounded-xl border border-ink-100 p-3.5">
                <p className="mb-2 text-[12.5px] font-semibold text-ink-800">Update shipment status</p>
                <div className="flex flex-wrap gap-2">
                  {(['Preparing', 'In Transit', 'Delayed', 'Delivered'] as ShipmentStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        if (st === 'Delivered') {
                          setDeliveryTarget(active)
                          setReceivedBy('')
                          setSelected(null)
                          return
                        }
                        updateShipment(active.id, { status: st })
                        toast(`Shipment marked ${st.toLowerCase()}`, { description: `${active.id} status updated (demo prototype).`, kind: st === 'Delayed' ? 'warning' : 'info' })
                      }}
                      className={cn(
                        'rounded-lg border px-2.5 py-1 text-[11.5px] font-medium transition-colors',
                        active.status === st
                          ? 'border-brand-700 bg-brand-700 text-white'
                          : 'border-ink-200 text-ink-600 hover:border-ink-300 hover:bg-ink-50',
                      )}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Delivery confirmation */}
      <Modal
        open={!!deliveryTarget}
        onClose={() => setDeliveryTarget(null)}
        title="Delivery confirmation"
        subtitle={deliveryTarget ? `${deliveryTarget.id} · ${deliveryTarget.customerName}` : ''}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeliveryTarget(null)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!deliveryTarget) return
                if (!receivedBy.trim()) return toast('Enter who received the goods', { kind: 'warning' })
                confirmDelivery(deliveryTarget.id, receivedBy.trim(), DEMO_TODAY)
                if (deliveryRemarks.trim()) {
                  updateShipment(deliveryTarget.id, {
                    remarks: `${deliveryTarget.remarks} · Delivered: ${deliveryRemarks.trim()}`,
                  })
                }
                toast('Delivery confirmed (demo)', { description: `${deliveryTarget.id} delivered to ${deliveryTarget.destination}. Linked sales order updated.` })
                setDeliveryTarget(null)
                setDeliveryRemarks('')
              }}
            >
              <CheckCircle2 size={14} /> Confirm delivery
            </Button>
          </>
        }
      >
        {deliveryTarget && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-ink-50 p-3 ring-1 ring-inset ring-ink-100">
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-ink-400">Shipment</p>
                <p className="text-[13px] font-semibold text-ink-900">{deliveryTarget.id}</p>
              </div>
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-ink-400">Vehicle</p>
                <p className="text-[13px] font-semibold text-ink-900">{deliveryTarget.vehicleNo}</p>
              </div>
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-ink-400">Packages</p>
                <p className="text-[13px] font-semibold text-ink-900">{deliveryTarget.packages} pkgs</p>
              </div>
              <div>
                <p className="text-[10.5px] uppercase tracking-wider text-ink-400">Destination</p>
                <p className="text-[13px] font-semibold text-ink-900">{deliveryTarget.destination}</p>
              </div>
            </div>
            <Field label="Received by" required hint="Name of the person who signed for the goods.">
              <TextInput value={receivedBy} onChange={(e) => setReceivedBy(e.target.value)} placeholder="e.g. R. Sivakumar" />
            </Field>
            <Field label="Delivery remarks" hint="Optional — stored in the demo shipment record.">
              <TextArea
                value={deliveryRemarks}
                onChange={(e) => setDeliveryRemarks(e.target.value)}
                placeholder="e.g. Delivered in full, packages intact"
              />
            </Field>
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-[11.5px] leading-relaxed text-amber-900 ring-1 ring-inset ring-amber-500/20">
              This demo confirmation updates the shipment and linked sales order only. It is not a legal proof of delivery.
            </p>
          </div>
        )}
      </Modal>
    </div>
  )
}
