import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { inr, inrAxis } from '../utils/format'

export const chartPalette = ['var(--chart-primary)', 'var(--chart-accent)', '#5E9A6C', '#98A29D', '#8B6F47', '#3D7D4D']

const axisTick = { fontSize: 11.5, fill: '#6B7570' }

function ChartTooltip({
  active,
  payload,
  label,
  suffix,
}: {
  active?: boolean
  payload?: { name?: string; value?: number; color?: string; dataKey?: string }[]
  label?: string
  suffix?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-ink-100 bg-white px-3 py-2 shadow-lift">
      {label && <p className="mb-1 text-[11.5px] font-semibold text-ink-800">{label}</p>}
      {payload.map((p) => (
        <p key={p.dataKey ?? p.name} className="flex items-center gap-1.5 text-[11.5px] text-ink-600">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.color }} />
          <span className="capitalize">{p.name}</span>
          <span className="ml-auto pl-3 font-semibold text-ink-900 tabular-nums">
            {suffix === 'count' ? p.value : inr(p.value ?? 0)}
          </span>
        </p>
      ))}
    </div>
  )
}

export function PurchaseSalesChart({
  data,
  height = 280,
}: {
  data: { month: string; purchase: number; sales: number }[]
  height?: number
}) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -8, bottom: 0 }} barGap={4}>
          <CartesianGrid vertical={false} stroke="#EEF0EF" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={axisTick} dy={6} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={axisTick}
            tickFormatter={(v: number) => inrAxis(v)}
            width={68}
          />
          <Tooltip cursor={{ fill: '#F5F6F5' }} content={<ChartTooltip />} />
          <Legend
            verticalAlign="top"
            align="right"
            iconType="circle"
            iconSize={7}
            wrapperStyle={{ fontSize: 11.5, paddingBottom: 14, color: '#525B57' }}
          />
          <Bar dataKey="purchase" name="Purchases" fill="var(--chart-primary)" radius={[4, 4, 0, 0]} maxBarSize={26} />
          <Bar dataKey="sales" name="Sales" fill="var(--chart-accent)" radius={[4, 4, 0, 0]} maxBarSize={26} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function SalesTrendChart({
  data,
  height = 260,
}: {
  data: { month: string; sales: number }[]
  height?: number
}) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#EEF0EF" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={axisTick} dy={6} />
          <YAxis tickLine={false} axisLine={false} tick={axisTick} tickFormatter={(v: number) => inrAxis(v)} width={68} />
          <Tooltip content={<ChartTooltip />} />
          <Line
            type="monotone"
            dataKey="sales"
            name="Sales"
            stroke="var(--chart-primary)"
            strokeWidth={2.2}
            dot={{ r: 3, fill: 'var(--chart-primary)', strokeWidth: 0 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function CategoryDonut({
  data,
  height = 240,
  thickness = 26,
}: {
  data: { name: string; value: number }[]
  height?: number
  thickness?: number
}) {
  const total = data.reduce((s, d) => s + d.value, 0)
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={thickness >= 26 ? '76%' : '58%'}
            outerRadius="90%"
            paddingAngle={2}
            strokeWidth={0}
          >
            {data.map((entry, i) => (
              <Cell key={entry.name} fill={chartPalette[i % chartPalette.length]} />
            ))}
          </Pie>
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const p = payload[0]
              const name = String(p.name ?? '')
              const value = Number(p.value ?? 0)
              return (
                <div className="rounded-lg border border-ink-100 bg-white px-3 py-2 shadow-lift">
                  <p className="text-[11.5px] font-semibold text-ink-800">{name}</p>
                  <p className="text-[11.5px] text-ink-600 tabular-nums">
                    {inr(value)} · {((value / Math.max(total, 1)) * 100).toFixed(1)}%
                  </p>
                </div>
              )
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

export function HorizontalBars({
  data,
  height = 220,
  color = 'var(--chart-primary)',
}: {
  data: { name: string; value: number }[]
  height?: number
  color?: string
}) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid horizontal={false} stroke="#EEF0EF" />
          <XAxis type="number" tickLine={false} axisLine={false} tick={axisTick} tickFormatter={(v: number) => inrAxis(v)} />
          <YAxis
            type="category"
            dataKey="name"
            tickLine={false}
            axisLine={false}
            width={150}
            tick={{ fontSize: 11, fill: '#525B57' }}
            tickFormatter={(v: string) => (v.length > 22 ? `${v.slice(0, 21)}…` : v)}
          />
          <Tooltip cursor={{ fill: '#F5F6F5' }} content={<ChartTooltip />} />
          <Bar dataKey="value" name="Value" fill={color} radius={[0, 4, 4, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
