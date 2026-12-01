import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, Eye, MapPin, Pencil, Phone, Plus, ShoppingBag, Truck, UserRound } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import type { Supplier, SupplierStatus } from '../types'
import { inr } from '../utils/format'
import { orderTotals } from '../utils/calc'
import { ActiveStatusBadge, POStatusBadge } from '../components/status'
import { Avatar, Button, DemoNote, EmptyState, Field, Modal, SearchInput, Select, TextInput } from '../components/ui'
import { DetailRow } from '../components/OrderDetail'
import { cn } from '../utils/cn'

export default function Suppliers() {
  const { state, addSupplier, updateSupplier } = useStore()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'All' | SupplierStatus>('All')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Supplier | null>(null)
  const [selected, setSelected] = useState<Supplier | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.suppliers.filter((s) => {
      const matchesQuery =
        !q || s.name.toLowerCase().includes(q) || s.contactPerson.toLowerCase().includes(q) || s.location.toLowerCase().includes(q) || s.phone.includes(q)
      const matchesStatus = status === 'All' || s.status === status
      return matchesQuery && matchesStatus
    })
  }, [state.suppliers, query, status])

  const activeSupplier = selected ? state.suppliers.find((s) => s.id === selected.id) ?? selected : null
  const supplierPOs = activeSupplier ? state.purchaseOrders.filter((p) => p.supplierId === activeSupplier.id) : []
  const supplierPayables = activeSupplier ? state.supplierPayments.filter((p) => p.supplierName === activeSupplier.name) : []

  const spendBySupplier = (name: string) =>
    state.purchaseOrders.filter((p) => p.supplierName === name && p.status !== 'Draft' && p.status !== 'Rejected').reduce((s, p) => s + orderTotals(p.items).total, 0)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[21px] font-semibold tracking-tight text-ink-900">Suppliers</h2>
          <p className="mt-0.5 text-[13px] text-ink-500">Vendor master for the electrical trading desk. All entities are fictional demo records.</p>
        </div>
        <div className="flex items-center gap-2">
          <DemoNote>Fictional supplier records</DemoNote>
          <Button variant="primary" onClick={() => { setEditing(null); setFormOpen(true) }}>
            <Plus size={15} /> Add supplier
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-4">
          <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink-500"><Truck size={13} /> Active suppliers</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink-900">{state.suppliers.filter((s) => s.status === 'Active').length}</p>
        </div>
        <div className="card p-4">
          <p className="text-[11.5px] font-medium text-ink-500">Purchase value (approved)</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink-900">
            {inr(state.purchaseOrders.filter((p) => p.status !== 'Draft' && p.status !== 'Rejected').reduce((s, p) => s + orderTotals(p.items).total, 0))}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-[11.5px] font-medium text-ink-500">Total transactions</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink-900">{state.suppliers.reduce((s, x) => s + x.transactions, 0)}</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-ink-100 p-4">
          <SearchInput value={query} onChange={setQuery} placeholder="Search supplier, contact or location…" className="w-full sm:max-w-sm" />
          <Select value={status} onChange={(e) => setStatus(e.target.value as 'All' | SupplierStatus)} className="w-full sm:w-40" aria-label="Filter suppliers">
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </Select>
          <span className="ml-auto hidden text-[12px] text-ink-500 md:block">{filtered.length} suppliers</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={<Truck size={20} />} title="No suppliers match" description="Try clearing the search or status filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-ink-100 bg-ink-50/60">
                <tr>
                  <th className="th">Company</th>
                  <th className="th">Contact</th>
                  <th className="th">Phone</th>
                  <th className="th">Location</th>
                  <th className="th text-right">Txns</th>
                  <th className="th">Status</th>
                  <th className="th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {filtered.map((s) => (
                  <tr key={s.id} className="transition-colors hover:bg-ink-50/50">
                    <td className="td">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={s.name} size={34} />
                        <div className="min-w-0">
                          <button type="button" className="truncate text-[13px] font-semibold text-ink-900 hover:text-brand-800" onClick={() => setSelected(s)}>
                            {s.name}
                          </button>
                          <p className="text-[11px] text-ink-400">GSTIN {s.gstin}</p>
                        </div>
                      </div>
                    </td>
                    <td className="td max-w-[140px] truncate text-[12.5px]">{s.contactPerson}</td>
                    <td className="td whitespace-nowrap text-[12.5px] text-ink-600">{s.phone}</td>
                    <td className="td whitespace-nowrap">
                      <span className="flex items-center gap-1 text-[12px] text-ink-600"><MapPin size={11} className="text-ink-300" /> {s.location}</span>
                    </td>
                    <td className="td text-right tabular-nums text-[12.5px]">{s.transactions}</td>
                    <td className="td"><ActiveStatusBadge status={s.status} /></td>
                    <td className="td text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button type="button" className="icon-btn" onClick={() => setSelected(s)} aria-label={`View ${s.name}`}><Eye size={15} /></button>
                        <button type="button" className="icon-btn" onClick={() => { setEditing(s); setFormOpen(true) }} aria-label={`Edit ${s.name}`}><Pencil size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Supplier drawer */}
      <Modal
        open={!!activeSupplier}
        onClose={() => setSelected(null)}
        title={activeSupplier?.name ?? ''}
        subtitle="Supplier master record · demo data"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelected(null)}>Close</Button>
            <Button
              variant="secondary"
              onClick={() => {
                if (!activeSupplier) return
                setEditing(activeSupplier)
                setSelected(null)
                setFormOpen(true)
              }}
            >
              <Pencil size={14} /> Edit supplier
            </Button>
            <Button variant="primary" onClick={() => navigate('/inward?tab=orders&action=new-po')}>
              <ShoppingBag size={14} /> Raise purchase order
            </Button>
          </>
        }
      >
        {activeSupplier && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-ink-100 bg-ink-50/50 p-3.5">
              <Avatar name={activeSupplier.name} size={48} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-[15px] font-semibold text-ink-900">
                  {activeSupplier.name} <ActiveStatusBadge status={activeSupplier.status} />
                </p>
                <p className="mt-0.5 flex flex-wrap gap-x-3 text-[12px] text-ink-500">
                  <span className="flex items-center gap-1"><UserRound size={11} /> {activeSupplier.contactPerson}</span>
                  <span className="flex items-center gap-1"><Phone size={11} /> {activeSupplier.phone}</span>
                  <span className="flex items-center gap-1"><MapPin size={11} /> {activeSupplier.location}</span>
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-ink-100 p-3">
                <p className="text-[10.5px] uppercase tracking-wider text-ink-400">Lifetime spend</p>
                <p className="text-[16px] font-semibold tabular-nums text-ink-900">{inr(spendBySupplier(activeSupplier.name))}</p>
              </div>
              <div className="rounded-xl border border-ink-100 p-3">
                <p className="text-[10.5px] uppercase tracking-wider text-ink-400">Purchase orders</p>
                <p className="text-[16px] font-semibold tabular-nums text-ink-900">{supplierPOs.length}</p>
              </div>
              <div className="rounded-xl border border-ink-100 p-3">
                <p className="text-[10.5px] uppercase tracking-wider text-ink-400">Open payables</p>
                <p className="text-[16px] font-semibold tabular-nums text-amber-700">
                  {inr(supplierPayables.filter((p) => p.status !== 'Paid').reduce((s, p) => s + p.amount, 0))}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-ink-100 px-4 py-1.5">
              <DetailRow label="Email">{activeSupplier.email}</DetailRow>
              <DetailRow label="GSTIN">{activeSupplier.gstin}</DetailRow>
              <DetailRow label="Recorded transactions">{activeSupplier.transactions}</DetailRow>
            </div>

            <div className="overflow-hidden rounded-xl border border-ink-100">
              <p className="border-b border-ink-100 bg-ink-50/60 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-ink-500">Recent purchase orders</p>
              {supplierPOs.length === 0 ? (
                <p className="px-4 py-5 text-[12px] text-ink-400">No purchase orders against this supplier yet.</p>
              ) : (
                <table className="w-full">
                  <tbody className="divide-y divide-ink-100">
                    {supplierPOs.slice(0, 5).map((po) => (
                      <tr key={po.id}>
                        <td className="px-4 py-2.5 text-[12px] font-medium text-ink-900">{po.id}</td>
                        <td className="px-2 py-2.5 text-[11.5px] text-ink-500">{po.date}</td>
                        <td className="px-2 py-2.5 text-right text-[12px] font-medium tabular-nums">{inr(orderTotals(po.items).total)}</td>
                        <td className="px-4 py-2.5 text-right"><POStatusBadge status={po.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </Modal>

      <SupplierForm
        open={formOpen}
        supplier={editing}
        onClose={() => setFormOpen(false)}
        onSubmit={(draft) => {
          if (editing) {
            updateSupplier(editing.id, draft)
            toast('Supplier updated', { description: draft.name })
          } else {
            addSupplier(draft)
            toast('Supplier added', { description: `${draft.name} added to the demo vendor master.` })
          }
          setFormOpen(false)
        }}
      />
    </div>
  )
}

function SupplierForm({
  open,
  supplier,
  onClose,
  onSubmit,
}: {
  open: boolean
  supplier: Supplier | null
  onClose: () => void
  onSubmit: (draft: Omit<Supplier, 'id' | 'transactions'>) => void
}) {
  const { toast } = useToast()
  const [name, setName] = useState('')
  const [contactPerson, setContactPerson] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [location, setLocation] = useState('')
  const [gstin, setGstin] = useState('')
  const [status, setStatus] = useState<SupplierStatus>('Active')
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    setName(supplier?.name ?? '')
    setContactPerson(supplier?.contactPerson ?? '')
    setPhone(supplier?.phone ?? '')
    setEmail(supplier?.email ?? '')
    setLocation(supplier?.location ?? '')
    setGstin(supplier?.gstin ?? '')
    setStatus(supplier?.status ?? 'Active')
    setErrors({})
  }, [open, supplier])

  function submit() {
    const next: Record<string, string> = {}
    if (!name.trim()) next.name = 'Company name is required.'
    if (!contactPerson.trim()) next.contactPerson = 'Contact person is required.'
    if (!/^[+\d][\d\s-]{7,}$/.test(phone.trim())) next.phone = 'Enter a valid phone number.'
    if (!location.trim()) next.location = 'Location is required.'
    if (email && !/^\S+@\S+\.\S+$/.test(email)) next.email = 'Enter a valid email address.'
    setErrors(next)
    if (Object.keys(next).length > 0) {
      toast('Please complete the highlighted fields', { kind: 'warning' })
      return
    }
    onSubmit({ name: name.trim(), contactPerson: contactPerson.trim(), phone: phone.trim(), email: email.trim(), location: location.trim(), gstin: gstin.trim() || 'Demogstin', status })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={supplier ? 'Edit supplier' : 'Add supplier'}
      subtitle="Demo vendor master — do not add real business partner details."
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit}>{supplier ? 'Save changes' : 'Add supplier'}</Button>
        </>
      }
    >
      <div className="space-y-3.5">
        <Field label="Company name" required error={errors.name}>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Example Electricals (demo)" />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Contact person" required error={errors.contactPerson}>
            <TextInput value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
          </Field>
          <Field label="Phone" required error={errors.phone}>
            <TextInput value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 …" />
          </Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Email" error={errors.email}>
            <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Location" required error={errors.location}>
            <TextInput value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, State" />
          </Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="GSTIN" hint="Demo placeholder only.">
            <TextInput value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="33DEMO…" />
          </Field>
          <Field label="Status">
            <Select value={status} onChange={(e) => setStatus(e.target.value as SupplierStatus)}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </Select>
          </Field>
        </div>
        <div className={cn('flex items-start gap-2 rounded-lg px-3 py-2 text-[11.5px] leading-relaxed ring-1 ring-inset', 'bg-ink-50 text-ink-500 ring-ink-100')}>
          <Building2 size={13} className="mt-0.5 shrink-0" />
          Brand names such as Crompton, Havells or Polycab in the catalogue illustrate product lines only — they are not represented as
          suppliers.
        </div>
      </div>
    </Modal>
  )
}
