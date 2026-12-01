import { useEffect, useState } from 'react'
import { Bell, Building2, Database, FileText, RotateCcw, Save, ShieldCheck, Palette, Check } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import { Button, DemoNote, Field, Modal, Select, TextInput } from '../components/ui'
import { fmtDate } from '../utils/format'
import { cn } from '../utils/cn'
import { THEME_PRESETS, useTheme } from '../context/ThemeContext'

export default function SettingsPage() {
  const { state, updateSettings, resetDemo } = useStore()
  const { toast } = useToast()
  const { theme, setTheme, resetTheme } = useTheme()
  const [form, setForm] = useState(state.settings)
  const [resetOpen, setResetOpen] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    setForm(state.settings)
  }, [state.settings])

  const dirty = JSON.stringify(form) !== JSON.stringify(state.settings)

  function save() {
    const next: Record<string, string> = {}
    if (!form.companyName.trim()) next.companyName = 'Company name is required.'
    if (!form.city.trim()) next.city = 'City is required.'
    if (form.lowStockThreshold < 0) next.lowStockThreshold = 'Threshold cannot be negative.'
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.'
    setErrors(next)
    if (Object.keys(next).length > 0) {
      toast('Settings not saved', { description: Object.values(next)[0], kind: 'warning' })
      return
    }
    updateSettings(form)
    toast('Settings saved', { description: 'Company profile and demo preferences updated locally.' })
  }

  const demoRecords =
    state.products.length +
    state.suppliers.length +
    state.customers.length +
    state.purchaseOrders.length +
    state.grns.length +
    state.supplierPayments.length +
    state.salesOrders.length +
    state.invoices.length +
    state.shipments.length

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[21px] font-semibold tracking-tight text-ink-900">Settings</h2>
          <p className="mt-0.5 text-[13px] text-ink-500">Company profile used across documents, plus demo preferences.</p>
        </div>
        <div className="flex items-center gap-2">
          <DemoNote>Local demo configuration</DemoNote>
          <Button variant="primary" onClick={save} disabled={!dirty}>
            <Save size={14} /> Save changes
          </Button>
        </div>
      </div>

      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Palette size={17} className="text-brand-700" />
            <div>
              <h3 className="text-[14px] font-semibold text-ink-900">Appearance & theme</h3>
              <p className="mt-0.5 text-[11.5px] text-ink-500">Personalize the colours used across the business workspace, including navigation, actions and charts.</p>
            </div>
          </div>
          <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[10.5px] font-semibold text-brand-800">Saved automatically</span>
        </div>
        <div className="grid gap-5 p-5 lg:grid-cols-[1.2fr_.8fr]">
          <div>
            <p className="mb-2.5 text-[12px] font-semibold text-ink-700">Choose a colour style</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {THEME_PRESETS.map((preset) => (
                <button key={preset.name} type="button" onClick={() => setTheme(preset)} className={cn('flex items-center gap-2 rounded-xl border p-2.5 text-left transition-all', theme.name === preset.name && theme.primary === preset.primary ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-600/10' : 'border-ink-100 hover:border-ink-300')}>
                  <span className="flex h-8 w-8 shrink-0 overflow-hidden rounded-full ring-1 ring-black/10">
                    <span className="h-full w-1/2" style={{ backgroundColor: preset.primary }} />
                    <span className="h-full w-1/2" style={{ backgroundColor: preset.accent }} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11.5px] font-semibold text-ink-800">{preset.name}</span>
                    <span className="block text-[10px] text-ink-400">Preset palette</span>
                  </span>
                  {theme.name === preset.name && theme.primary === preset.primary ? <Check size={14} className="text-brand-700" /> : null}
                </button>
              ))}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="flex items-center justify-between gap-3 rounded-xl border border-ink-100 p-3">
                <span><span className="block text-[12px] font-semibold text-ink-800">Primary colour</span><span className="text-[10.5px] text-ink-400">Sidebar, buttons, highlights</span></span>
                <input aria-label="Choose primary colour" type="color" value={theme.primary} onChange={(e) => setTheme({ name: 'Custom', primary: e.target.value, accent: theme.accent })} className="h-9 w-12 cursor-pointer rounded-lg border-0 bg-transparent" />
              </label>
              <label className="flex items-center justify-between gap-3 rounded-xl border border-ink-100 p-3">
                <span><span className="block text-[12px] font-semibold text-ink-800">Accent colour</span><span className="text-[10.5px] text-ink-400">Active indicators, details</span></span>
                <input aria-label="Choose accent colour" type="color" value={theme.accent} onChange={(e) => setTheme({ name: 'Custom', primary: theme.primary, accent: e.target.value })} className="h-9 w-12 cursor-pointer rounded-lg border-0 bg-transparent" />
              </label>
            </div>
            <button type="button" onClick={resetTheme} className="mt-3 text-[11.5px] font-semibold text-brand-700 hover:text-brand-900">Reset to Forest Green & Gold</button>
          </div>
          <div className="rounded-2xl border border-ink-100 bg-paper p-4">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-ink-500">Live preview · {theme.name}</p>
            <div className="overflow-hidden rounded-xl border border-black/5 bg-white shadow-card">
              <div className="flex min-h-[150px]">
                <div className="w-[31%] p-3 text-white" style={{ backgroundColor: theme.primary }}>
                  <div className="mb-5 text-[10px] font-bold">SGA</div>
                  <div className="rounded-lg px-2 py-1.5 text-[10px] font-semibold" style={{ backgroundColor: 'rgba(255,255,255,.18)', boxShadow: `inset 3px 0 0 ${theme.accent}` }}>Dashboard</div>
                  <div className="mt-2 px-2 text-[9px] text-white/70">Inward</div>
                  <div className="mt-2 px-2 text-[9px] text-white/70">Outward</div>
                </div>
                <div className="flex-1 p-3">
                  <div className="mb-3 text-[11px] font-bold text-ink-800">Business overview</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg border border-ink-100 p-2"><div className="text-[9px] text-ink-400">Sales</div><div className="mt-1 text-[13px] font-bold text-ink-900">₹2.4L</div><div className="mt-1 h-1.5 rounded-full" style={{ backgroundColor: theme.primary }} /></div>
                    <div className="rounded-lg border border-ink-100 p-2"><div className="text-[9px] text-ink-400">Payments</div><div className="mt-1 text-[13px] font-bold text-ink-900">₹67K</div><div className="mt-1 h-1.5 rounded-full" style={{ backgroundColor: theme.accent }} /></div>
                  </div>
                  <button type="button" className="mt-3 rounded-lg px-3 py-1.5 text-[9px] font-semibold text-white" style={{ backgroundColor: theme.primary }}>Create order</button>
                </div>
              </div>
            </div>
            <p className="mt-2 text-[10.5px] leading-relaxed text-ink-400">Your selection updates the interface immediately and remains saved in this browser after refresh.</p>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <div className="card">
            <div className="flex items-center gap-2 border-b border-ink-100 px-5 py-3.5">
              <Building2 size={16} className="text-brand-700" />
              <h3 className="text-[13px] font-semibold text-ink-900">Company profile</h3>
            </div>
            <div className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Company name" required error={errors.companyName}>
                  <TextInput value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
                </Field>
                <Field label="Office phone">
                  <TextInput value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </Field>
              </div>
              <Field label="Company tagline">
                <TextInput value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
              </Field>
              <Field label="Address line">
                <TextInput value={form.addressLine} onChange={(e) => setForm({ ...form, addressLine: e.target.value })} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="City" required error={errors.city}>
                  <TextInput value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                </Field>
                <Field label="State">
                  <TextInput value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
                </Field>
                <Field label="PIN code">
                  <TextInput value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Billing email" error={errors.email}>
                  <TextInput value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </Field>
                <Field label="GSTIN">
                  <TextInput value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} />
                </Field>
                <Field label="Udyam registration">
                  <TextInput value={form.udyamRegistration} onChange={(e) => setForm({ ...form, udyamRegistration: e.target.value })} />
                </Field>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-2 border-b border-ink-100 px-5 py-3.5">
              <FileText size={16} className="text-brand-700" />
              <h3 className="text-[13px] font-semibold text-ink-900">Documents & inventory</h3>
            </div>
            <div className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Invoice number prefix" hint="Used when generating new demo invoices.">
                  <TextInput value={form.invoicePrefix} onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value.toUpperCase() })} />
                </Field>
                <Field label="Low-stock threshold" error={errors.lowStockThreshold}>
                  <TextInput
                    type="number"
                    min={0}
                    value={form.lowStockThreshold}
                    onChange={(e) => setForm({ ...form, lowStockThreshold: Number(e.target.value) })}
                  />
                </Field>
              </div>
              <Field label="Default tax rate">
                <Select value="18" disabled>
                  <option value="18">GST 18% — electrical goods (demo default)</option>
                </Select>
              </Field>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-2 border-b border-ink-100 px-5 py-3.5">
              <Bell size={16} className="text-brand-700" />
              <h3 className="text-[13px] font-semibold text-ink-900">Notification preferences (demo)</h3>
            </div>
            <div className="divide-y divide-ink-100">
              {(
                [
                  ['lowStock', 'Low stock alerts', 'Highlight catalogue lines below the reorder threshold.'],
                  ['approvals', 'Approval reminders', 'Surface purchase orders waiting on the purchase desk.'],
                  ['payments', 'Payment due reminders', 'Show overdue supplier payables on the dashboard.'],
                ] as const
              ).map(([key, label, desc]) => (
                <label key={key} className="flex cursor-pointer items-center justify-between gap-4 px-5 py-3.5">
                  <span>
                    <span className="block text-[12.5px] font-medium text-ink-900">{label}</span>
                    <span className="block text-[11.5px] text-ink-400">{desc}</span>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={form.notifications[key]}
                    onClick={() =>
                      setForm({
                        ...form,
                        notifications: { ...form.notifications, [key]: !form.notifications[key] },
                      })
                    }
                    className={cn(
                      'relative h-5 w-9 shrink-0 rounded-full transition-colors',
                      form.notifications[key] ? 'bg-brand-700' : 'bg-ink-200',
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all',
                        form.notifications[key] ? 'left-[18px]' : 'left-0.5',
                      )}
                    />
                  </button>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card p-5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-500">
              <ShieldCheck size={13} className="text-brand-600" /> Prototype status
            </p>
            <div className="mt-3 space-y-2 text-[12px]">
              <Row label="Release" value="Phase 1 · Frontend demo" />
              <Row label="Data storage" value="Browser localStorage" />
              <Row label="Backend" value="Not connected" />
              <Row label="Payments" value="Simulated only" />
              <Row label="Demo records" value={String(demoRecords)} />
              <Row label="Snapshot date" value={fmtDate('2026-11-28')} />
            </div>
          </div>

          <div className="card p-5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-500">
              <Database size={13} className="text-brand-600" /> Workspace data
            </p>
            <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
              Demo changes (new orders, GRNs, status updates, catalogue edits) are stored in this browser only. Clearing your
              browser storage or resetting below restores the seeded sample data.
            </p>
            <Button variant="secondary" className="mt-3 w-full" onClick={() => setResetOpen(true)}>
              <RotateCcw size={14} /> Reset all demo data
            </Button>
          </div>

          <div className="card border-amber-200 bg-amber-50/60 p-5">
            <p className="text-[12px] font-semibold text-amber-900">Important for presentations</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-amber-900/80">
              Brand names in the catalogue (Crompton, Havells, Panasonic, Schneider Electric, Siemens, Philips, ABB, Polycab,
              Legrand) illustrate product categories. All suppliers, customers, amounts and transactions are fictional.
            </p>
          </div>
        </div>
      </div>

      {dirty && (
        <div className="sticky bottom-4 z-20 flex items-center justify-between gap-3 rounded-xl border border-ink-200 bg-white px-4 py-2.5 shadow-pop">
          <p className="text-[12px] text-ink-600">You have unsaved settings changes.</p>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setForm(state.settings)}>Discard</Button>
            <Button size="sm" variant="primary" onClick={save}><Save size={13} /> Save</Button>
          </div>
        </div>
      )}

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset demo workspace?"
        subtitle="Restores seeded sample data and clears your local changes."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetOpen(false)}>Cancel</Button>
            <Button
              variant="danger"
              onClick={() => {
                resetDemo()
                setResetOpen(false)
                toast('Demo workspace reset', { description: 'All modules restored to seeded sample records.' })
              }}
            >
              <RotateCcw size={14} /> Reset demo data
            </Button>
          </>
        }
      >
        <p className="text-[13px] leading-relaxed text-ink-600">
          This cannot be undone. Newly added orders, receipts, payments, products, suppliers and customers created in this
          browser will be removed.
        </p>
      </Modal>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-ink-500">{label}</span>
      <span className="text-right font-medium text-ink-800">{value}</span>
    </div>
  )
}
