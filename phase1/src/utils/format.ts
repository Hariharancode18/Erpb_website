export const DEMO_TODAY = '2026-11-28'

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const inr2Formatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function inr(value: number): string {
  return inrFormatter.format(Math.round(value))
}

export function inrExact(value: number): string {
  return inr2Formatter.format(value)
}

/** Indian compact notation: ₹12.4 L, ₹1.05 Cr, else full rupees. */
export function inrCompact(value: number): string {
  const abs = Math.abs(value)
  if (abs >= 1_00_00_000) return `₹${(value / 1_00_00_000).toFixed(2)} Cr`
  if (abs >= 1_00_000) return `₹${(value / 1_00_000).toFixed(2)} L`
  if (abs >= 1_000) return `₹${(value / 1_000).toFixed(1)} K`
  return `₹${Math.round(value)}`
}

/** Short axis-friendly money label without spaces so it never wraps. */
export function inrAxis(value: number): string {
  const abs = Math.abs(value)
  if (abs >= 1_00_00_000) return `₹${(value / 1_00_00_000).toFixed(1)}Cr`
  if (abs >= 1_00_000) return `₹${(value / 1_00_000).toFixed(0)}L`
  if (abs >= 1_000) return `₹${(value / 1_000).toFixed(0)}K`
  return `₹${Math.round(value)}`
}

export function num(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value)
}

export function fmtDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function fmtDateShort(iso: string): string {
  const d = new Date(`${iso}T00:00:00`)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
}

export function daysFromToday(iso: string, today = DEMO_TODAY): number {
  const a = new Date(`${iso}T00:00:00`).getTime()
  const b = new Date(`${today}T00:00:00`).getTime()
  return Math.round((a - b) / 86_400_000)
}

export function dueLabel(iso: string, today = DEMO_TODAY): string {
  const diff = daysFromToday(iso, today)
  if (diff === 0) return 'Due today'
  if (diff === 1) return 'Due tomorrow'
  if (diff > 1) return `Due in ${diff} days`
  if (diff === -1) return '1 day overdue'
  return `${Math.abs(diff)} days overdue`
}

export function initials(name: string): string {
  return name
    .replace(/[^a-zA-Z ]/g, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')
}

export function monthBuckets(count: number, anchor = DEMO_TODAY): { key: string; label: string }[] {
  const d = new Date(`${anchor}T00:00:00`)
  const out: { key: string; label: string }[] = []
  for (let i = count - 1; i >= 0; i--) {
    const m = new Date(d.getFullYear(), d.getMonth() - i, 1)
    out.push({
      key: `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}`,
      label: m.toLocaleDateString('en-IN', { month: 'short' }),
    })
  }
  return out
}

export function monthKey(iso: string): string {
  return iso.slice(0, 7)
}

export function nextDocNumber(prefix: string, year: string, existing: string[]): string {
  const re = new RegExp(`^${prefix}-${year}-(\\d+)$`)
  let max = 0
  for (const id of existing) {
    const m = id.match(re)
    if (m) max = Math.max(max, Number(m[1]))
  }
  return `${prefix}-${year}-${String(max + 1).padStart(4, '0')}`
}
