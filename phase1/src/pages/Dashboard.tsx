
import { useMemo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight, BellRing, Boxes, CalendarDays, CheckSquare, ClipboardList,
  CreditCard, FileText, Handshake, IndianRupee, Package, PackageCheck,
  ShoppingCart, Truck, TriangleAlert, Activity, ChartNoAxesCombined,
  Boxes as InventoryIcon, Sun, Moon,
} from 'lucide-react'
import {
  Area,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { useStore } from '../context/StoreContext'
import { orderTotals } from '../utils/calc'
import { inr, inrCompact, fmtDate, DEMO_TODAY } from '../utils/format'
import { monthlySeries, revenueByCategory } from '../utils/analytics'
import { CategoryDonut } from '../components/Charts'
import { POStatusBadge, SOStatusBadge } from '../components/status'
import { useTheme } from '../context/ThemeContext'

function Panel({
  title,
  icon,
  action,
  children,
  className = '',
}: {
  title: string
  icon?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`sga-panel ${className}`}>
      <div className="sga-panel-head">
        <div className="flex min-w-0 items-center gap-2">
          {icon}
          <h3>{title}</h3>
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

function Metric({
  title,
  value,
  caption,
  icon,
  tint,
  href,
}: {
  title: string
  value: string
  caption: ReactNode
  icon: ReactNode
  tint: string
  href: string
}) {
  return (
    <Link to={href} className="sga-metric group">
      <span className={`sga-metric-icon ${tint}`}>
        {icon}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-medium text-slate-500">
          {title}
        </span>

        <strong className="mt-1 block truncate text-[21px] font-bold tracking-tight text-slate-900">
          {value}
        </strong>

        <span className="mt-1.5 block text-[10px] text-slate-500">
          {caption}
        </span>
      </span>

      <ArrowUpRight
        size={14}
        className="text-slate-300 group-hover:text-emerald-800"
      />
    </Link>
  )
}

export default function Dashboard() {
  const { state } = useStore()
  const { mode, toggleMode } = useTheme()

  const series = useMemo(
    () => monthlySeries(state, 6),
    [state]
  )

  const categories = useMemo(
    () => revenueByCategory(state),
    [state]
  )

  const mixTotal = categories.reduce(
    (sum, item) => sum + item.value,
    0
  )

  const pendingApprovals = state.purchaseOrders.filter(
    p => p.status === 'Pending Approval'
  ).length

  const openPayments = state.supplierPayments.filter(
    p => p.status !== 'Paid'
  )

  const pendingPaymentTotal = openPayments.reduce(
    (sum, p) => sum + p.amount,
    0
  )

  const totalPurchases = state.purchaseOrders
    .filter(p => !['Draft', 'Rejected'].includes(p.status))
    .reduce(
      (sum, p) => sum + orderTotals(p.items).total,
      0
    )

  const totalSales = state.salesOrders
    .filter(s => s.status !== 'Cancelled')
    .reduce(
      (sum, s) => sum + orderTotals(s.items).total,
      0
    )

  const lowStock = state.products.filter(
    p => p.stock < state.settings.lowStockThreshold
  )

  const recent = useMemo(() => {
    const rows: {
      id: string
      party: string
      type: 'Sale' | 'Purchase'
      amount: number
      status: ReactNode
      to: string
      date: string
    }[] = []

    state.salesOrders.forEach(s =>
      rows.push({
        id: s.id,
        party: s.customerName,
        type: 'Sale',
        amount: orderTotals(s.items).total,
        status: <SOStatusBadge status={s.status} />,
        to: '/outward',
        date: s.date,
      })
    )

    state.purchaseOrders.forEach(p =>
      rows.push({
        id: p.id,
        party: p.supplierName,
        type: 'Purchase',
        amount: orderTotals(p.items).total,
        status: <POStatusBadge status={p.status} />,
        to: '/inward',
        date: p.date,
      })
    )

    return rows
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 3)
  }, [state])

  const monthSeries = series.map(v => ({
    ...v,
    purchase: v.purchase / 100000,
    sales: v.sales / 100000,
  }))

  const activity = [
    {
      label: 'Purchase Orders',
      value: state.purchaseOrders.length,
      icon: <ShoppingCart size={17} />,
    },
    {
      label: 'Goods Receipts (GRN)',
      value: state.grns.length,
      icon: <PackageCheck size={17} />,
    },
    {
      label: 'Sales Orders',
      value: state.salesOrders.length,
      icon: <ShoppingCart size={17} />,
    },
    {
      label: 'Invoices Generated',
      value: state.invoices.length,
      icon: <FileText size={17} />,
    },
    {
      label: 'Shipments Dispatched',
      value: state.shipments.filter(
  s =>
    [
      'Dispatched',
      'In Transit',
      'Out for Delivery',
      'Delivered',
      'Delivery Failed',
      'Returned',
    ].includes(s.status)
).length  
      ,icon: <Truck size={17} />,
    },
  ]

  const stockHealth = state.products.length
    ? Math.round(
        ((state.products.length - lowStock.length) /
          state.products.length) *
          100
      )
    : 100

  return (
    <div className="sga-dashboard space-y-3.5">

      {/* Dashboard Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div>
          <h2 className="text-[22px] font-bold tracking-tight text-emerald-950">
            Good Morning, Owner <span aria-hidden>👋</span>
          </h2>

          <p className="text-[13px] text-slate-600">
            Here's how Sri Ganesh Agencies is performing today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleMode}
            className="sga-top-pill sga-theme-toggle"
            aria-label={
              mode === 'light'
                ? 'Switch to dark mode'
                : 'Switch to light mode'
            }
            title={
              mode === 'light'
                ? 'Switch to dark mode'
                : 'Switch to light mode'
            }
          >
            {mode === 'light' ? (
              <Moon size={16} />
            ) : (
              <Sun size={16} />
            )}

            <span>
              {mode === 'light' ? 'Dark Mode' : 'Light Mode'}
            </span>
          </button>

          <span className="sga-top-pill">
            <CalendarDays size={16} />
            {fmtDate(DEMO_TODAY)}
          </span>

          <span className="sga-top-pill">
            <BellRing size={16} />
            <i className="sga-notif-dot" />
          </span>

          <span className="sga-top-pill">
            <span className="sga-avatar">SG</span>
            Sri Ganesh Agencies
            <span className="text-slate-400">⌄</span>
          </span>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="sga-hero">
        <img
          src="/sga-hero-banner.png"
          alt="Powering your business with smarter electrical operations"
        />
      </div>

      {/* Main Metrics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        <Metric
          title="PURCHASES (MTD)"
          value={inr(totalPurchases)}
          caption="Purchase order value"
          icon={<ShoppingCart size={23} />}
          tint="gold"
          href="/inward?tab=orders"
        />

        <Metric
          title="SALES (MTD)"
          value={inr(totalSales)}
          caption="Confirmed sales value"
          icon={<Truck size={23} />}
          tint="green"
          href="/outward?tab=orders"
        />

        <Metric
          title="INVENTORY VALUE"
          value={inr(
            state.products.reduce(
              (sum, p) => sum + p.stock * p.price,
              0
            )
          )}
          caption={`${state.products.length} catalogue items`}
          icon={<Boxes size={23} />}
          tint="gold"
          href="/products"
        />

        <Metric
          title="PENDING PAYMENTS"
          value={inr(pendingPaymentTotal)}
          caption={`${openPayments.length} open bills`}
          icon={<IndianRupee size={23} />}
          tint="green"
          href="/inward?tab=payments"
        />
      </div>

      {/* Business Flow and Sales Trend */}
      <div className="grid gap-3 xl:grid-cols-[1.12fr_.88fr]">

        <Panel
          title="Business Flow"
          icon={
            <Activity
              size={18}
              className="text-emerald-800"
            />
          }
        >
          <div className="sga-flow">
            {[
              {
                label: 'Purchase\nOrder',
                icon: <ShoppingCart />,
              },
              {
                label: 'Receipt\n(GRN)',
                icon: <ClipboardList />,
              },
              {
                label: 'Approval',
                icon: <CheckSquare />,
              },
              {
                label: 'Payment',
                icon: <CreditCard />,
              },
              {
                label: 'Dispatch',
                icon: <Truck />,
              },
            ].map((step, i) => (
              <div
                className="sga-flow-step"
                key={step.label}
              >
                <Link
                  to={i < 3 ? '/inward' : '/outward'}
                  className={`sga-flow-icon ${
                    i === 4 ? 'warm' : ''
                  }`}
                >
                  {step.icon}
                </Link>

                <b>
                  {step.label.split('\n').map((text, j) => (
                    <span key={j}>{text}</span>
                  ))}
                </b>
              </div>
            ))}
          </div>
        </Panel>

        <Panel
          title="Sales & Purchase Trend"
          icon={
            <ChartNoAxesCombined
              size={18}
              className="text-emerald-800"
            />
          }
          action={
            <div className="flex gap-3 text-[10px]">
              <span className="flex items-center gap-1">
                <i className="legend-dot green-dot" />
                Purchases
              </span>

              <span className="flex items-center gap-1">
                <i className="legend-dot gold-dot" />
                Sales
              </span>
            </div>
          }
        >
          <div className="h-[175px] px-2 pb-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={monthSeries}
                margin={{
                  top: 8,
                  right: 8,
                  left: -16,
                  bottom: 0,
                }}
              >
                <CartesianGrid
                  stroke="#eee9df"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  tick={{
                    fontSize: 10,
                    fill: '#64716a',
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{
                    fontSize: 9,
                    fill: '#64716a',
                  }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={v => `${v.toFixed(0)}L`}
                />

                <Tooltip
                  formatter={(v: number) =>
                    `₹${v.toFixed(2)}L`
                  }
                />

                <Area
                  type="monotone"
                  dataKey="purchase"
                  stroke="none"
                  fill="#dce9dc"
                  fillOpacity={0.8}
                />

                <Line
                  type="monotone"
                  dataKey="purchase"
                  stroke="#155b32"
                  strokeWidth={2.5}
                  dot={{
                    r: 3,
                    fill: '#155b32',
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="sales"
                  stroke="#d99a16"
                  strokeWidth={2.5}
                  dot={{
                    r: 3,
                    fill: '#d99a16',
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Category Sales, Activities and Alerts */}
      <div className="grid gap-3 xl:grid-cols-[.95fr_1fr_1fr]">

        <Panel
          title="Category Wise Sales (MTD)"
          icon={
            <Handshake
              size={18}
              className="text-emerald-800"
            />
          }
        >
          <div className="grid grid-cols-[44%_56%] items-center gap-1 px-2 pb-3">
            <div className="relative">
              <CategoryDonut
                data={categories}
                height={170}
                thickness={28}
              />

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <b className="text-[13px] text-slate-900">
                  {inrCompact(mixTotal)}
                </b>

                <span className="text-[9px] text-slate-500">
                  Total Sales
                </span>
              </div>
            </div>

            <div className="space-y-2 pr-2">
              {categories.slice(0, 5).map((c, i) => (
                <div
                  key={c.name}
                  className="flex items-center gap-1.5 text-[10px]"
                >
                  <i className={`legend-dot category-${i % 5}`} />

                  <span className="min-w-0 flex-1 truncate text-slate-600">
                    {c.name}
                  </span>

                  <b className="text-slate-800">
                    {mixTotal
                      ? Math.round(
                          (c.value / mixTotal) * 100
                        )
                      : 0}
                    %
                  </b>
                </div>
              ))}
            </div>
          </div>
        </Panel>

        <Panel
          title="Today's Activities"
          icon={
            <ClipboardList
              size={18}
              className="text-emerald-800"
            />
          }
        >
          <div className="divide-y divide-stone-100 px-4 pb-2">
            {activity.map(row => (
              <div
                key={row.label}
                className="flex items-center gap-3 py-2.5 text-[12px]"
              >
                <span className="text-amber-700">
                  {row.icon}
                </span>

                <span className="flex-1 text-slate-700">
                  {row.label}
                </span>

                <b className="text-slate-900">
                  {row.value}
                </b>
              </div>
            ))}
          </div>
        </Panel>

        <Panel
          title="Alerts & Attention"
          icon={
            <TriangleAlert
              size={19}
              className="text-amber-600"
            />
          }
          action={
            <Link
              to="/products"
              className="text-[10px] font-semibold text-slate-600"
            >
              View all →
            </Link>
          }
        >
          <div className="space-y-1.5 px-3 pb-3">
            {[
              {
                label: 'Low Stock Items',
                value: `${lowStock.length} Items`,
                icon: <TriangleAlert size={16} />,
                tone: 'red',
                to: '/products',
              },
              {
                label: 'Pending Approvals',
                value: `${pendingApprovals} Orders`,
                icon: <BellRing size={16} />,
                tone: 'amber',
                to: '/inward?tab=approvals',
              },
              {
                label: 'Overdue Payments',
                value: inr(pendingPaymentTotal),
                icon: <IndianRupee size={16} />,
                tone: 'red',
                to: '/inward?tab=payments',
              },
              {
                label: 'Delayed Shipments',
                value: `${
                  state.shipments.filter(
                    s => s.status === 'Delayed'
                  ).length
                } Orders`,
                icon: <Truck size={16} />,
                tone: 'amber',
                to: '/outward?tab=shipments',
              },
            ].map(alert => (
              <Link
                key={alert.label}
                to={alert.to}
                className={`sga-alert ${alert.tone}`}
              >
                <span>{alert.icon}</span>
                <b>{alert.label}</b>
                <strong>{alert.value}</strong>
              </Link>
            ))}
          </div>
        </Panel>
      </div>

      {/* Recent Transactions and Inventory Health */}
      <div className="grid gap-3 xl:grid-cols-[1.45fr_.85fr]">

        <Panel
          title="Recent Transactions"
          icon={
            <FileText
              size={18}
              className="text-emerald-800"
            />
          }
          action={
            <Link
              to="/reports"
              className="text-[10px] font-semibold text-slate-600"
            >
              View All →
            </Link>
          }
        >
          <div className="overflow-x-auto px-3 pb-3">
            <table className="sga-table w-full min-w-[530px] text-left">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Reference</th>
                  <th>Party</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recent.map(row => (
                  <tr key={row.id}>
                    <td>
                      <span
                        className={`sga-type ${row.type.toLowerCase()}`}
                      >
                        {row.type}
                      </span>
                    </td>

                    <td>
                      <Link
                        to={row.to}
                        className="font-semibold text-slate-700"
                      >
                        {row.id}
                      </Link>
                    </td>

                    <td>{row.party}</td>

                    <td className="font-semibold">
                      {inr(row.amount)}
                    </td>

                    <td>{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel
          title="Inventory Health"
          icon={
            <InventoryIcon
              size={18}
              className="text-emerald-800"
            />
          }
        >
          <div className="flex items-center gap-4 px-4 pb-4">
            <div className="flex h-[90px] w-[110px] items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
              <Package
                size={55}
                strokeWidth={1.3}
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-slate-500">
                Stock health
              </p>

              <strong className="text-[29px] font-bold text-emerald-950">
                {stockHealth}%
              </strong>

              <div className="mt-1 h-2 overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-green-700"
                  style={{
                    width: `${stockHealth}%`,
                  }}
                />
              </div>
            </div>

            <div className="border-l border-stone-200 pl-4">
              <p className="text-[10px] text-slate-500">
                Low Stock
              </p>

              <b className="text-[18px] text-rose-700">
                {lowStock.length} Items
              </b>

              <Link
                to="/products"
                className="mt-1 block text-[10px] font-semibold text-amber-700"
              >
                Review →
              </Link>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  )
}
