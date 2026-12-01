# Sri Ganesh Agencies — Business Management Platform (Phase 1)

Interactive frontend prototype for **Sri Ganesh Agencies, Erode, Tamil Nadu**, built for a
client presentation. It demonstrates how inward purchases, outward sales, products, suppliers,
customers and business transactions can be managed in a single ERP-style workspace.

> **All data is illustrative.** Suppliers, customers, amounts, invoice numbers, GSTINs and
> payment/dispatch updates are fictional demo records. There is no backend, no authentication
> and no real payment or logistics integration.

## Stack

| Layer | Choice |
| --- | --- |
| UI | React 19 + TypeScript |
| Build | Vite 6 |
| Styling | Tailwind CSS 3 (custom forest-green brand scale) |
| Routing | React Router 7 |
| Icons | Lucide React |
| Charts | Recharts |
| Type | Inter Variable (bundled via `@fontsource-variable/inter`) |
| State | React Context + `localStorage` persistence |

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production bundle
```

## Modules

| Route | What it does |
| --- | --- |
| `/` | KPI cards (purchase orders, sales orders, pending approvals, pending payments, active shipments), 6-month purchase vs sales chart, sales mix donut, operational snapshot, recent transactions, pending tasks, quick actions. |
| `/inward` | Four tabs — Purchase Orders, Goods Receipts (GRN), Approvals, Supplier Payments. Create POs with live totals, record received/accepted/damaged quantities, approve/reject with reason, queue and settle demo payments. |
| `/outward` | Sales Orders, Invoices, Shipments. Create sales orders (optionally generating an invoice and a dispatch plan), generate invoices from an order, record demo receipts, print a branded tax invoice, dispatch and confirm deliveries with transporter/vehicle tracking. |
| `/products` | 43 catalogue lines across the six company categories, grouped or table view, brand/category/low-stock filters, add and edit products. |
| `/suppliers` | Vendor master with spend, open payables and linked purchase orders. |
| `/customers` | Customer master with lifetime value, receivables and recent order/invoice history. |
| `/reports` | Purchase vs sales, sales trend, category mix, top customers, supplier spend, month-wise margin table, payment and shipment summaries, CSV export and print. |
| `/settings` | Company profile used on documents, invoice prefix, low-stock threshold, notification preferences used by the top-bar alerts, demo reset. |

## Working interactions

- Sidebar navigation, top-bar notifications and quick actions all route into real workflows.
- Search, status filters, sorting (newest first, action-first for payments) and pagination.
- Modal create/edit forms with inline validation (supplier/customer, dates, quantities, totals).
- Line-item editor with automatic subtotal, GST and order totals.
- Purchase order approval workflow (Draft → Pending Approval → Approved/Rejected → Completed),
  with stock increment on completion.
- GRN entry enforcing `accepted + damaged = received` and no over-receipt.
- Supplier payment status transitions (Pending → Processing → Paid) with demo-reference labelling.
- Sales order → invoice → shipment chain, invoice preview with print-friendly A4 layout.
- Shipment status board, delivery confirmation and linked sales-order status sync.
- Product, supplier and customer records can be added and edited.
- Toast notifications on every write action.
- Changes persist in `localStorage` (`sga-erp-demo-state-v2`); **Reset demo data** in the sidebar
  or Settings restores the seed.

## Print

The invoice preview uses a dedicated `@media print` layout: the app shell (`#root`) is hidden,
the portalled modal becomes normal page flow, and only `#invoice-sheet` is printed at A4 with
background colours preserved.

## Notes

- Demo "today" is fixed to **28 November 2026** so seeded due dates, ageing and monthly charts
  stay coherent during the presentation.
- Brand names (Crompton, Havells, Panasonic, Schneider Electric, Siemens, Philips, ABB, Polycab,
  Legrand) describe catalogue product lines only and are **not** represented as actual suppliers.
- Payment and shipment status buttons change local prototype state only.


## Separate Super Admin portal (Phase 1)
- Open `/super-admin/login` to access the standalone Super Admin login page.
- Demo email: `admin@sga-platform.com`
- Demo password: `Admin@123`
- After successful demo sign-in, the Super Admin dashboard opens in a new browser tab/window.
- This is frontend-only demo authentication using browser local storage. Connect real authentication, roles and tenant isolation in the backend phase.

## Appearance & Theme Customizer

The business workspace includes an Appearance & Theme section under Settings. Choose a preset palette (Forest Green, Burgundy, Ocean Blue, Royal Purple, Charcoal or Teal), or use the primary and accent colour pickers to create a custom palette. Changes preview immediately and are saved in this browser's localStorage, so the selected theme remains after refresh. The theme updates the workspace brand palette, sidebar, buttons, active navigation indicator and chart colours. Use **Reset to Forest Green & Gold** to restore the default appearance.

Theme preferences are browser-local in this Phase 1 frontend prototype; they are not synchronized between devices or users because no backend is connected.


## Global appearance and theme

The Forest Green & Gold appearance is the default across the business workspace and the Super Admin portal. Open **Settings → Appearance & theme** to choose a preset or set custom primary and accent colours. The selected theme is saved in this browser and drives the shared navigation, page surfaces, cards, buttons, highlights and chart colours.
