
import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Bell,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  Package,
  RefreshCcw,
  RotateCcw,
  Settings as SettingsIcon,
  ShoppingCart,
  ShieldCheck,
  Truck,
  Users,
  X,
  FileBarChart,
  Sun,
  Moon,
} from 'lucide-react'

import { Avatar, Button, Modal } from './ui'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import { cn } from '../utils/cn'
import { DEMO_TODAY, fmtDate } from '../utils/format'
import { useTheme } from '../context/ThemeContext'

const routeTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/inward': 'Inward Management',
  '/outward': 'Outward Management',
  '/products': 'Products',
  '/suppliers': 'Suppliers',
  '/customers': 'Customers',
  '/reports': 'Reports',
  '/settings': 'Settings',
}

export default function Layout() {
  const { state, resetDemo } = useStore()
  const { mode, toggleMode } = useTheme()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme-mode', mode)
    document.documentElement.style.colorScheme = mode
  }, [mode])

  const { toast } = useToast()
  const location = useLocation()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
    setNotifOpen(false)
  }, [location.pathname])

  const pendingApprovals = state.purchaseOrders.filter(
    (p) => p.status === 'Pending Approval'
  ).length

  const pendingPayments = state.supplierPayments.filter(
    (p) => p.status !== 'Paid'
  ).length

  const overdueInvoices = state.invoices.filter(
    (i) => i.status === 'Overdue'
  ).length

  const counts: Record<string, number> = useMemo(
    () => ({
      '/inward': pendingApprovals,
      '/outward': state.salesOrders.filter(
        (s) => s.status === 'Pending Confirmation'
      ).length,
      '/products': state.products.filter(
        (p) => p.stock < state.settings.lowStockThreshold
      ).length,
    }),
    [pendingApprovals, state]
  )

  const title = routeTitles[location.pathname] ?? 'Dashboard'
  const isDashboard = location.pathname === '/'

  const notifications: { text: string; to: string }[] = []
  const n = state.settings.notifications

  if (n.approvals) {
    notifications.push({
      text: `${pendingApprovals} purchase order${pendingApprovals === 1 ? '' : 's'} awaiting approval`,
      to: '/inward?tab=approvals',
    })
  }

  if (n.payments) {
    notifications.push({
      text: `${pendingPayments} supplier payment${pendingPayments === 1 ? '' : 's'} not yet settled`,
      to: '/inward?tab=payments',
    })
  }

  notifications.push({
    text: `${overdueInvoices} customer invoice${overdueInvoices === 1 ? '' : 's'} overdue`,
    to: '/outward?tab=invoices',
  })

  notifications.push({
    text: `${state.shipments.filter((s) => s.status === 'In Transit').length} shipment in transit`,
    to: '/outward?tab=shipments',
  })

  if (n.lowStock) {
    const low = state.products.filter(
      (p) => p.stock < state.settings.lowStockThreshold
    ).length

    notifications.push({
      text: `${low} catalogue lines below reorder level`,
      to: '/products',
    })
  }

  // =========================================
  // SGA SIDEBAR
  // =========================================

  const sidebar = (
    <div className="sga-sidebar-design">

      {/* BRAND */}
      <div className="sga-brand">
        <div className="sga-brand-glow" />

        <div className="sga-brand-logo">
          <svg
            viewBox="0 0 100 85"
            className="sga-elephant"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M17 62 C9 57 10 42 15 32 C20 21 32 19 42 23 C49 12 64 13 72 23 C81 26 86 37 83 48 L79 60 C78 67 71 69 66 64 L63 55 L56 57 L54 72 L43 72 L42 56 L29 56 L27 72 L17 72 Z"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <path
              d="M72 39 C80 43 82 52 78 61 C76 66 70 65 70 60"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />

            <path
              d="M32 23 C27 14 31 7 38 10 C45 13 45 22 42 26"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />

            <circle cx="60" cy="32" r="2.5" fill="currentColor" />

            <path
              d="M48 43 C53 48 61 48 66 44"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            <path
              d="M15 73 H83"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="sga-brand-name">
          <span>Sri Ganesh</span>
          <span>Agencies</span>
          <i />
        </div>

        <div className="sga-brand-tagline">
          Electricals <b /> Lighting <b /> Wiring
        </div>
      </div>

      {/* DASHBOARD */}
      <NavLink
        to="/"
        end
        className={({ isActive }) =>
          cn('sga-dashboard-link', isActive && 'active')
        }
      >
        <LayoutDashboard size={22} />
        <span>Dashboard</span>
      </NavLink>

      {/* SCROLLABLE NAVIGATION */}
      <div className="sga-sidebar-scroll">

        {/* BUSINESS FLOW */}
        <div className="sga-section-heading">
          <span>Business Flow</span>
          <i />
        </div>

        <div className="sga-business-flow">

          {/* INWARD */}
          <NavLink
            to="/inward"
            className={({ isActive }) =>
              cn('sga-flow-link', isActive && 'active')
            }
          >
            <span className="sga-flow-icon">
              <ClipboardList size={23} />
            </span>

            <span className="sga-flow-copy">
              <strong>Inward</strong>
              <small>Purchase &amp; Receipt</small>
            </span>

            {counts['/inward'] > 0 && (
              <span className="sga-count">
                {counts['/inward']}
              </span>
            )}

            <ChevronRight className="sga-flow-arrow" size={18} />
          </NavLink>

          {/* OUTWARD */}
          <NavLink
            to="/outward"
            className={({ isActive }) =>
              cn('sga-flow-link', isActive && 'active')
            }
          >
            <span className="sga-flow-icon">
              <ShoppingCart size={23} />
            </span>

            <span className="sga-flow-copy">
              <strong>Outward</strong>
              <small>Sales &amp; Dispatch</small>
            </span>

            {counts['/outward'] > 0 && (
              <span className="sga-count">
                {counts['/outward']}
              </span>
            )}

            <ChevronRight className="sga-flow-arrow" size={18} />
          </NavLink>

          {/* INVENTORY */}
          <NavLink
            to="/products"
            className={({ isActive }) =>
              cn('sga-flow-link', isActive && 'active')
            }
          >
            <span className="sga-flow-icon">
              <Package size={23} />
            </span>

            <span className="sga-flow-copy">
              <strong>Inventory</strong>
              <small>Stock &amp; Products</small>
            </span>

            {counts['/products'] > 0 && (
              <span className="sga-count">
                {counts['/products']}
              </span>
            )}

            <ChevronRight className="sga-flow-arrow" size={18} />
          </NavLink>

        </div>

        {/* MASTERS */}
        <div className="sga-section-heading sga-masters-heading">
          <span>Masters</span>
          <i />
        </div>

        <nav className="sga-master-links" aria-label="Master navigation">
          <NavLink
            to="/suppliers"
            className={({ isActive }) =>
              cn('sga-master-link', isActive && 'active')
            }
          >
            <Truck size={21} />
            <span>Suppliers</span>
          </NavLink>

          <NavLink
            to="/customers"
            className={({ isActive }) =>
              cn('sga-master-link', isActive && 'active')
            }
          >
            <Users size={21} />
            <span>Customers</span>
          </NavLink>

          <NavLink
            to="/reports"
            className={({ isActive }) =>
              cn('sga-master-link', isActive && 'active')
            }
          >
            <FileBarChart size={21} />
            <span>Reports &amp; Analytics</span>
          </NavLink>

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              cn('sga-master-link', isActive && 'active')
            }
          >
            <SettingsIcon size={21} />
            <span>Settings</span>
          </NavLink>
        </nav>

        {/* ADMIN LOGIN */}
        <a
          href="/super-admin/login"
          target="_blank"
          rel="noopener noreferrer"
          className="sga-admin-link"
        >
          <ShieldCheck size={30} />

          <span>
            <strong>Admin Login</strong>
            <small>Super Admin Portal</small>
          </span>

          <ArrowRight size={17} className="sga-admin-arrow" />
        </a>

        {/* RESET DEMO */}
        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="sga-reset-link"
        >
          <RotateCcw size={16} />
          <span>Reset demo data</span>
        </button>

        {/* SIDEBAR FOOTER */}
        <div className="sga-sidebar-footer">
          <div className="sga-footer-icon">⚡</div>

          <div>
            <strong>Phase 1 · Demo Build</strong>
            <p>
              Frontend prototype with illustrative data.
              No live accounting, payments or dispatch.
            </p>
          </div>
        </div>

      </div>

      {/* DECORATIVE CABLE */}
      <div className="sga-cable-decoration" aria-hidden="true">
        <div className="sga-cable-coil" />
        <div className="sga-cable-line" />
      </div>

      {/* MOBILE CLOSE */}
      <button
        type="button"
        onClick={() => setMobileOpen(false)}
        className="sga-mobile-close lg:hidden"
        aria-label="Close menu"
      >
        <X size={19} />
      </button>

    </div>
  )

  // =========================================
  // MAIN LAYOUT
  // =========================================

  return (
    <div className="min-h-screen bg-paper">

      {/* DESKTOP SIDEBAR */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[280px] lg:block">
        {sidebar}
      </aside>

      {/* MOBILE SIDEBAR DRAWER */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 animate-fade-in bg-ink-900/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />

          <div className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] animate-fade-in shadow-pop">
            {sidebar}
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="lg:pl-[280px]">

        {/* TOP BAR */}
        {!isDashboard && (
          <header className="sga-topbar sticky top-0 z-30 border-b backdrop-blur">
            <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">

              {/* MOBILE MENU */}
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="icon-btn lg:hidden"
                aria-label="Open menu"
              >
                <Menu size={20} />
              </button>

              {/* PAGE TITLE */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[11.5px] text-ink-400">
                  <span className="hidden sm:inline">
                    Sri Ganesh Agencies
                  </span>

                  <ChevronRight size={12} className="hidden sm:inline" />

                  <span className="font-medium text-ink-600">
                    {title}
                  </span>
                </div>

                <h1 className="truncate text-[16px] font-semibold tracking-tight text-ink-900">
                  {title}
                </h1>
              </div>

              {/* DARK / LIGHT MODE */}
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

                <span className="hidden sm:inline">
                  {mode === 'light' ? 'Dark Mode' : 'Light Mode'}
                </span>
              </button>

              {/* ADMIN LOGIN */}
              <a
                href="/super-admin/login"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-brand-200 bg-brand-50 px-3 text-[12px] font-semibold text-brand-800 transition-colors hover:bg-brand-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                title="Open the separate Super Admin portal"
              >
                <ShieldCheck size={15} />

                <span className="hidden sm:inline">Admin Login</span>
                <span className="sm:hidden">Admin</span>
              </a>

              {/* WORKSPACE DATE */}
              <div className="hidden items-center gap-2 rounded-lg border border-ink-100 bg-white px-3 py-1.5 text-[12px] text-ink-500 md:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                Demo workspace
                <span className="text-ink-300">·</span>
                <span className="font-medium text-ink-700">
                  {fmtDate(DEMO_TODAY)}
                </span>
              </div>

              {/* NOTIFICATIONS */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  className="icon-btn relative h-9 w-9 border border-ink-100 bg-white"
                  aria-label="Notifications"
                  aria-expanded={notifOpen}
                >
                  <Bell size={17} />
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500 ring-2 ring-white" />
                </button>

                {notifOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setNotifOpen(false)}
                      aria-hidden
                    />

                    <div className="absolute right-0 top-11 z-20 w-80 animate-pop-in rounded-xl border border-ink-100 bg-white p-1.5 shadow-pop">
                      <p className="px-3 pb-1.5 pt-2 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                        Needs attention
                      </p>

                      {notifications.map((item) => (
                        <Link
                          key={item.text}
                          to={item.to}
                          onClick={() => setNotifOpen(false)}
                          className="flex items-start gap-2 rounded-lg px-3 py-2 text-[12.5px] text-ink-600 hover:bg-ink-50"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                          {item.text}
                        </Link>
                      ))}

                      <Link
                        to="/inward"
                        onClick={() => setNotifOpen(false)}
                        className="mt-1 flex items-center justify-between rounded-lg bg-ink-50 px-3 py-2 text-[12px] font-medium text-ink-700 hover:bg-ink-100"
                      >
                        Review inward pipeline
                        <ChevronRight size={14} />
                      </Link>
                    </div>
                  </>
                )}
              </div>

              {/* USER PROFILE */}
              <div className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 hover:bg-ink-50">
                <Avatar name="Demo Admin" size={30} />

                <div className="hidden leading-tight sm:block">
                  <p className="text-[12.5px] font-semibold text-ink-800">
                    Demo Admin
                  </p>

                  <p className="text-[10.5px] text-ink-400">
                    Presenter account
                  </p>
                </div>

                <ChevronDown
                  size={14}
                  className="hidden text-ink-400 sm:block"
                />
              </div>

            </div>
          </header>
        )}

        {/* PAGE CONTENT */}
        <main
          className={
            isDashboard
              ? 'sga-main-dashboard mx-auto w-full px-3 py-3 sm:px-4'
              : 'mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8'
          }
        >
          <Outlet />
        </main>

        {/* FOOTER */}
        {!isDashboard && (
          <footer className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-2 px-4 pb-8 pt-2 text-[11.5px] text-ink-400 sm:px-6 lg:px-8 no-print">
            <p>
              Sri Ganesh Agencies · Erode, Tamil Nadu · Phase 1 interactive prototype
            </p>

            <p className="flex items-center gap-1.5">
              <LifeBuoy size={12} />
              All figures are illustrative sample data
            </p>
          </footer>
        )}

      </div>

      {/* RESET DEMO MODAL */}
      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset demo data?"
        subtitle="Restore every module to the seeded Phase 1 sample data. Your added records will be removed."
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setResetOpen(false)}
            >
              Keep my changes
            </Button>

            <Button
              variant="danger"
              onClick={() => {
                resetDemo()
                setResetOpen(false)

                toast('Demo data reset', {
                  description: 'All modules restored to the original sample records.',
                })
              }}
            >
              <RefreshCcw size={15} />
              Reset demo
            </Button>
          </>
        }
      >
        <p className="text-[13px] leading-relaxed text-ink-600">
          This clears demo transactions you created in this browser and
          reloads the illustrative sample catalogue, orders and payments.
          Nothing leaves this browser — the prototype has no backend.
        </p>
      </Modal>

    </div>
  )
}
