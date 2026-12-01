import type { ReactNode } from 'react'
import type { OrderItem, Shipment } from '../types'
import { Modal, Avatar, Badge } from './ui'
import { inr, inrExact, fmtDate } from '../utils/format'
import { lineBase, lineTax, orderTotals } from '../utils/calc'
import { ShipmentStatusBadge } from './status'
import { MapPin, Package, Truck, CheckCircle2, Circle } from 'lucide-react'

export function ItemsTable({ items }: { items: OrderItem[] }) {
  const totals = orderTotals(items)
  return (
    <div className="overflow-hidden rounded-xl border border-ink-100">
      <table className="w-full">
        <thead className="bg-ink-50">
          <tr>
            <th className="th py-2.5">Item</th>
            <th className="th py-2.5 text-right">Qty</th>
            <th className="th py-2.5 text-right">Rate</th>
            <th className="th py-2.5 text-right">GST</th>
            <th className="th py-2.5 text-right">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-100">
          {items.map((item, i) => (
            <tr key={`${item.productId}-${i}`}>
              <td className="td py-2.5">
                <p className="font-medium text-ink-900">{item.name}</p>
                <p className="text-[11.5px] text-ink-400">
                  {item.code} · {item.unit}
                </p>
              </td>
              <td className="td py-2.5 text-right tabular-nums">{item.qty}</td>
              <td className="td py-2.5 text-right tabular-nums">{inr(item.unitPrice)}</td>
              <td className="td py-2.5 text-right tabular-nums text-ink-500">{inr(lineTax(item))}</td>
              <td className="td py-2.5 text-right font-medium tabular-nums text-ink-900">{inr(lineBase(item))}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-ink-50/60 text-[13px]">
          <tr>
            <td colSpan={4} className="px-4 py-2 text-right text-ink-500">Taxable value</td>
            <td className="px-4 py-2 text-right tabular-nums text-ink-700">{inrExact(totals.subtotal)}</td>
          </tr>
          <tr>
            <td colSpan={4} className="px-4 py-2 text-right text-ink-500">GST (18%)</td>
            <td className="px-4 py-2 text-right tabular-nums text-ink-700">{inrExact(totals.taxTotal)}</td>
          </tr>
          <tr className="border-t border-ink-200">
            <td colSpan={4} className="px-4 py-2.5 text-right font-semibold text-ink-900">Total</td>
            <td className="px-4 py-2.5 text-right font-bold tabular-nums text-brand-800">{inrExact(totals.total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

export function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <span className="text-[12.5px] text-ink-500">{label}</span>
      <span className="text-right text-[12.5px] font-medium text-ink-800">{children}</span>
    </div>
  )
}

export function OrderDetailModal({
  open,
  onClose,
  title,
  subtitle,
  badge,
  meta,
  items,
  footer,
  extra,
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  badge?: ReactNode
  meta: ReactNode
  items: OrderItem[]
  footer?: ReactNode
  extra?: ReactNode
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} subtitle={subtitle} size="lg" footer={footer}>
      <div className="space-y-5">
        {meta}
        {items.length > 0 && <ItemsTable items={items} />}
        {extra}
        {badge}
      </div>
    </Modal>
  )
}

export function ShipmentProgress({ shipment }: { shipment: Shipment }) {
  const steps: { label: string; desc: string; done: boolean; active: boolean }[] = [
    {
      label: 'Preparing',
      desc: 'Packing & documents',
      done: shipment.status !== 'Preparing',
      active: shipment.status === 'Preparing',
    },
    {
      label: 'In transit',
      desc: shipment.status === 'Delayed' ? 'Delayed — follow up' : 'On the road',
      done: shipment.status === 'Delivered',
      active: shipment.status === 'In Transit' || shipment.status === 'Delayed',
    },
    {
      label: 'Delivered',
      desc: shipment.deliveredOn ? `On ${fmtDate(shipment.deliveredOn)}` : 'Awaiting delivery',
      done: shipment.status === 'Delivered',
      active: shipment.status === 'Delivered',
    },
  ]
  return (
    <div className="rounded-xl border border-ink-100 p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-800">
          <Truck size={15} className="text-brand-700" /> Shipment tracking
        </p>
        <ShipmentStatusBadge status={shipment.status} />
      </div>
      <div className="grid grid-cols-3 gap-2">
        {steps.map((s, i) => (
          <div key={s.label} className="relative">
            {i > 0 && (
              <div
                className={`absolute -left-1/2 top-3 h-0.5 w-full ${s.done || s.active ? 'bg-brand-600' : 'bg-ink-100'}`}
                aria-hidden
              />
            )}
            <div className="relative flex flex-col items-start gap-1">
              <span
                className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-white ${
                  s.done || s.active ? 'bg-brand-700 text-white' : 'bg-ink-100 text-ink-400'
                }`}
              >
                {s.done ? <CheckCircle2 size={14} /> : <Circle size={12} />}
              </span>
              <p className={`text-[12px] font-semibold ${s.done || s.active ? 'text-ink-900' : 'text-ink-400'}`}>{s.label}</p>
              <p className="text-[10.5px] leading-tight text-ink-400">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-2 rounded-lg bg-ink-50 p-3 text-[12px] text-ink-600 sm:grid-cols-2">
        <p className="flex items-center gap-1.5"><Truck size={13} className="text-ink-400" /> {shipment.transporter}</p>
        <p className="flex items-center gap-1.5"><Package size={13} className="text-ink-400" /> {shipment.vehicleNo} · {shipment.packages} pkgs · {shipment.weightKg} kg</p>
        <p className="flex items-center gap-1.5"><MapPin size={13} className="text-ink-400" /> {shipment.destination}</p>
        <p className="flex items-center gap-1.5"><Avatar name={shipment.driverName} size={16} /> {shipment.driverName} · {shipment.driverPhone}</p>
      </div>
    </div>
  )
}

export function EntityHeader({ name, sub, badge }: { name: string; sub: string; badge?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-ink-100 bg-ink-50/50 p-3">
      <Avatar name={name} size={40} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-semibold text-ink-900">{name}</p>
        <p className="truncate text-[12px] text-ink-500">{sub}</p>
      </div>
      {badge ?? <Badge tone="slate">Demo record</Badge>}
    </div>
  )
}
