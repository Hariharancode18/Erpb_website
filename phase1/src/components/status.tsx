import type {
  GRNStatus,
  InvoiceStatus,
  PaymentStatus,
  POStatus,
  ShipmentStatus,
  SOStatus,
  CustomerStatus,
  SupplierStatus,
} from '../types'
import { Badge, type Tone } from './ui'

const poTones: Record<POStatus, Tone> = {
  Draft: 'slate',
  'Pending Approval': 'amber',
  Approved: 'blue',
  Rejected: 'red',
  Completed: 'green',
}

export function POStatusBadge({ status }: { status: POStatus }) {
  return <Badge tone={poTones[status]} dot>{status}</Badge>
}

const grnTones: Record<GRNStatus, Tone> = { Recorded: 'amber', Verified: 'green' }
export function GRNStatusBadge({ status }: { status: GRNStatus }) {
  return <Badge tone={grnTones[status]} dot>{status}</Badge>
}

const paymentTones: Record<PaymentStatus, Tone> = { Pending: 'amber', Processing: 'blue', Paid: 'green' }
export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <Badge tone={paymentTones[status]} dot>{status}</Badge>
}

const soTones: Record<SOStatus, Tone> = {
  'Pending Confirmation': 'amber',
  Confirmed: 'blue',
  Invoiced: 'violet',
  Shipped: 'gold',
  Delivered: 'green',
  Cancelled: 'red',
}
export function SOStatusBadge({ status }: { status: SOStatus }) {
  return <Badge tone={soTones[status]} dot>{status}</Badge>
}

const invoiceTones: Record<InvoiceStatus, Tone> = {
  Unpaid: 'amber',
  'Partially Paid': 'blue',
  Paid: 'green',
  Overdue: 'red',
}
export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  return <Badge tone={invoiceTones[status]} dot>{status}</Badge>
}

const shipmentTones: Record<ShipmentStatus, Tone> = {
  Preparing: 'slate',
  'In Transit': 'blue',
  Delivered: 'green',
  Delayed: 'red',
}
export function ShipmentStatusBadge({ status }: { status: ShipmentStatus }) {
  return <Badge tone={shipmentTones[status]} dot>{status}</Badge>
}

export function ActiveStatusBadge({ status }: { status: SupplierStatus | CustomerStatus }) {
  return <Badge tone={status === 'Active' ? 'green' : 'slate'} dot>{status}</Badge>
}
