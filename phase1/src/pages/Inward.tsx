import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Check,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  Eye,
  FilePlus2,
  PackageCheck,
  PackagePlus,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  Wallet,
  X,
  ShoppingCart,
  Package,
  Clock3,
  IndianRupee,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import type { GRN, PaymentMethod, POStatus, PurchaseOrder, SupplierPayment } from '../types'
import { DEMO_TODAY, dueLabel, fmtDate, inr, inrExact } from '../utils/format'
import { orderTotals } from '../utils/calc'
import { Avatar, Badge, Button, EmptyState, Field, Modal, Pagination, SearchInput, Select, Tabs, TextArea, TextInput } from '../components/ui'
import { GRNStatusBadge, PaymentStatusBadge, POStatusBadge } from '../components/status'
import { DetailRow, EntityHeader, OrderDetailModal } from '../components/OrderDetail'
import { PurchaseOrderForm } from '../components/forms/PurchaseOrderForm'
import { GRNForm } from '../components/forms/GRNForm'
import { cn } from '../utils/cn'

type TabId = 'orders' | 'grn' | 'approvals' | 'payments'

const PAGE_SIZE = 8

export default function Inward() {
  const [params, setParams] = useSearchParams()
  const tabParam = params.get('tab') as TabId | null
  const tab: TabId =
    tabParam && ['orders', 'grn', 'approvals', 'payments'].includes(tabParam)
      ? tabParam
      : 'orders'

  const [poFormOpen, setPoFormOpen] = useState(false)
  const [grnFormOpen, setGrnFormOpen] = useState(false)

  useEffect(() => {
    const action = params.get('action')

    if (action === 'new-po') setPoFormOpen(true)
    if (action === 'new-grn') setGrnFormOpen(true)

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

  const pendingApprovals = state.purchaseOrders.filter(
    (p) => p.status === 'Pending Approval'
  ).length

  const openPayments = state.supplierPayments.filter(
    (p) => p.status !== 'Paid'
  ).length

  const recordedGRNs = state.grns.filter(
    (g) => g.status === 'Recorded'
  ).length

  const approvedPOs = state.purchaseOrders.filter(
    (p) => p.status === 'Approved' || p.status === 'Completed'
  ).length

  const pendingValue = state.purchaseOrders
    .filter((p) => p.status === 'Pending Approval')
    .reduce((sum, po) => sum + orderTotals(po.items).total, 0)

  const paidPayments = state.supplierPayments.filter(
    (p) => p.status === 'Paid'
  ).length

  return (
    <div className="sga-inward space-y-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-amber-600">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Inventory management
          </div>

          <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink-900">
            Inward Management
          </h2>

          <p className="mt-1 text-sm text-ink-500">
            Manage purchase orders, goods receipts, approvals and supplier payments.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() => setGrnFormOpen(true)}
          >
            <PackagePlus size={15} />
            Record GRN
          </Button>

          <Button
            variant="primary"
            onClick={() => setPoFormOpen(true)}
          >
            <FilePlus2 size={15} />
            Create Purchase Order
          </Button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="sga-inward-stat">
          <div className="sga-inward-stat-icon gold">
            <ShoppingCart size={21} />
          </div>
          <div>
            <p>Total Purchase Orders</p>
            <h3>{state.purchaseOrders.length}</h3>
            <span>{approvedPOs} approved / completed</span>
          </div>
        </div>

        <div className="sga-inward-stat">
          <div className="sga-inward-stat-icon green">
            <Package size={21} />
          </div>
          <div>
            <p>Goods Receipts</p>
            <h3>{state.grns.length}</h3>
            <span>{recordedGRNs} awaiting verification</span>
          </div>
        </div>

        <div className="sga-inward-stat">
          <div className="sga-inward-stat-icon orange">
            <Clock3 size={21} />
          </div>
          <div>
            <p>Pending Approvals</p>
            <h3>{pendingApprovals}</h3>
            <span>{inr(pendingValue)} in approval queue</span>
          </div>
        </div>

        <div className="sga-inward-stat">
          <div className="sga-inward-stat-icon blue">
            <IndianRupee size={21} />
          </div>
          <div>
            <p>Supplier Payments</p>
            <h3>{paidPayments}</h3>
            <span>{openPayments} payments outstanding</span>
          </div>
        </div>
      </div>

      {/* Module navigation */}
      <div className="sga-inward-navigation">
        <Tabs
          tabs={[
            { id: 'orders', label: 'Purchase orders' },
            { id: 'grn', label: 'Goods receipts' },
            { id: 'approvals', label: 'Approvals' },
            { id: 'payments', label: 'Supplier payments' },
          ]}
          value={tab}
          onChange={setTab}
          counts={{
            orders: state.purchaseOrders.length,
            grn: state.grns.length,
            approvals: pendingApprovals,
            payments: openPayments,
          }}
        />
      </div>

      {/* Selected tab content */}
      {tab === 'orders' && <PurchaseOrdersTab />}

      {tab === 'grn' && (
        <GRNTab
          onNew={() => setGrnFormOpen(true)}
          recorded={recordedGRNs}
        />
      )}

      {tab === 'approvals' && <ApprovalsTab />}

      {tab === 'payments' && <PaymentsTab />}

      {/* Forms */}
      <PurchaseOrderForm
        open={poFormOpen}
        onClose={() => setPoFormOpen(false)}
      />

      <GRNForm
        open={grnFormOpen}
        onClose={() => setGrnFormOpen(false)}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Purchase orders                                                     */
/* ------------------------------------------------------------------ */

function PurchaseOrdersTab() {
  const { state, updatePOStatus } = useStore()
  const { toast } = useToast()

  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'All' | POStatus>('All')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<PurchaseOrder | null>(null)
  const [rejectTarget, setRejectTarget] = useState<PurchaseOrder | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()

    return state.purchaseOrders.filter((po) => {
      const matchesQuery =
        !q ||
        po.id.toLowerCase().includes(q) ||
        po.supplierName.toLowerCase().includes(q) ||
        po.items.some(
          (i) =>
            i.name.toLowerCase().includes(q) ||
            i.code.toLowerCase().includes(q)
        )

      const matchesStatus = status === 'All' || po.status === status

      return matchesQuery && matchesStatus
    }).sort((a, b) =>
      a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1
    )
  }, [state.purchaseOrders, query, status])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)

  const rows = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

  const active = selected
    ? state.purchaseOrders.find((p) => p.id === selected.id) ?? selected
    : null

  const totals = active ? orderTotals(active.items) : null

  function changeStatus(po: PurchaseOrder, next: POStatus) {
    updatePOStatus(po.id, next)

    const labels: Record<POStatus, string> = {
      Draft: 'Draft',
      'Pending Approval': 'Pending Approval',
      Approved: 'Approved',
      Rejected: 'Rejected',
      Completed: 'Completed — stock updated',
    }

    toast(`${po.id} → ${labels[next]}`, {
      description:
        next === 'Completed'
          ? 'Accepted quantities were added to demo stock levels (prototype only).'
          : 'Approval status updated in the demo workspace.',
      kind: next === 'Rejected' ? 'warning' : 'success',
    })

    if (next === 'Rejected') {
      setRejectTarget(null)
      setRejectReason('')
      setSelected(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-ink-100 p-4">
          <SearchInput
            value={query}
            onChange={(v) => {
              setQuery(v)
              setPage(1)
            }}
            placeholder="Search PO number, supplier or product…"
            className="w-full sm:max-w-xs"
          />

          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as 'All' | POStatus)
              setPage(1)
            }}
            className="w-full sm:w-48"
            aria-label="Filter by status"
          >
            <option value="All">All statuses</option>
            {(['Draft', 'Pending Approval', 'Approved', 'Rejected', 'Completed'] as POStatus[]).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>

          <div className="ml-auto hidden items-center gap-2 text-[12px] text-ink-500 md:flex">
            <ClipboardList size={14} className="text-ink-400" />
            {filtered.length} of {state.purchaseOrders.length} purchase orders
          </div>
        </div>
        {rows.length === 0 ? (
          <EmptyState
            icon={<ClipboardList size={20} />}
            title="No purchase orders match"
            description="Try clearing the search or selecting a different status filter."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery('')
                  setStatus('All')
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-ink-100 bg-ink-50/60">
                <tr>
                  <th className="th">PO number</th>
                  <th className="th">Supplier</th>
                  <th className="th">Date</th>
                  <th className="th">Expected</th>
                  <th className="th text-right">Items</th>
                  <th className="th text-right">Value</th>
                  <th className="th">Status</th>
                  <th className="th text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-ink-100">
                {rows.map((po) => {
                  const t = orderTotals(po.items)

                  return (
                    <tr
                      key={po.id}
                      className="transition-colors hover:bg-ink-50/50"
                    >
                      <td className="td">
                        <button
                          type="button"
                          onClick={() => setSelected(po)}
                          className="font-semibold text-ink-900 hover:text-brand-800"
                        >
                          {po.id}
                        </button>
                        <p className="text-[11px] text-ink-400">
                          {po.createdBy}
                        </p>
                      </td>

                      <td className="td max-w-[220px]">
                        <div className="flex items-center gap-2">
                          <Avatar name={po.supplierName} size={26} />
                          <span className="truncate text-[12.5px]">
                            {po.supplierName}
                          </span>
                        </div>
                      </td>

                      <td className="td text-[12.5px] text-ink-500">
                        {fmtDate(po.date)}
                      </td>

                      <td className="td text-[12.5px] text-ink-500">
                        {fmtDate(po.expectedDate)}
                      </td>

                      <td className="td text-right tabular-nums text-[12.5px]">
                        {po.items.length}
                      </td>

                      <td className="td text-right font-medium tabular-nums text-ink-900">
                        {inr(t.total)}
                      </td>

                      <td className="td">
                        <POStatusBadge status={po.status} />
                      </td>

                      <td className="td text-right">
                        <div className="flex items-center justify-end gap-1">
                          {po.status === 'Pending Approval' && (
                            <>
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => changeStatus(po, 'Approved')}
                              >
                                <Check size={13} />
                                Approve
                              </Button>

                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => setRejectTarget(po)}
                              >
                                Reject
                              </Button>
                            </>
                          )}

                          {po.status === 'Approved' && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => changeStatus(po, 'Completed')}
                            >
                              <PackageCheck size={13} />
                              Close
                            </Button>
                          )}

                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => setSelected(po)}
                            aria-label={`View ${po.id}`}
                          >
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

        <Pagination
          page={safePage}
          pageCount={pageCount}
          total={filtered.length}
          pageSize={PAGE_SIZE}
          onPage={setPage}
        />
      </div>

      <OrderDetailModal
        open={!!active}
        onClose={() => setSelected(null)}
        title={active ? `Purchase order ${active.id}` : ''}
        subtitle={
          active
            ? `${active.supplierName} · raised ${fmtDate(active.date)}`
            : undefined
        }
        meta={
          active && (
            <div className="grid gap-3 sm:grid-cols-2">
              <EntityHeader
                name={active.supplierName}
                sub={`Expected delivery ${fmtDate(active.expectedDate)}`}
              />

              <div className="rounded-xl border border-ink-100 px-4 py-1">
                <DetailRow label="Status">
                  <POStatusBadge status={active.status} />
                </DetailRow>
                <DetailRow label="Created by">
                  {active.createdBy}
                </DetailRow>
                <DetailRow label="Notes">
                  {active.notes || '—'}
                </DetailRow>
              </div>
            </div>
          )
        }
        items={active?.items ?? []}
        extra={
          totals && (
            <div className="text-right text-[12px] text-ink-500">
              Order value incl. GST ·{' '}
              <span className="text-[14px] font-semibold text-ink-900">
                {inrExact(totals.total)}
              </span>
            </div>
          )
        }
        footer={
          active && (
            <>
              <Button
                variant="secondary"
                onClick={() => setSelected(null)}
              >
                Close
              </Button>

              {active.status === 'Draft' && (
                <Button
                  variant="primary"
                  onClick={() => changeStatus(active, 'Pending Approval')}
                >
                  Submit for approval
                </Button>
              )}

              {active.status === 'Pending Approval' && (
                <>
                  <Button
                    variant="secondary"
                    onClick={() => setRejectTarget(active)}
                  >
                    Reject
                  </Button>

                  <Button
                    variant="primary"
                    onClick={() => changeStatus(active, 'Approved')}
                  >
                    <ThumbsUp size={14} />
                    Approve PO
                  </Button>
                </>
              )}

              {active.status === 'Approved' && (
                <Button
                  variant="primary"
                  onClick={() => changeStatus(active, 'Completed')}
                >
                  <PackageCheck size={14} />
                  Mark completed
                </Button>
              )}
            </>
          )
        }
      />

      <Modal
        open={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        title="Reject purchase order"
        subtitle={
          rejectTarget
            ? `${rejectTarget.id} · ${rejectTarget.supplierName}`
            : ''
        }
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setRejectTarget(null)}
            >
              Cancel
            </Button>

            <Button
              variant="danger"
              onClick={() => {
                if (!rejectTarget) return

                if (!rejectReason.trim()) {
                  toast('Add a short rejection note', {
                    kind: 'warning',
                  })
                  return
                }

                updatePOStatus(rejectTarget.id, 'Rejected')

                toast(`${rejectTarget.id} rejected`, {
                  description: rejectReason,
                  kind: 'warning',
                })

                setRejectTarget(null)
                setRejectReason('')
                setSelected(null)
              }}
            >
              <ThumbsDown size={14} />
              Confirm rejection
            </Button>
          </>
        }
      >
        <Field
          label="Reason for rejection"
          hint="Mock action — recorded only in this browser."
        >
          <TextArea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. Rates higher than agreed contract price"
          />
        </Field>
      </Modal>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* GRN                                                                 */
/* ------------------------------------------------------------------ */

function GRNTab({
  onNew,
  recorded,
}: {
  onNew: () => void
  recorded: number
}) {
  const { state, verifyGRN } = useStore()
  const { toast } = useToast()

  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'All' | 'Recorded' | 'Verified'>('All')
  const [selected, setSelected] = useState<GRN | null>(null)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()

    return state.grns.filter((g) => {
      const matchesQuery =
        !q ||
        g.id.toLowerCase().includes(q) ||
        g.poId.toLowerCase().includes(q) ||
        g.supplierName.toLowerCase().includes(q)

      const matchesFilter = filter === 'All' || g.status === filter

      return matchesQuery && matchesFilter
    }).sort((a, b) =>
      a.date < b.date ? 1 : a.date > b.date ? -1 : 0
    )
  }, [state.grns, query, filter])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)

  const rows = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

  return (
    <div className="space-y-4">
      {recorded > 0 && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <ShieldCheck
            size={17}
            className="mt-0.5 shrink-0 text-amber-600"
          />
          <p className="text-[12.5px] leading-relaxed text-amber-900">
            <span className="font-semibold">
              {recorded} goods receipt {recorded === 1 ? 'note is' : 'notes are'} awaiting verification.
            </span>{' '}
            Verify each GRN to confirm accepted quantities before payment release.
          </p>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-ink-100 p-4">
          <SearchInput
            value={query}
            onChange={(v) => {
              setQuery(v)
              setPage(1)
            }}
            placeholder="Search GRN or PO number…"
            className="w-full sm:max-w-xs"
          />

          <Select
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value as typeof filter)
              setPage(1)
            }}
            className="w-full sm:w-44"
            aria-label="Filter GRN"
          >
            <option value="All">All receipts</option>
            <option value="Recorded">Recorded</option>
            <option value="Verified">Verified</option>
          </Select>

          <Button
            variant="primary"
            className="ml-auto"
            onClick={onNew}
          >
            <PackagePlus size={15} />
            New goods receipt
          </Button>
        </div>    
                {rows.length === 0 ? (
          <EmptyState
            icon={<PackageCheck size={20} />}
            title="No goods receipts found"
            description="Record a receipt against an approved purchase order to see it here."
            action={
              <Button variant="secondary" onClick={onNew}>
                Record GRN
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-ink-100 bg-ink-50/60">
                <tr>
                  <th className="th">GRN number</th>
                  <th className="th">Purchase order</th>
                  <th className="th">Supplier</th>
                  <th className="th">Date</th>
                  <th className="th text-right">Received</th>
                  <th className="th text-right">Accepted</th>
                  <th className="th text-right">Damaged</th>
                  <th className="th">Status</th>
                  <th className="th text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-ink-100">
                {rows.map((g) => {
                  const rec = g.items.reduce((s, i) => s + i.received, 0)
                  const acc = g.items.reduce((s, i) => s + i.accepted, 0)
                  const dmg = g.items.reduce((s, i) => s + i.damaged, 0)

                  return (
                    <tr
                      key={g.id}
                      className="transition-colors hover:bg-ink-50/50"
                    >
                      <td className="td font-semibold text-ink-900">
                        {g.id}
                      </td>

                      <td className="td text-[12.5px] text-ink-600">
                        {g.poId}
                      </td>

                      <td className="td max-w-[200px] truncate text-[12.5px]">
                        {g.supplierName}
                      </td>

                      <td className="td text-[12.5px] text-ink-500">
                        {fmtDate(g.date)}
                      </td>

                      <td className="td text-right tabular-nums">
                        {rec}
                      </td>

                      <td className="td text-right font-medium tabular-nums text-brand-800">
                        {acc}
                      </td>

                      <td
                        className={cn(
                          'td text-right tabular-nums',
                          dmg > 0
                            ? 'font-medium text-rose-600'
                            : 'text-ink-400'
                        )}
                      >
                        {dmg}
                      </td>

                      <td className="td">
                        <GRNStatusBadge status={g.status} />
                      </td>

                      <td className="td text-right">
                        <div className="flex items-center justify-end gap-1">
                          {g.status === 'Recorded' && (
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => {
                                verifyGRN(g.id)
                                toast('Goods receipt verified', {
                                  description: `${g.id} accepted quantities confirmed for ${g.poId}.`,
                                })
                              }}
                            >
                              <Check size={13} />
                              Verify
                            </Button>
                          )}

                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => setSelected(g)}
                            aria-label={`View ${g.id}`}
                          >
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

        <Pagination
          page={safePage}
          pageCount={pageCount}
          total={filtered.length}
          pageSize={PAGE_SIZE}
          onPage={setPage}
        />
      </div>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `Goods receipt ${selected.id}` : ''}
        subtitle={
          selected
            ? `${selected.supplierName} · against ${selected.poId}`
            : undefined
        }
        size="lg"
        footer={
          selected && (
            <>
              <Button
                variant="secondary"
                onClick={() => setSelected(null)}
              >
                Close
              </Button>

              {selected.status === 'Recorded' && (
                <Button
                  variant="primary"
                  onClick={() => {
                    verifyGRN(selected.id)
                    toast('Goods receipt verified', {
                      description: `${selected.id} quantities verified.`,
                    })
                    setSelected(null)
                  }}
                >
                  <Check size={14} />
                  Verify receipt
                </Button>
              )}
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <EntityHeader
                name={selected.supplierName}
                sub={`Received ${fmtDate(selected.date)}`}
              />

              <div className="rounded-xl border border-ink-100 px-4 py-1">
                <DetailRow label="Status">
                  <GRNStatusBadge status={selected.status} />
                </DetailRow>
                <DetailRow label="Linked PO">
                  {selected.poId}
                </DetailRow>
                <DetailRow label="Remarks">
                  {selected.remarks || '—'}
                </DetailRow>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-ink-100">
              <table className="w-full">
                <thead className="bg-ink-50">
                  <tr>
                    <th className="th">Product</th>
                    <th className="th text-right">Received</th>
                    <th className="th text-right">Accepted</th>
                    <th className="th text-right">Damaged</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-ink-100">
                  {selected.items.map((i) => (
                    <tr key={i.productId}>
                      <td className="td text-[12.5px]">
                        {i.name}
                      </td>
                      <td className="td text-right tabular-nums">
                        {i.received}
                      </td>
                      <td className="td text-right font-medium tabular-nums text-brand-800">
                        {i.accepted}
                      </td>
                      <td
                        className={cn(
                          'td text-right tabular-nums',
                          i.damaged > 0
                            ? 'font-medium text-rose-600'
                            : 'text-ink-400'
                        )}
                      >
                        {i.damaged}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Approvals                                                           */
/* ------------------------------------------------------------------ */

function ApprovalsTab() {
  const { state, updatePOStatus } = useStore()
  const { toast } = useToast()

  const [rejectTarget, setRejectTarget] = useState<PurchaseOrder | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const pending = state.purchaseOrders.filter(
    (p) => p.status === 'Pending Approval'
  )

  const recentDecisions = state.purchaseOrders
    .filter((p) => p.status === 'Approved' && p.date >= '2026-11-01')
    .slice(0, 4)

  return (
    <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-ink-100 p-4">
          <div>
            <h3 className="text-sm font-semibold text-ink-900">
              Purchase order approvals
            </h3>
            <p className="mt-1 text-xs text-ink-500">
              Review and approve purchase orders submitted by staff.
            </p>
          </div>

          <Badge tone={pending.length ? 'amber' : 'green'} dot>
            {pending.length} pending
          </Badge>
        </div>

        {pending.length === 0 ? (
          <EmptyState
            icon={<ShieldCheck size={20} />}
            title="No pending approvals"
            description="All submitted purchase orders have been reviewed."
          />
        ) : (
          <div className="divide-y divide-ink-100">
            {pending.map((po) => (
              <div
                key={po.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink-900">
                    {po.id}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-500">
                    {po.supplierName}
                  </p>
                  <p className="mt-1 text-xs text-ink-500">
                    {fmtDate(po.date)} · {po.items.length} items
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink-900">
                    {inr(orderTotals(po.items).total)}
                  </p>
                  <p className="mt-1 text-[11px] text-ink-400">
                    Created by {po.createdBy}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                  <p className="text-[11px] text-ink-400">
                    Approval is a demo action; no accounting entries are posted.
                  </p>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setRejectTarget(po)
                        setRejectReason('')
                      }}
                    >
                      <X size={13} />
                      Reject
                    </Button>

                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        updatePOStatus(po.id, 'Approved')
                        toast(`${po.id} approved`, {
                          description: 'Purchase order cleared for goods receipt.',
                        })
                      }}
                    >
                      <ThumbsUp size={13} />
                      Approve
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="card p-4">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-ink-500">
            This queue
          </p>

          <div className="mt-3 space-y-2.5">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="text-ink-500">Pending approval</span>
              <span className="font-semibold text-amber-700">
                {pending.length}
              </span>
            </div>

            <div className="flex items-center justify-between text-[12.5px]">
              <span className="text-ink-500">Value in queue</span>
              <span className="font-semibold text-ink-900">
                {inr(
                  pending.reduce(
                    (s, p) => s + orderTotals(p.items).total,
                    0
                  )
                )}
              </span>
            </div>

            <div className="flex items-center justify-between text-[12.5px]">
              <span className="text-ink-500">Orders approved (Nov)</span>
              <span className="font-semibold text-brand-800">
                {
                  state.purchaseOrders.filter(
                    (p) =>
                      p.date.startsWith('2026-11') &&
                      (p.status === 'Approved' || p.status === 'Completed')
                  ).length
                }
              </span>
            </div>
          </div>
        </div>

        <div className="card">
          <p className="border-b border-ink-100 px-4 py-3 text-[12px] font-semibold uppercase tracking-wider text-ink-500">
            Recently approved
          </p>

          <div className="divide-y divide-ink-100">
            {recentDecisions.length === 0 && (
              <p className="px-4 py-5 text-[12px] text-ink-400">
                No recent approvals.
              </p>
            )}

            {recentDecisions.map((po) => (
              <div
                key={po.id}
                className="flex items-center justify-between gap-2 px-4 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-medium text-ink-800">
                    {po.id}
                  </p>
                  <p className="truncate text-[10.5px] text-ink-400">
                    {po.supplierName}
                  </p>
                </div>

                <Badge tone="green" dot>
                  Approved
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal
        open={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        title="Reject purchase order"
        subtitle={rejectTarget ? `${rejectTarget.id} · ${rejectTarget.supplierName}` : ''}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRejectTarget(null)}>Cancel</Button>
            <Button
              variant="danger"
              onClick={() => {
                if (!rejectTarget) return
                if (!rejectReason.trim()) {
                  toast('Add a short rejection note', { kind: 'warning' })
                  return
                }
                updatePOStatus(rejectTarget.id, 'Rejected')
                toast(`${rejectTarget.id} rejected`, { description: rejectReason, kind: 'warning' })
                setRejectTarget(null)
                setRejectReason('')
              }}
            >
              <ThumbsDown size={14} /> Confirm rejection
            </Button>
          </>
        }
      >
        <Field label="Reason for rejection" hint="Mock action — recorded only in this browser.">
          <TextArea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. Rates higher than agreed contract price"
          />
        </Field>
      </Modal>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Payments                                                            */
/* ------------------------------------------------------------------ */

const PAYMENT_METHODS: PaymentMethod[] = ['NEFT', 'RTGS', 'Cheque', 'UPI']

function PaymentsTab() {
  const { state, updatePaymentStatus, addPayment } = useStore()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'All' | 'Pending' | 'Processing' | 'Paid'>('All')
  const [selected, setSelected] = useState<SupplierPayment | null>(null)
  const [newOpen, setNewOpen] = useState(false)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.supplierPayments.filter((p) => {
      const matchesQuery = !q || p.id.toLowerCase().includes(q) || p.supplierName.toLowerCase().includes(q) || p.poId.toLowerCase().includes(q)
      const matchesFilter = filter === 'All' || p.status === filter
      return matchesQuery && matchesFilter
    }).sort((a, b) => {
      const rank = { Pending: 0, Processing: 1, Paid: 2 } as const
      if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status]
      return a.dueDate < b.dueDate ? 1 : a.dueDate > b.dueDate ? -1 : 0
    })
  }, [state.supplierPayments, query, filter])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const outstanding = state.supplierPayments.filter((p) => p.status !== 'Paid').reduce((s, p) => s + p.amount, 0)

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-4">
          <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink-500"><Wallet size={13} /> Outstanding payables</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink-900">{inr(outstanding)}</p>
        </div>
        <div className="card p-4">
          <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink-500"><CreditCard size={13} /> Pending records</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink-900">{state.supplierPayments.filter((p) => p.status === 'Pending').length}</p>
        </div>
        <div className="card p-4">
          <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink-500"><Check size={13} /> Settled (demo)</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink-900">{state.supplierPayments.filter((p) => p.status === 'Paid').length}</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-ink-100 p-4">
          <SearchInput value={query} onChange={(v) => { setQuery(v); setPage(1) }} placeholder="Search payment, supplier or PO…" className="w-full sm:max-w-xs" />
          <Select value={filter} onChange={(e) => { setFilter(e.target.value as typeof filter); setPage(1) }} className="w-full sm:w-44" aria-label="Filter payments">
            <option value="All">All payments</option>
            <option value="Pending">Pending</option>
            <option value="Processing">Processing</option>
            <option value="Paid">Paid</option>
          </Select>
          <Button variant="primary" className="ml-auto" onClick={() => setNewOpen(true)}>
            <CreditCard size={15} /> Record payment
          </Button>
        </div>

        {rows.length === 0 ? (
          <EmptyState icon={<Wallet size={20} />} title="No payment records match" description="Adjust the filters or record a new supplier payment." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-ink-100 bg-ink-50/60">
                <tr>
                  <th className="th">Payment ref</th>
                  <th className="th">Supplier</th>
                  <th className="th">Against PO</th>
                  <th className="th">Due date</th>
                  <th className="th text-right">Amount</th>
                  <th className="th">Method</th>
                  <th className="th">Status</th>
                  <th className="th text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {rows.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-ink-50/50">
                    <td className="td font-semibold text-ink-900">{p.id}</td>
                    <td className="td max-w-[200px] truncate text-[12.5px]">{p.supplierName}</td>
                    <td className="td text-[12.5px] text-ink-500">{p.poId}</td>
                    <td className="td">
                      <p className="text-[12.5px] text-ink-600">{fmtDate(p.dueDate)}</p>
                      <p className={cn('text-[10.5px]', p.status !== 'Paid' && p.dueDate < DEMO_TODAY ? 'font-medium text-rose-600' : 'text-ink-400')}>
                        {p.status === 'Paid' ? 'Settled' : dueLabel(p.dueDate)}
                      </p>
                    </td>
                    <td className="td text-right font-medium tabular-nums text-ink-900">{inrExact(p.amount)}</td>
                    <td className="td"><Badge tone="slate">{p.method}</Badge></td>
                    <td className="td"><PaymentStatusBadge status={p.status} /></td>
                    <td className="td text-right">
                      <div className="flex items-center justify-end gap-1">
                        {p.status === 'Pending' && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              updatePaymentStatus(p.id, 'Processing')
                              toast('Payment queued for release', { description: `${p.id} · ${inrExact(p.amount)} marked as processing (demo).`, kind: 'info' })
                            }}
                          >
                            Queue
                          </Button>
                        )}
                        {p.status === 'Processing' && (
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => {
                              updatePaymentStatus(p.id, 'Paid')
                              toast('Demo payment marked as paid', { description: `${p.id} · ${inrExact(p.amount)}. No real funds were transferred.` })
                            }}
                          >
                            <Check size={13} /> Mark paid
                          </Button>
                        )}
                        <button type="button" className="icon-btn" onClick={() => setSelected(p)} aria-label={`View ${p.id}`}>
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

      {/* Payment preview */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `Payment record ${selected.id}` : ''}
        subtitle="Preview only — the prototype does not connect to a bank."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelected(null)}>Close</Button>
            {selected?.status === 'Pending' && (
              <Button
                variant="primary"
                onClick={() => {
                  updatePaymentStatus(selected.id, 'Processing')
                  toast('Payment queued for release', { description: `${selected.id} marked as processing (demo).`, kind: 'info' })
                  setSelected(null)
                }}
              >
                Queue for release
              </Button>
            )}
            {selected?.status === 'Processing' && (
              <Button
                variant="primary"
                onClick={() => {
                  updatePaymentStatus(selected.id, 'Paid')
                  toast('Demo payment marked as paid', { description: `${selected.id} · ${inrExact(selected.amount)}. No real funds were transferred.` })
                  setSelected(null)
                }}
              >
                <Check size={14} /> Mark as paid
              </Button>
            )}
          </>
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="rounded-xl bg-brand-800 p-4 text-white">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/60">Amount payable</p>
              <p className="mt-1 text-[26px] font-semibold tabular-nums">{inrExact(selected.amount)}</p>
              <div className="mt-2 flex items-center gap-2 text-[11.5px] text-white/70">
                <span>{selected.method}</span>
                <span className="text-white/30">·</span>
                <span>{selected.id}</span>
                <PaymentStatusBadge status={selected.status} />
              </div>
            </div>
            <div className="rounded-xl border border-ink-100 px-4 py-1.5">
              <DetailRow label="Supplier">{selected.supplierName}</DetailRow>
              <DetailRow label="Purchase order">{selected.poId}</DetailRow>
              <DetailRow label="Recorded on">{fmtDate(selected.date)}</DetailRow>
              <DetailRow label="Due date">{fmtDate(selected.dueDate)}</DetailRow>
              <DetailRow label="Reference">{selected.reference}</DetailRow>
              <DetailRow label="Note">{selected.note}</DetailRow>
            </div>
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-[11.5px] leading-relaxed text-amber-900 ring-1 ring-inset ring-amber-500/20">
              Status changes here only update the demo workspace. Real payments must be made through your bank or accounting
              system.
            </p>
          </div>
        )}
      </Modal>

      <NewPaymentForm
        open={newOpen}
        onClose={() => setNewOpen(false)}
        onSubmit={(draft) => {
          addPayment(draft)
          toast('Payment record created', { description: `${draft.supplierName} · ${inrExact(draft.amount)} saved as pending (demo).` })
          setNewOpen(false)
        }}
      />
    </div>
  )
}

function NewPaymentForm({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean
  onClose: () => void
  onSubmit: (draft: { supplierName: string; poId: string; dueDate: string; amount: number; method: PaymentMethod; note: string }) => void
}) {
  const { state } = useStore()
  const { toast } = useToast()
  const [supplierName, setSupplierName] = useState('')
  const [poId, setPoId] = useState('')
  const [dueDate, setDueDate] = useState(addDays(DEMO_TODAY, 14))
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<PaymentMethod>('NEFT')
  const [note, setNote] = useState('')

  useEffect(() => {
    if (!open) return
    setSupplierName('')
    setPoId('')
    setDueDate(addDays(DEMO_TODAY, 14))
    setAmount('')
    setMethod('NEFT')
    setNote('')
  }, [open])

  const approvedPOs = state.purchaseOrders.filter((p) => p.status === 'Approved' || p.status === 'Completed')

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Record supplier payment"
      subtitle="Creates a pending payable in the demo workspace."
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            onClick={() => {
              if (!supplierName) return toast('Select a supplier', { kind: 'warning' })
              if (!poId) return toast('Select the purchase order being settled', { kind: 'warning' })
              if (!amount || Number(amount) <= 0) return toast('Enter a valid amount', { kind: 'warning' })
              onSubmit({ supplierName, poId, dueDate, amount: Number(amount), method, note })
            }}
          >
            Save payment record
          </Button>
        </>
      }
    >
      <div className="space-y-3.5">
        <Field label="Supplier" required>
          <Select
            value={supplierName}
            onChange={(e) => {
              setSupplierName(e.target.value)
              setPoId('')
            }}
          >
            <option value="">Select supplier…</option>
            {state.suppliers.map((s) => (
              <option key={s.id} value={s.name}>{s.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Purchase order" required>
          <Select value={poId} onChange={(e) => setPoId(e.target.value)}>
            <option value="">Select open purchase order…</option>
            {approvedPOs
              .filter((p) => !supplierName || p.supplierName === supplierName)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} · {p.supplierName} · {inr(orderTotals(p.items).total)}
                </option>
              ))}
          </Select>
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Amount (₹)" required>
            <TextInput type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
          </Field>
          <Field label="Due date">
            <TextInput type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </Field>
        </div>
        <Field label="Payment method">
          <Select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
            {PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </Select>
        </Field>
        <Field label="Note">
          <TextArea value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Part settlement against September lot" />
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
