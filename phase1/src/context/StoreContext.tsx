import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type {
  Customer,
  DemoState,
  GRN,
  GRNItem,
  Invoice,
  OrderItem,
  POStatus,
  PaymentStatus,
  Product,
  PurchaseOrder,
  SalesOrder,
  Settings,
  Shipment,
  ShipmentStatus,
  SOStatus,
  Supplier,
  SupplierPayment,
} from '../types'
import { createInitialState, defaultSettings } from '../data/seed'
import { orderTotals, round2 } from '../utils/calc'
import { DEMO_TODAY, nextDocNumber } from '../utils/format'

const STORAGE_KEY = 'sga-erp-demo-state-v2'
const YEAR = '2026'

interface NewPurchaseOrder {
  supplierId: string
  date: string
  expectedDate: string
  items: OrderItem[]
  notes: string
  submit: boolean
}

interface NewGRN {
  poId: string
  date: string
  items: GRNItem[]
  remarks: string
}

interface NewSalesOrder {
  customerId: string
  date: string
  expectedDate: string
  items: OrderItem[]
  notes: string
  createInvoice: boolean
  createShipment: boolean
  transporter?: string
  vehicleNo?: string
  driverName?: string
  driverPhone?: string
}

interface StoreValue {
  state: DemoState
  addPurchaseOrder: (draft: NewPurchaseOrder) => PurchaseOrder
  updatePOStatus: (id: string, status: POStatus) => void
  addGRN: (draft: NewGRN) => GRN
  verifyGRN: (id: string) => void
  updatePaymentStatus: (id: string, status: PaymentStatus) => void
  addPayment: (draft: {
    supplierName: string
    poId: string
    dueDate: string
    amount: number
    method: SupplierPayment['method']
    note: string
  }) => void
  addSalesOrder: (draft: NewSalesOrder) => SalesOrder
  updateSOStatus: (id: string, status: SOStatus) => void
  createInvoiceForSO: (id: string) => Invoice | null
  createShipmentForSO: (
    id: string,
    draft: {
      transporter: string
      vehicleNo: string
      driverName: string
      driverPhone: string
      dispatchDate: string
      expectedDate: string
    },
  ) => Shipment | null
  updateInvoice: (id: string, patch: Partial<Pick<Invoice, 'amountPaid' | 'status' | 'dueDate'>>) => void
  recordInvoicePayment: (id: string, amount: number) => void
  updateShipment: (id: string, patch: Partial<Shipment>) => void
  advanceShipmentStatus: (id: string, status: ShipmentStatus) => void
  confirmDelivery: (id: string, receivedBy: string, deliveredOn: string) => void
  toggleTask: (id: string) => void
  addProduct: (draft: Omit<Product, 'id'>) => void
  updateProduct: (id: string, patch: Partial<Product>) => void
  addSupplier: (draft: Omit<Supplier, 'id' | 'transactions'>) => void
  updateSupplier: (id: string, patch: Partial<Supplier>) => void
  addCustomer: (draft: Omit<Customer, 'id' | 'transactions'>) => void
  updateCustomer: (id: string, patch: Partial<Customer>) => void
  updateSettings: (patch: Partial<Settings>) => void
  resetDemo: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState
      if (parsed && Array.isArray(parsed.products) && parsed.settings) {
        return {
          ...createInitialState(),
          ...parsed,
          settings: {
            ...defaultSettings,
            ...parsed.settings,
            companyName: defaultSettings.companyName,
            tagline: defaultSettings.tagline,
            udyamRegistration: defaultSettings.udyamRegistration,
            addressLine: defaultSettings.addressLine,
            city: defaultSettings.city,
            state: defaultSettings.state,
            pincode: defaultSettings.pincode,
            phone: defaultSettings.phone,
            email: defaultSettings.email,
            gstin: defaultSettings.gstin,
          },
        }
      }
    }
  } catch {
    /* corrupted storage — fall through to seed */
  }
  return createInitialState()
}

let counter = 0
function uid(prefix: string): string {
  counter += 1
  return `${prefix}-${Date.now().toString(36).toUpperCase()}${counter}`
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(loadState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* storage full / private mode — demo continues in memory */
    }
  }, [state])

  const addPurchaseOrder = useCallback((draft: NewPurchaseOrder): PurchaseOrder => {
    const supplier = state.suppliers.find((s) => s.id === draft.supplierId)
    const po: PurchaseOrder = {
      id: nextDocNumber(
        'PO',
        YEAR,
        state.purchaseOrders.map((p) => p.id),
      ),
      date: draft.date,
      expectedDate: draft.expectedDate,
      supplierId: draft.supplierId,
      supplierName: supplier?.name ?? 'Unknown supplier',
      items: draft.items,
      status: draft.submit ? 'Pending Approval' : 'Draft',
      notes: draft.notes,
      createdBy: 'Demo user',
    }
    setState((prev) => ({
      ...prev,
      purchaseOrders: [po, ...prev.purchaseOrders],
      suppliers: prev.suppliers.map((s) =>
        s.id === draft.supplierId ? { ...s, transactions: s.transactions + 1 } : s,
      ),
    }))
    return po
  }, [state])

  const updatePOStatus = useCallback((id: string, status: POStatus) => {
    setState((prev) => {
      const po = prev.purchaseOrders.find((p) => p.id === id)
      let products = prev.products
      if (status === 'Completed' && po) {
        products = prev.products.map((p) => {
          const item = po.items.find((it) => it.productId === p.id)
          return item ? { ...p, stock: p.stock + item.qty } : p
        })
      }
      return {
        ...prev,
        products,
        purchaseOrders: prev.purchaseOrders.map((p) => (p.id === id ? { ...p, status } : p)),
      }
    })
  }, [])

  const addGRN = useCallback(
    (draft: NewGRN): GRN => {
      const po = state.purchaseOrders.find((p) => p.id === draft.poId)
      const grn: GRN = {
        id: nextDocNumber(
          'GRN',
          YEAR,
          state.grns.map((g) => g.id),
        ),
        date: draft.date,
        poId: draft.poId,
        supplierName: po?.supplierName ?? '—',
        items: draft.items,
        status: 'Recorded',
        remarks: draft.remarks,
      }
      setState((prev) => {
        const acceptedByProduct = new Map(draft.items.map((i) => [i.productId, i.accepted]))
        return {
          ...prev,
          grns: [grn, ...prev.grns],
          purchaseOrders: prev.purchaseOrders.map((p) =>
            p.id === draft.poId ? { ...p, status: 'Completed' } : p,
          ),
          products: prev.products.map((p) => {
            const accepted = acceptedByProduct.get(p.id)
            return accepted === undefined ? p : { ...p, stock: p.stock + accepted }
          }),
        }
      })
      return grn
    },
    [state],
  )

  const verifyGRN = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      grns: prev.grns.map((g) => (g.id === id ? { ...g, status: 'Verified' } : g)),
    }))
  }, [])

  const updatePaymentStatus = useCallback((id: string, status: PaymentStatus) => {
    setState((prev) => ({
      ...prev,
      supplierPayments: prev.supplierPayments.map((p) =>
        p.id === id
          ? {
              ...p,
              status,
              reference:
                status === 'Paid' && p.reference.toLowerCase().includes('awaiting')
                  ? `DEMO-${p.id.replace('PAY-', '')}`
                  : p.reference,
            }
          : p,
      ),
    }))
  }, [])

  const addPayment = useCallback(
    (draft: {
      supplierName: string
      poId: string
      dueDate: string
      amount: number
      method: SupplierPayment['method']
      note: string
    }) => {
      setState((prev) => ({
        ...prev,
        supplierPayments: [
          {
            id: nextDocNumber(
              'PAY',
              YEAR,
              prev.supplierPayments.map((p) => p.id),
            ),
            date: DEMO_TODAY,
            dueDate: draft.dueDate,
            supplierName: draft.supplierName,
            poId: draft.poId,
            amount: draft.amount,
            method: draft.method,
            reference: 'Pending bank entry',
            note: draft.note,
            status: 'Pending',
          },
          ...prev.supplierPayments,
        ],
      }))
    },
    [],
  )

  const addSalesOrder = useCallback(
    (draft: NewSalesOrder): SalesOrder => {
      const customer = state.customers.find((c) => c.id === draft.customerId)
      const soId = nextDocNumber(
        'SO',
        YEAR,
        state.salesOrders.map((s) => s.id),
      )
      const totals = orderTotals(draft.items)
      const newInvoice: Invoice | null = draft.createInvoice
        ? {
            id: nextDocNumber(
              draft.createInvoice ? state.settings.invoicePrefix : 'INV',
              YEAR,
              state.invoices.map((i) => i.id),
            ),
            date: draft.date,
            dueDate: isoPlus(draft.date, 30),
            customerId: draft.customerId,
            customerName: customer?.name ?? '',
            soId,
            items: draft.items,
            subtotal: totals.subtotal,
            taxTotal: totals.taxTotal,
            total: totals.total,
            amountPaid: 0,
            status: 'Unpaid',
          }
        : null
      const newShipment: Shipment | null = draft.createShipment
        ? {
            id: nextDocNumber(
              'SHP',
              YEAR,
              state.shipments.map((s) => s.id),
            ),
            soId,
            customerName: customer?.name ?? '',
            destination: customer?.location ?? '—',
            transporter: draft.transporter || 'Kongu Roadways, Erode',
            vehicleNo: draft.vehicleNo || 'TN 33 C 0000',
            driverName: draft.driverName || '—',
            driverPhone: draft.driverPhone || '—',
            dispatchDate: draft.date,
            expectedDate: draft.expectedDate,
            status: 'Preparing',
            packages: Math.max(1, Math.ceil(draft.items.reduce((s, i) => s + i.qty, 0) / 25)),
            weightKg: Math.round(draft.items.reduce((s, i) => s + i.qty, 0) * 1.8),
            remarks: 'Demo shipment created from sales order.',
          }
        : null
      const so: SalesOrder = {
        id: soId,
        date: draft.date,
        expectedDate: draft.expectedDate,
        customerId: draft.customerId,
        customerName: customer?.name ?? '',
        items: draft.items,
        status: newInvoice ? 'Invoiced' : 'Confirmed',
        notes: draft.notes,
        ...(newInvoice ? { invoiceId: newInvoice.id } : {}),
        ...(newShipment ? { shipmentId: newShipment.id } : {}),
      }
      setState((prev) => ({
        ...prev,
        salesOrders: [so, ...prev.salesOrders],
        invoices: newInvoice ? [newInvoice, ...prev.invoices] : prev.invoices,
        shipments: newShipment ? [newShipment, ...prev.shipments] : prev.shipments,
        customers: prev.customers.map((c) =>
          c.id === draft.customerId ? { ...c, transactions: c.transactions + 1 } : c,
        ),
      }))
      return so
    },
    [state],
  )

  const updateSOStatus = useCallback((id: string, status: SOStatus) => {
    setState((prev) => ({
      ...prev,
      salesOrders: prev.salesOrders.map((s) => (s.id === id ? { ...s, status } : s)),
    }))
  }, [])

  const createInvoiceForSO = useCallback(
    (id: string): Invoice | null => {
      const so = state.salesOrders.find((s) => s.id === id)
      if (!so) return null
      const totals = orderTotals(so.items)
      const invoice: Invoice = {
        id: nextDocNumber(
          state.settings.invoicePrefix,
          YEAR,
          state.invoices.map((i) => i.id),
        ),
        date: DEMO_TODAY,
        dueDate: isoPlus(DEMO_TODAY, 30),
        customerId: so.customerId,
        customerName: so.customerName,
        soId: so.id,
        items: so.items,
        subtotal: totals.subtotal,
        taxTotal: totals.taxTotal,
        total: totals.total,
        amountPaid: 0,
        status: 'Unpaid',
      }
      setState((prev) => ({
        ...prev,
        invoices: [invoice, ...prev.invoices],
        salesOrders: prev.salesOrders.map((s) =>
          s.id === id && s.status !== 'Delivered' ? { ...s, status: 'Invoiced', invoiceId: invoice.id } : s,
        ),
      }))
      return invoice
    },
    [state],
  )

  const createShipmentForSO = useCallback(
    (
      id: string,
      draft: {
        transporter: string
        vehicleNo: string
        driverName: string
        driverPhone: string
        dispatchDate: string
        expectedDate: string
      },
    ): Shipment | null => {
      const so = state.salesOrders.find((s) => s.id === id)
      if (!so) return null
      const shipment: Shipment = {
        id: nextDocNumber(
          'SHP',
          YEAR,
          state.shipments.map((s) => s.id),
        ),
        soId: so.id,
        customerName: so.customerName,
        destination: state.customers.find((c) => c.id === so.customerId)?.location ?? '—',
        transporter: draft.transporter,
        vehicleNo: draft.vehicleNo,
        driverName: draft.driverName,
        driverPhone: draft.driverPhone,
        dispatchDate: draft.dispatchDate,
        expectedDate: draft.expectedDate,
        status: 'Preparing',
        packages: Math.max(1, Math.ceil(so.items.reduce((s, i) => s + i.qty, 0) / 25)),
        weightKg: Math.round(so.items.reduce((s, i) => s + i.qty, 0) * 1.8),
        remarks: 'Demo dispatch created from sales order.',
      }
      setState((prev) => ({
        ...prev,
        shipments: [shipment, ...prev.shipments],
        salesOrders: prev.salesOrders.map((s) =>
          s.id === id && s.status !== 'Delivered' ? { ...s, shipmentId: shipment.id } : s,
        ),
      }))
      return shipment
    },
    [state],
  )

  const updateInvoice = useCallback(
    (id: string, patch: Partial<Pick<Invoice, 'amountPaid' | 'status' | 'dueDate'>>) => {
      setState((prev) => ({
        ...prev,
        invoices: prev.invoices.map((i) => (i.id === id ? { ...i, ...patch } : i)),
      }))
    },
    [],
  )

  const recordInvoicePayment = useCallback((id: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((inv) => {
        if (inv.id !== id) return inv
        const paid = round2(Math.min(inv.total, inv.amountPaid + amount))
        const status = paid >= inv.total ? 'Paid' : paid > 0 ? 'Partially Paid' : inv.status
        return { ...inv, amountPaid: paid, status }
      }),
    }))
  }, [])

  const updateShipment = useCallback((id: string, patch: Partial<Shipment>) => {
    setState((prev) => ({
      ...prev,
      shipments: prev.shipments.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }))
  }, [])

  const advanceShipmentStatus = useCallback((id: string, status: ShipmentStatus) => {
    setState((prev) => {
      const shipment = prev.shipments.find((s) => s.id === id)
      const soId = shipment?.soId
      return {
        ...prev,
        shipments: prev.shipments.map((s) => (s.id === id ? { ...s, status } : s)),
        salesOrders: prev.salesOrders.map((so) => {
          if (so.id !== soId) return so
          if (status === 'In Transit' || status === 'Delayed') return { ...so, status: 'Shipped' }
          if (status === 'Delivered') return { ...so, status: 'Delivered' }
          return so
        }),
      }
    })
  }, [])

  const confirmDelivery = useCallback((id: string, receivedBy: string, deliveredOn: string) => {
    setState((prev) => {
      const shipment = prev.shipments.find((s) => s.id === id)
      return {
        ...prev,
        shipments: prev.shipments.map((s) =>
          s.id === id
            ? { ...s, status: 'Delivered', receivedBy, deliveredOn, remarks: s.remarks }
            : s,
        ),
        salesOrders: prev.salesOrders.map((so) =>
          so.id === shipment?.soId ? { ...so, status: 'Delivered' } : so,
        ),
      }
    })
  }, [])

  const toggleTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }))
  }, [])

  const addProduct = useCallback((draft: Omit<Product, 'id'>) => {
    setState((prev) => ({
      ...prev,
      products: [...prev.products, { ...draft, id: uid('PRD') }],
    }))
  }, [])

  const updateProduct = useCallback((id: string, patch: Partial<Product>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }))
  }, [])

  const addSupplier = useCallback((draft: Omit<Supplier, 'id' | 'transactions'>) => {
    setState((prev) => ({
      ...prev,
      suppliers: [...prev.suppliers, { ...draft, id: uid('SUP'), transactions: 0 }],
    }))
  }, [])

  const updateSupplier = useCallback((id: string, patch: Partial<Supplier>) => {
    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }))
  }, [])

  const addCustomer = useCallback((draft: Omit<Customer, 'id' | 'transactions'>) => {
    setState((prev) => ({
      ...prev,
      customers: [...prev.customers, { ...draft, id: uid('CUS'), transactions: 0 }],
    }))
  }, [])

  const updateCustomer = useCallback((id: string, patch: Partial<Customer>) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }))
  }, [])

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
  }, [])

  const resetDemo = useCallback(() => {
    setState(createInitialState())
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
  }, [])

  const value = useMemo<StoreValue>(
    () => ({
      state,
      addPurchaseOrder,
      updatePOStatus,
      addGRN,
      verifyGRN,
      updatePaymentStatus,
      addPayment,
      addSalesOrder,
      updateSOStatus,
      createInvoiceForSO,
      createShipmentForSO,
      updateInvoice,
      recordInvoicePayment,
      updateShipment,
      advanceShipmentStatus,
      confirmDelivery,
      toggleTask,
      addProduct,
      updateProduct,
      addSupplier,
      updateSupplier,
      addCustomer,
      updateCustomer,
      updateSettings,
      resetDemo,
    }),
    [
      state,
      addPurchaseOrder,
      updatePOStatus,
      addGRN,
      verifyGRN,
      updatePaymentStatus,
      addPayment,
      addSalesOrder,
      updateSOStatus,
      createInvoiceForSO,
      createShipmentForSO,
      updateInvoice,
      recordInvoicePayment,
      updateShipment,
      advanceShipmentStatus,
      confirmDelivery,
      toggleTask,
      addProduct,
      updateProduct,
      addSupplier,
      updateSupplier,
      addCustomer,
      updateCustomer,
      updateSettings,
      resetDemo,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

function isoPlus(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00`)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

export const DEMO_DEFAULT_SETTINGS = defaultSettings
