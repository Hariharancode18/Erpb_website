export const PRODUCT_CATEGORIES = [
  'Lighting Solutions',
  'Poles and Pole Accessories',
  'Electrical Products and Accessories',
  'Electrical Distribution Boxes',
  'Flameproof, Weatherproof and Waterproof Products',
  'Fans and Ventilation',
] as const

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]

export interface Product {
  id: string
  code: string
  name: string
  category: ProductCategory
  brand: string
  unit: string
  price: number
  stock: number
}

export type SupplierStatus = 'Active' | 'Inactive'

export interface Supplier {
  id: string
  name: string
  contactPerson: string
  phone: string
  email: string
  location: string
  gstin: string
  transactions: number
  status: SupplierStatus
}

export type CustomerStatus = 'Active' | 'Inactive'
export type CustomerType = 'Retailer' | 'Contractor' | 'Industrial'

export interface Customer {
  id: string
  name: string
  contactPerson: string
  phone: string
  email: string
  location: string
  gstin: string
  type: CustomerType
  transactions: number
  status: CustomerStatus
}

export interface OrderItem {
  productId: string
  name: string
  code: string
  unit: string
  qty: number
  unitPrice: number
  taxPct: number
}

export type POStatus = 'Draft' | 'Pending Approval' | 'Approved' | 'Rejected' | 'Completed'

export interface PurchaseOrder {
  id: string
  date: string
  expectedDate: string
  supplierId: string
  supplierName: string
  items: OrderItem[]
  status: POStatus
  notes: string
  createdBy: string
}

export type GRNStatus = 'Recorded' | 'Verified'

export interface GRNItem {
  productId: string
  name: string
  received: number
  accepted: number
  damaged: number
}

export interface GRN {
  id: string
  date: string
  poId: string
  supplierName: string
  items: GRNItem[]
  status: GRNStatus
  remarks: string
}

export type PaymentStatus = 'Pending' | 'Processing' | 'Paid'
export type PaymentMethod = 'NEFT' | 'RTGS' | 'Cheque' | 'UPI'

export interface SupplierPayment {
  id: string
  date: string
  dueDate: string
  supplierName: string
  poId: string
  amount: number
  method: PaymentMethod
  reference: string
  note: string
  status: PaymentStatus
}

export type SOStatus =
  | 'Pending Confirmation'
  | 'Confirmed'
  | 'Invoiced'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'

export interface SalesOrder {
  id: string
  date: string
  expectedDate: string
  customerId: string
  customerName: string
  items: OrderItem[]
  status: SOStatus
  notes: string
  invoiceId?: string
  shipmentId?: string
}

export type InvoiceStatus = 'Unpaid' | 'Partially Paid' | 'Paid' | 'Overdue'

export interface Invoice {
  id: string
  date: string
  dueDate: string
  customerId: string
  customerName: string
  soId: string
  items: OrderItem[]
  subtotal: number
  taxTotal: number
  total: number
  amountPaid: number
  status: InvoiceStatus
}

export type ShipmentStatus = 'Preparing' | 'In Transit' | 'Delivered' | 'Delayed'

export interface Shipment {
  id: string
  soId: string
  customerName: string
  destination: string
  transporter: string
  vehicleNo: string
  driverName: string
  driverPhone: string
  dispatchDate: string
  expectedDate: string
  status: ShipmentStatus
  packages: number
  weightKg: number
  remarks: string
  deliveredOn?: string
  receivedBy?: string
}

export type TaskPriority = 'High' | 'Medium' | 'Low'

export interface Task {
  id: string
  title: string
  due: string
  priority: TaskPriority
  tag: string
  done: boolean
}

export interface NotificationSettings {
  lowStock: boolean
  approvals: boolean
  payments: boolean
}

export interface Settings {
  companyName: string
  tagline: string
  udyamRegistration: string
  addressLine: string
  city: string
  state: string
  pincode: string
  phone: string
  email: string
  gstin: string
  invoicePrefix: string
  lowStockThreshold: number
  notifications: NotificationSettings
}

export interface DemoState {
  products: Product[]
  suppliers: Supplier[]
  customers: Customer[]
  purchaseOrders: PurchaseOrder[]
  grns: GRN[]
  supplierPayments: SupplierPayment[]
  salesOrders: SalesOrder[]
  invoices: Invoice[]
  shipments: Shipment[]
  tasks: Task[]
  settings: Settings
}
