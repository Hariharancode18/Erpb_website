import type { Customer, Invoice, Settings } from '../types'
import { inrExact, fmtDate } from '../utils/format'
import { lineBase, lineTax } from '../utils/calc'
import { LogoMark } from './Logo'

function amountInWords(amount: number): string {
  const a = Math.round(amount)
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']
  function two(n: number): string {
    if (n < 20) return ones[n]!
    return `${tens[Math.floor(n / 10)]}${n % 10 ? ` ${ones[n % 10]}` : ''}`
  }
  function three(n: number): string {
    if (n >= 100) return `${ones[Math.floor(n / 100)]} Hundred${n % 100 ? ` ${two(n % 100)}` : ''}`
    return two(n)
  }
  if (a === 0) return 'Zero Rupees Only'
  const crore = Math.floor(a / 1_00_00_000)
  const lakh = Math.floor((a % 1_00_00_000) / 1_00_000)
  const thousand = Math.floor((a % 1_00_000) / 1_000)
  const hundred = a % 1_000
  const parts: string[] = []
  if (crore) parts.push(`${three(crore)} Crore`)
  if (lakh) parts.push(`${three(lakh)} Lakh`)
  if (thousand) parts.push(`${three(thousand)} Thousand`)
  if (hundred) parts.push(three(hundred))
  return `${parts.join(' ')} Rupees Only`
}

const HSN: Record<string, string> = {
  LGT: '9405',
  POL: '7308',
  ELE: '8544',
  DBX: '8537',
  FLP: '8536',
  FAN: '8414',
}

export function InvoiceDocument({
  invoice,
  customer,
  settings,
}: {
  invoice: Invoice
  customer?: Customer
  settings: Settings
}) {
  const cgst = invoice.taxTotal / 2
  const sgst = invoice.taxTotal / 2
  const balance = invoice.total - invoice.amountPaid

  return (
    <div id="invoice-sheet" className="mx-auto w-full min-w-[680px] max-w-[820px] bg-white p-6 text-ink-800 sm:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-brand-700 pb-4">
        <div className="flex items-start gap-3">
          <LogoMark size={44} />
          <div>
            <h2 className="text-[18px] font-bold leading-tight tracking-tight text-brand-800">{settings.companyName}</h2>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-500">
              {settings.tagline}
            </p>
            <p className="mt-1.5 text-[11px] leading-snug text-ink-600">
              {settings.addressLine}, {settings.city} – {settings.pincode}, {settings.state}
              <br />
              Office: {settings.phone}
              <br />
              GSTIN: {settings.gstin}
              <br />
              Udyam Registration: {settings.udyamRegistration}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-ink-400">Tax invoice</p>
          <p className="mt-0.5 text-[16px] font-bold tracking-tight text-ink-900">{invoice.id}</p>
          <span className="mt-1.5 inline-flex rounded bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-700 ring-1 ring-inset ring-amber-500/20">
            Demo document
          </span>
        </div>
      </div>

      {/* Meta */}
      <div className="mt-4 grid grid-cols-2 gap-5">
        <div className="text-[11px] leading-snug text-ink-600">
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">Billed to</p>
          <p className="mt-1 text-[13px] font-semibold text-ink-900">{invoice.customerName}</p>
          {customer?.contactPerson && <p>Attn: {customer.contactPerson}</p>}
          <p>{customer?.location ?? ''}</p>
          <p>
            GSTIN: {customer?.gstin ?? '—'}
            {customer?.phone ? ` · ${customer.phone}` : ''}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[10.5px]">
          <div>
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-ink-400">Invoice date</p>
            <p className="mt-0.5 font-medium text-ink-800">{fmtDate(invoice.date)}</p>
          </div>
          <div>
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-ink-400">Due date</p>
            <p className="mt-0.5 font-medium text-ink-800">{fmtDate(invoice.dueDate)}</p>
          </div>
          <div>
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-ink-400">Sales order</p>
            <p className="mt-0.5 font-medium text-ink-800">{invoice.soId}</p>
          </div>
          <div>
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-ink-400">Terms</p>
            <p className="mt-0.5 font-medium text-ink-800">30 days credit</p>
          </div>
        </div>
      </div>

      {/* Items */}
      <table className="mt-4 w-full border-collapse text-left">
        <thead>
          <tr className="bg-brand-800 text-white">
            <th className="rounded-l px-2 py-1.5 text-[9px] font-semibold uppercase tracking-wider">#</th>
            <th className="px-2 py-1.5 text-[9px] font-semibold uppercase tracking-wider">Description</th>
            <th className="px-2 py-1.5 text-[9px] font-semibold uppercase tracking-wider">HSN</th>
            <th className="px-2 py-1.5 text-right text-[9px] font-semibold uppercase tracking-wider">Qty</th>
            <th className="px-2 py-1.5 text-right text-[9px] font-semibold uppercase tracking-wider">Rate</th>
            <th className="px-2 py-1.5 text-right text-[9px] font-semibold uppercase tracking-wider">Taxable</th>
            <th className="rounded-r px-2 py-1.5 text-right text-[9px] font-semibold uppercase tracking-wider">GST 18%</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, i) => (
            <tr key={`${item.productId}-${i}`} className="border-b border-ink-100 text-[10px]">
              <td className="px-2 py-1.5 text-ink-400">{i + 1}</td>
              <td className="px-2 py-1.5">
                <p className="font-medium text-ink-900">{item.name}</p>
                <p className="text-[9px] text-ink-400">{item.code} · {item.unit}</p>
              </td>
              <td className="px-2 py-1.5 text-ink-500">{HSN[item.code.slice(0, 3)] ?? '—'}</td>
              <td className="px-2 py-1.5 text-right tabular-nums text-ink-700">{item.qty}</td>
              <td className="px-2 py-1.5 text-right tabular-nums text-ink-700">{inrExact(item.unitPrice)}</td>
              <td className="px-2 py-1.5 text-right tabular-nums text-ink-700">{inrExact(lineBase(item))}</td>
              <td className="px-2 py-1.5 text-right tabular-nums text-ink-700">{inrExact(lineTax(item))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="mt-4 flex flex-col-reverse gap-5 sm:flex-row sm:justify-between">
        <div className="max-w-[56%] text-[9.5px] leading-relaxed text-ink-500">
          <p className="font-semibold uppercase tracking-[0.14em] text-ink-400">Amount in words</p>
          <p className="mt-0.5 font-medium text-ink-700">{amountInWords(invoice.total)}</p>
          <p className="mt-3 font-semibold uppercase tracking-[0.14em] text-ink-400">Notes</p>
          <p className="mt-0.5">
            Illustrative invoice for prototype review. Goods once sold will only be taken back as per company policy.
            Subject to Erode jurisdiction.
          </p>
          <div className="mt-3 rounded bg-brand-50 px-2.5 py-1.5 ring-1 ring-inset ring-brand-600/10">
            <p className="text-[9px] font-semibold uppercase tracking-wider text-brand-800">Bank details (demo)</p>
            <p className="mt-0.5 text-brand-900/80">Current A/C 0000 0000 1234 · IFSC DEMO0000123 · Erode Main Branch</p>
          </div>
        </div>
        <div className="w-full max-w-[240px] space-y-1 text-[10.5px]">
          <div className="flex justify-between text-ink-600">
            <span>Taxable value</span>
            <span className="tabular-nums">{inrExact(invoice.subtotal)}</span>
          </div>
          <div className="flex justify-between text-ink-600">
            <span>CGST @ 9%</span>
            <span className="tabular-nums">{inrExact(cgst)}</span>
          </div>
          <div className="flex justify-between text-ink-600">
            <span>SGST @ 9%</span>
            <span className="tabular-nums">{inrExact(sgst)}</span>
          </div>
          <div className="!mt-2 flex justify-between rounded bg-brand-800 px-2.5 py-1.5 text-[12px] font-bold text-white">
            <span>Total</span>
            <span className="tabular-nums">{inrExact(invoice.total)}</span>
          </div>
          {invoice.amountPaid > 0 && (
            <>
              <div className="flex justify-between pt-0.5 text-ink-600">
                <span>Received (demo)</span>
                <span className="tabular-nums">{inrExact(invoice.amountPaid)}</span>
              </div>
              <div className="flex justify-between border-t border-ink-100 pt-1 font-semibold text-ink-900">
                <span>Balance due</span>
                <span className="tabular-nums">{inrExact(balance)}</span>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-end justify-between gap-4 border-t border-ink-100 pt-3">
        <p className="max-w-[62%] text-[8.5px] leading-relaxed text-ink-400">
          System-generated demo invoice from the Sri Ganesh Agencies Phase 1 prototype. Not a valid tax document. No real
          goods, payments or taxes are involved.
        </p>
        <div className="text-right">
          <div className="mb-1 ml-auto h-8 w-28 border-b border-ink-300" />
          <p className="text-[10px] font-semibold text-ink-700">For {settings.companyName}</p>
          <p className="text-[9px] text-ink-400">Authorised signatory</p>
        </div>
      </div>
    </div>
  )
}
