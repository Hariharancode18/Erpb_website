import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Download, FileBarChart, Printer } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import { CategoryDonut, HorizontalBars, PurchaseSalesChart, SalesTrendChart } from '../components/Charts'
import { monthlySeries, revenueByCategory, supplierSpend, topCustomers } from '../utils/analytics'
import { fmtDate, inr, inrCompact, monthBuckets } from '../utils/format'
import { Badge, Button, DemoNote, SectionHeader, Select } from '../components/ui'
import { InvoiceStatusBadge, PaymentStatusBadge } from '../components/status'
import { cn } from '../utils/cn'

type Period = '3' | '6'

export default function Reports() {
  const { state } = useStore()
  const { toast } = useToast()
  const [period, setPeriod] = useState<Period>('6')

  const series = useMemo(() => monthlySeries(state, Number(period)), [state, period])
  const categoryData = useMemo(() => revenueByCategory(state), [state])
  const customers = useMemo(() => topCustomers(state, 5), [state])
  const supplierData = useMemo(() => supplierSpend(state, 5), [state])

  const totals = series.reduce(
    (acc, s) => ({ purchase: acc.purchase + s.purchase, sales: acc.sales + s.sales }),
    { purchase: 0, sales: 0 },
  )
  const grossMargin = totals.sales - totals.purchase
  const marginPct = totals.sales > 0 ? (grossMargin / totals.sales) * 100 : 0

  const paymentSummary = state.supplierPayments.reduce(
    (acc, p) => {
      acc[p.status] += p.amount
      acc.count += 1
      return acc
    },
    { Paid: 0, Pending: 0, Processing: 0, count: 0 } as Record<string, number>,
  )

  const shipmentSummary = ['Preparing', 'In Transit', 'Delayed', 'Delivered'].map((status) => ({
    status,
    count: state.shipments.filter((s) => s.status === status).length,
  }))

  const catTable = monthBuckets(Number(period))
  const overdueInvoices = state.invoices.filter((i) => i.status === 'Overdue' || (i.status !== 'Paid' && i.dueDate < '2026-11-28'))
  const openPayables = state.supplierPayments.filter((p) => p.status !== 'Paid')

  function exportCsv() {
    const header = 'Month,Purchases (INR),Sales (INR)\n'
    const rows = series.map((s) => `${s.key},${s.purchase},${s.sales}`).join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sga-demo-monthly-summary-${period}m.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast('Monthly summary exported', { description: 'CSV contains illustrative demo figures only.' })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[21px] font-semibold tracking-tight text-ink-900">Reports & analysis</h2>
          <p className="mt-0.5 text-[13px] text-ink-500">Sample trading summaries as of {fmtDate('2026-11-28')} — all figures illustrative.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DemoNote>Demo reporting module</DemoNote>
          <Select value={period} onChange={(e) => setPeriod(e.target.value as Period)} className="w-36" aria-label="Reporting period">
            <option value="3">Last 3 months</option>
            <option value="6">Last 6 months</option>
          </Select>
          <Button variant="secondary" onClick={exportCsv}>
            <Download size={14} /> Export CSV
          </Button>
          <Button variant="primary" onClick={() => window.print()}>
            <Printer size={14} /> Print
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryTile label="Purchases" value={inrCompact(totals.purchase)} sub={`${period} month total, approved POs`} tone="text-ink-900" />
        <SummaryTile label="Sales" value={inrCompact(totals.sales)} sub={`${period} month total, booked SOs`} tone="text-ink-900" />
        <SummaryTile
          label="Gross trade margin"
          value={inrCompact(grossMargin)}
          sub={`${marginPct.toFixed(1)}% of sales · illustrative`}
          tone={grossMargin >= 0 ? 'text-brand-800' : 'text-rose-600'}
          icon={grossMargin >= 0 ? <ArrowUpRight size={14} className="text-brand-600" /> : <ArrowDownRight size={14} className="text-rose-500" />}
        />
        <SummaryTile label="Open receivables" value={inrCompact(state.invoices.reduce((s, i) => s + (i.total - i.amountPaid), 0))} sub={`${overdueInvoices.length} invoices past due`} tone="text-amber-700" />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="card xl:col-span-2">
          <SectionHeader title="Purchase vs sales" subtitle="Value of approved purchase orders against booked sales orders" />
          <div className="px-3 pb-4">
            <PurchaseSalesChart data={series} height={300} />
          </div>
        </div>
        <div className="card">
          <SectionHeader title="Sales by category" subtitle="Share of order value by product group" />
          <CategoryDonut data={categoryData} height={230} />
          <div className="space-y-1.5 px-4 pb-4">
            {categoryData.slice(0, 4).map((c, i) => (
              <div key={c.name} className="flex items-center justify-between gap-2 text-[11.5px]">
                <span className="flex min-w-0 items-center gap-1.5 text-ink-600">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: ['#245C32', '#D9A62E', '#5E9A6C', '#98A29D'][i] }} />
                  <span className="truncate">{c.name}</span>
                </span>
                <span className="font-medium tabular-nums text-ink-800">{inrCompact(c.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card">
          <SectionHeader title="Monthly sales trend" subtitle="Illustrative sales order value by month" />
          <div className="px-3 pb-4">
            <SalesTrendChart data={series} height={240} />
          </div>
        </div>
        <div className="card">
          <SectionHeader title="Top customers by billing" subtitle="Invoice value in the demo dataset" />
          <div className="px-2 pb-3">
            <HorizontalBars data={customers} height={240} color="#245C32" />
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="card overflow-hidden lg:col-span-2">
          <SectionHeader title="Period summary table" subtitle="Month-wise purchase, sales and margin (₹)" />
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-y border-ink-100 bg-ink-50/60">
                <tr>
                  <th className="th">Month</th>
                  <th className="th text-right">Purchases</th>
                  <th className="th text-right">Sales</th>
                  <th className="th text-right">Margin</th>
                  <th className="th text-right">Margin %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {series.map((s) => {
                  const margin = s.sales - s.purchase
                  return (
                    <tr key={s.key} className="hover:bg-ink-50/40">
                      <td className="td text-[12.5px] font-medium text-ink-800">
                        {catTable.find((m) => m.key === s.key)?.label ?? s.month}{' '}
                        <span className="text-ink-400">{s.key.slice(0, 4)}</span>
                      </td>
                      <td className="td text-right tabular-nums">{inr(s.purchase)}</td>
                      <td className="td text-right tabular-nums">{inr(s.sales)}</td>
                      <td className={cn('td text-right font-medium tabular-nums', margin >= 0 ? 'text-brand-800' : 'text-rose-600')}>{inr(margin)}</td>
                      <td className={cn('td text-right tabular-nums', margin >= 0 ? 'text-brand-700' : 'text-rose-600')}>
                        {s.sales > 0 ? `${((margin / s.sales) * 100).toFixed(1)}%` : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card overflow-hidden">
          <SectionHeader title="Supplier spend" subtitle="Top vendors by purchase value" />
          <div className="px-2 pb-2">
            <HorizontalBars data={supplierData} height={210} color="#5E9A6C" />
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <SectionHeader title="Payment summary" subtitle="Supplier payables by status (demo)" />
          <div className="grid grid-cols-3 divide-x divide-ink-100 border-y border-ink-100">
            {(['Paid', 'Processing', 'Pending'] as const).map((s) => (
              <div key={s} className="px-4 py-3">
                <PaymentStatusBadge status={s} />
                <p className="mt-1.5 text-[15px] font-semibold tabular-nums text-ink-900">{inrCompact(paymentSummary[s] ?? 0)}</p>
                <p className="text-[10.5px] text-ink-400">{state.supplierPayments.filter((p) => p.status === s).length} records</p>
              </div>
            ))}
          </div>
          <div className="divide-y divide-ink-100">
            {openPayables.slice(0, 4).map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-medium text-ink-800">{p.supplierName}</p>
                  <p className="text-[10.5px] text-ink-400">{p.id} · due {fmtDate(p.dueDate)}</p>
                </div>
                <span className="text-[12px] font-semibold tabular-nums text-ink-900">{inr(p.amount)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card overflow-hidden">
          <SectionHeader title="Shipment summary" subtitle="Dispatch pipeline across the demo dataset" />
          <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
            {shipmentSummary.map((s) => (
              <div key={s.status} className="rounded-xl bg-ink-50 p-3 ring-1 ring-inset ring-ink-100">
                <p className="text-[10.5px] font-medium uppercase tracking-wider text-ink-400">{s.status}</p>
                <p className="mt-0.5 text-[19px] font-semibold tabular-nums text-ink-900">{s.count}</p>
              </div>
            ))}
          </div>
          <div className="border-t border-ink-100 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">Invoices needing follow-up</p>
            <div className="mt-2 space-y-1.5">
              {overdueInvoices.slice(0, 3).map((inv) => (
                <div key={inv.id} className="flex items-center justify-between gap-2 text-[11.5px]">
                  <span className="truncate text-ink-600">{inv.id} · {inv.customerName}</span>
                  <span className="flex items-center gap-2">
                    <span className="font-medium tabular-nums text-ink-900">{inr(inv.total - inv.amountPaid)}</span>
                    <InvoiceStatusBadge status={inv.status} />
                  </span>
                </div>
              ))}
              {overdueInvoices.length === 0 && <p className="text-[11.5px] text-ink-400">No overdue invoices.</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-ink-100 bg-white px-4 py-3 text-[11.5px] text-ink-500">
        <FileBarChart size={14} className="mt-0.5 shrink-0 text-ink-400" />
        Reports are computed live from the demo workspace in this browser. Stock, sales and payment results are indicative and
        must not be used for statutory or tax filing purposes.
        <Badge tone="slate" >v1</Badge>
      </div>
    </div>
  )
}

function SummaryTile({
  label,
  value,
  sub,
  tone,
  icon,
}: {
  label: string
  value: string
  sub: string
  tone: string
  icon?: React.ReactNode
}) {
  return (
    <div className="card p-4">
      <p className="text-[11.5px] font-medium text-ink-500">{label}</p>
      <p className={cn('mt-0.5 flex items-center gap-1 text-[22px] font-semibold leading-tight tracking-tight tabular-nums', tone)}>
        {value} {icon}
      </p>
      <p className="mt-0.5 text-[11px] text-ink-400">{sub}</p>
    </div>
  )
}
