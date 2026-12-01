import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, MapPin, Pencil, Phone, Plus, ShoppingCart, UserRound, Users } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import type { Customer, CustomerStatus, CustomerType } from '../types'
import { inr } from '../utils/format'
import { orderTotals } from '../utils/calc'
import { ActiveStatusBadge, InvoiceStatusBadge, SOStatusBadge } from '../components/status'
import { Avatar, Badge, Button, DemoNote, EmptyState, Field, Modal, SearchInput, Select, TextInput } from '../components/ui'
import { cn } from '../utils/cn'

const typeTone = { Retailer: 'blue', Contractor: 'violet', Industrial: 'gold' } as const

export default function Customers() {
  const { state, addCustomer, updateCustomer } = useStore()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'All' | CustomerStatus>('All')
  const [type, setType] = useState<'All' | CustomerType>('All')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Customer | null>(null)
  const [selected, setSelected] = useState<Customer | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.customers.filter((c) => {
      const matchesQuery =
        !q || c.name.toLowerCase().includes(q) || c.contactPerson.toLowerCase().includes(q) || c.location.toLowerCase().includes(q) || c.phone.includes(q)
      const matchesStatus = status === 'All' || c.status === status
      const matchesType = type === 'All' || c.type === type
      return matchesQuery && matchesStatus && matchesType
    })
  }, [state.customers, query, status, type])

  const activeCustomer = selected ? state.customers.find((c) => c.id === selected.id) ?? selected : null
  const customerSOs = activeCustomer ? state.salesOrders.filter((s) => s.customerId === activeCustomer.id) : []
  const customerInvoices = activeCustomer ? state.invoices.filter((i) => i.customerId === activeCustomer.id) : []
  const lifetimeValue = (name: string) =>
    state.salesOrders.filter((s) => s.customerName === name && s.status !== 'Cancelled').reduce((sum, s) => sum + orderTotals(s.items).total, 0)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[21px] font-semibold tracking-tight text-ink-900">Customers</h2>
          <p className="mt-0.5 text-[13px] text-ink-500">Retail counters, contractors and industrial accounts — demo records only.</p>
        </div>
        <div className="flex items-center gap-2">
          <DemoNote>Fictional customer records</DemoNote>
          <Button variant="primary" onClick={() => { setEditing(null); setFormOpen(true) }}>
            <Plus size={15} /> Add customer
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-4">
          <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink-500"><Users size={13} /> Active customers</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink-900">{state.customers.filter((c) => c.status === 'Active').length}</p>
        </div>
        <div className="card p-4">
          <p className="text-[11.5px] font-medium text-ink-500">Sales value (all orders)</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink-900">
            {inr(state.salesOrders.filter((s) => s.status !== 'Cancelled').reduce((s, so) => s + orderTotals(so.items).total, 0))}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-[11.5px] font-medium text-ink-500">Outstanding receivables</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-amber-700">
            {inr(state.invoices.reduce((s, i) => s + (i.total - i.amountPaid), 0))}
          </p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-ink-100 p-4">
          <SearchInput value={query} onChange={setQuery} placeholder="Search customer, contact or location…" className="w-full sm:max-w-sm" />
          <Select value={status} onChange={(e) => setStatus(e.target.value as 'All' | CustomerStatus)} className="w-full sm:w-36" aria-label="Filter by status">
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </Select>
          <Select value={type} onChange={(e) => setType(e.target.value as 'All' | CustomerType)} className="w-full sm:w-40" aria-label="Filter by type">
            <option value="All">All types</option>
            <option value="Retailer">Retailer</option>
            <option value="Contractor">Contractor</option>
            <option value="Industrial">Industrial</option>
          </Select>
          <span className="ml-auto hidden text-[12px] text-ink-500 md:block">{filtered.length} customers</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={<Users size={20} />} title="No customers match" description="Clear the search or adjust the status and type filters." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-ink-100 bg-ink-50/60">
                <tr>
                  <th className="th">Company</th>
                  <th className="th">Contact</th>
                  <th className="th">Phone</th>
                  <th className="th">Location</th>
                  <th className="th">Type</th>
                  <th className="th text-right">Txns</th>
                  <th className="th">Status</th>
                  <th className="th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {filtered.map((c) => (
                  <tr key={c.id} className="transition-colors hover:bg-ink-50/50">
                    <td className="td">
                      <div className="flex items-center gap-2">
                        <Avatar name={c.name} size={32} />
                        <div className="min-w-0">
                          <button type="button" className="truncate text-[13px] font-semibold text-ink-900 hover:text-brand-800" onClick={() => setSelected(c)}>
                            {c.name}
                          </button>
                          <p className="text-[11px] text-ink-400">GSTIN {c.gstin}</p>
                        </div>
                      </div>
                    </td>
                    <td className="td max-w-[140px] truncate text-[12.5px]">{c.contactPerson}</td>
                    <td className="td whitespace-nowrap text-[12.5px] text-ink-600">{c.phone}</td>
                    <td className="td whitespace-nowrap">
                      <span className="flex items-center gap-1 text-[12px] text-ink-600"><MapPin size={11} className="text-ink-300" /> {c.location}</span>
                    </td>
                    <td className="td"><Badge tone={typeTone[c.type]}>{c.type}</Badge></td>
                    <td className="td text-right tabular-nums text-[12.5px]">{c.transactions}</td>
                    <td className="td"><ActiveStatusBadge status={c.status} /></td>
                    <td className="td text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button type="button" className="icon-btn" onClick={() => setSelected(c)} aria-label={`View ${c.name}`}><Eye size={15} /></button>
                        <button type="button" className="icon-btn" onClick={() => { setEditing(c); setFormOpen(true) }} aria-label={`Edit ${c.name}`}><Pencil size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={!!activeCustomer}
        onClose={() => setSelected(null)}
        title={activeCustomer?.name ?? ''}
        subtitle="Customer account · demo data"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelected(null)}>Close</Button>
            <Button
              variant="secondary"
              onClick={() => {
                if (!activeCustomer) return
                setEditing(activeCustomer)
                setSelected(null)
                setFormOpen(true)
              }}
            >
              <Pencil size={14} /> Edit customer
            </Button>
            <Button variant="primary" onClick={() => navigate('/outward?tab=orders&action=new-so')}>
              <ShoppingCart size={14} /> New sales order
            </Button>
          </>
        }
      >
        {activeCustomer && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-ink-100 bg-ink-50/50 p-3.5">
              <Avatar name={activeCustomer.name} size={48} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-ink-900">
                  {activeCustomer.name}
                  <ActiveStatusBadge status={activeCustomer.status} />
                  <Badge tone={typeTone[activeCustomer.type]}>{activeCustomer.type}</Badge>
                </p>
                <p className="mt-0.5 flex flex-wrap gap-x-3 text-[12px] text-ink-500">
                  <span className="flex items-center gap-1"><UserRound size={11} /> {activeCustomer.contactPerson}</span>
                  <span className="flex items-center gap-1"><Phone size={11} /> {activeCustomer.phone}</span>
                  <span className="flex items-center gap-1"><MapPin size={11} /> {activeCustomer.location}</span>
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-ink-100 p-3">
                <p className="text-[10.5px] uppercase tracking-wider text-ink-400">Lifetime value</p>
                <p className="text-[16px] font-semibold tabular-nums text-ink-900">{inr(lifetimeValue(activeCustomer.name))}</p>
              </div>
              <div className="rounded-xl border border-ink-100 p-3">
                <p className="text-[10.5px] uppercase tracking-wider text-ink-400">Sales orders</p>
                <p className="text-[16px] font-semibold tabular-nums text-ink-900">{customerSOs.length}</p>
              </div>
              <div className="rounded-xl border border-ink-100 p-3">
                <p className="text-[10.5px] uppercase tracking-wider text-ink-400">Receivable balance</p>
                <p className="text-[16px] font-semibold tabular-nums text-amber-700">
                  {inr(customerInvoices.reduce((s, i) => s + (i.total - i.amountPaid), 0))}
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="overflow-hidden rounded-xl border border-ink-100">
                <p className="border-b border-ink-100 bg-ink-50/60 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-ink-500">Recent orders</p>
                {customerSOs.length === 0 ? (
                  <p className="px-4 py-5 text-[12px] text-ink-400">No orders recorded.</p>
                ) : (
                  <table className="w-full">
                    <tbody className="divide-y divide-ink-100">
                      {customerSOs.slice(0, 4).map((so) => (
                        <tr key={so.id}>
                          <td className="px-4 py-2.5 text-[12px] font-medium text-ink-900">{so.id}</td>
                          <td className="px-2 py-2.5 text-right text-[12px] tabular-nums">{inr(orderTotals(so.items).total)}</td>
                          <td className="px-4 py-2.5 text-right"><SOStatusBadge status={so.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
              <div className="overflow-hidden rounded-xl border border-ink-100">
                <p className="border-b border-ink-100 bg-ink-50/60 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-ink-500">Invoices</p>
                {customerInvoices.length === 0 ? (
                  <p className="px-4 py-5 text-[12px] text-ink-400">No invoices raised.</p>
                ) : (
                  <table className="w-full">
                    <tbody className="divide-y divide-ink-100">
                      {customerInvoices.slice(0, 4).map((inv) => (
                        <tr key={inv.id}>
                          <td className="px-4 py-2.5 text-[12px] font-medium text-ink-900">{inv.id}</td>
                          <td className="px-2 py-2.5 text-right text-[12px] tabular-nums">{inr(inv.total)}</td>
                          <td className="px-4 py-2.5 text-right"><InvoiceStatusBadge status={inv.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <CustomerForm
        open={formOpen}
        customer={editing}
        onClose={() => setFormOpen(false)}
        onSubmit={(draft) => {
          if (editing) {
            updateCustomer(editing.id, draft)
            toast('Customer updated', { description: draft.name })
          } else {
            addCustomer(draft)
            toast('Customer added', { description: `${draft.name} added to the demo customer master.` })
          }
          setFormOpen(false)
        }}
      />
    </div>
  )
}

function CustomerForm({
  open,
  customer,
  onClose,
  onSubmit,
}: {
  open: boolean
  customer: Customer | null
  onClose: () => void
  onSubmit: (draft: Omit<Customer, 'id' | 'transactions'>) => void
}) {
  const { toast } = useToast()
  const [name, setName] = useState('')
  const [contactPerson, setContactPerson] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [location, setLocation] = useState('')
  const [gstin, setGstin] = useState('')
  const [type, setType] = useState<CustomerType>('Retailer')
  const [status, setStatus] = useState<CustomerStatus>('Active')
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    setName(customer?.name ?? '')
    setContactPerson(customer?.contactPerson ?? '')
    setPhone(customer?.phone ?? '')
    setEmail(customer?.email ?? '')
    setLocation(customer?.location ?? '')
    setGstin(customer?.gstin ?? '')
    setType(customer?.type ?? 'Retailer')
    setStatus(customer?.status ?? 'Active')
    setErrors({})
  }, [open, customer])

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
    onSubmit({ name: name.trim(), contactPerson: contactPerson.trim(), phone: phone.trim(), email: email.trim(), location: location.trim(), gstin: gstin.trim() || 'Demogstin', type, status })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={customer ? 'Edit customer' : 'Add customer'}
      subtitle="Demo customer master — use fictional details only."
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit}>{customer ? 'Save changes' : 'Add customer'}</Button>
        </>
      }
    >
      <div className="space-y-3.5">
        <Field label="Company name" required error={errors.name}>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Example Traders (demo)" />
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
          <Field label="Customer type">
            <Select value={type} onChange={(e) => setType(e.target.value as CustomerType)}>
              <option value="Retailer">Retailer</option>
              <option value="Contractor">Contractor</option>
              <option value="Industrial">Industrial</option>
            </Select>
          </Field>
          <Field label="Status">
            <Select value={status} onChange={(e) => setStatus(e.target.value as CustomerStatus)}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </Select>
          </Field>
        </div>
        <Field label="GSTIN" hint="Demo placeholder only.">
          <TextInput value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="33DEMO…" />
        </Field>
        <p className={cn('rounded-lg bg-ink-50 px-3 py-2 text-[11.5px] leading-relaxed text-ink-500 ring-1 ring-inset ring-ink-100')}>
          These records are illustrative for the Phase 1 prototype. Replace with live customer data during implementation.
        </p>
      </div>
    </Modal>
  )
}
