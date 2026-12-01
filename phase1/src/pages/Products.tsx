import { useEffect, useMemo, useState } from 'react'
import { Boxes, LayoutGrid, PackagePlus, Pencil, Rows3, SearchX, TriangleAlert } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import { PRODUCT_CATEGORIES, type Product, type ProductCategory } from '../types'
import { inr, num } from '../utils/format'
import { Badge, Button, DemoNote, EmptyState, Field, Modal, SearchInput, Select } from '../components/ui'
import { cn } from '../utils/cn'

const brandTone = (brand: string) => {
  const known = ['Crompton', 'Havells', 'Panasonic', 'Schneider Electric', 'Siemens', 'Philips', 'ABB', 'Polycab', 'Legrand']
  return known.includes(brand) ? 'blue' : 'slate'
}

const categoryAccent: Record<ProductCategory, string> = {
  'Lighting Solutions': 'bg-amber-500',
  'Poles and Pole Accessories': 'bg-ink-400',
  'Electrical Products and Accessories': 'bg-sky-500',
  'Electrical Distribution Boxes': 'bg-violet-500',
  'Flameproof, Weatherproof and Waterproof Products': 'bg-rose-500',
  'Fans and Ventilation': 'bg-brand-500',
}

const shortCategory: Record<ProductCategory, string> = {
  'Lighting Solutions': 'Lighting',
  'Poles and Pole Accessories': 'Poles & accessories',
  'Electrical Products and Accessories': 'Electrical products',
  'Electrical Distribution Boxes': 'Distribution boxes',
  'Flameproof, Weatherproof and Waterproof Products': 'Flameproof & weatherproof',
  'Fans and Ventilation': 'Fans & ventilation',
}

export default function Products() {
  const { state, addProduct, updateProduct } = useStore()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'All' | ProductCategory>('All')
  const [brand, setBrand] = useState('All')
  const [lowOnly, setLowOnly] = useState(false)
  const [view, setView] = useState<'grouped' | 'table'>('grouped')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)

  const brands = useMemo(() => [...new Set(state.products.map((p) => p.brand))].sort(), [state.products])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.products.filter((p) => {
      const matchesQuery = !q || p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
      const matchesCategory = category === 'All' || p.category === category
      const matchesBrand = brand === 'All' || p.brand === brand
      const matchesLow = !lowOnly || p.stock < state.settings.lowStockThreshold
      return matchesQuery && matchesCategory && matchesBrand && matchesLow
    })
  }, [state.products, state.settings.lowStockThreshold, query, category, brand, lowOnly])

  const grouped = useMemo(() => {
    return PRODUCT_CATEGORIES.map((cat) => ({
      category: cat,
      items: filtered.filter((p) => p.category === cat),
    })).filter((g) => g.items.length > 0)
  }, [filtered])

  const lowStock = state.products.filter((p) => p.stock < state.settings.lowStockThreshold)
  const catalogueValue = state.products.reduce((s, p) => s + p.price * p.stock, 0)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[21px] font-semibold tracking-tight text-ink-900">Product catalogue</h2>
          <p className="mt-0.5 text-[13px] text-ink-500">
            {state.products.length} electrical lines across {PRODUCT_CATEGORIES.length} categories. Prices are indicative.
          </p>
        </div>
        <DemoNote>Catalogue & pricing illustrative</DemoNote>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-4">
          <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink-500"><Boxes size={13} /> Catalogue lines</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink-900">{state.products.length}</p>
        </div>
        <div className="card p-4">
          <p className="text-[11.5px] font-medium text-ink-500">Stock value (indicative)</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink-900">{inr(catalogueValue)}</p>
        </div>
        <div className="card p-4">
          <p className="text-[11.5px] font-medium text-ink-500">Brands represented</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink-900">{brands.length}</p>
        </div>
        <div className={cn('card p-4', lowStock.length > 0 && 'ring-1 ring-rose-200')}>
          <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink-500"><TriangleAlert size={13} /> Below reorder level</p>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="text-[20px] font-semibold tabular-nums text-rose-600">{lowStock.length}</span>
            <button type="button" onClick={() => setLowOnly((v) => !v)} className="text-[11px] font-medium text-ink-500 underline-offset-2 hover:underline">
              {lowOnly ? 'Show all' : 'Filter list'}
            </button>
          </p>
        </div>
      </div>

      {/* Category chips */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setCategory('All')}
          className={cn(
            'rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors',
            category === 'All' ? 'border-brand-700 bg-brand-700 text-white' : 'border-ink-200 bg-white text-ink-600 hover:border-ink-300',
          )}
        >
          All categories · {state.products.length}
        </button>
        {PRODUCT_CATEGORIES.map((cat) => {
          const count = state.products.filter((p) => p.category === cat).length
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(category === cat ? 'All' : cat)}
              className={cn(
                'flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors',
                category === cat ? 'border-brand-700 bg-brand-700 text-white' : 'border-ink-200 bg-white text-ink-600 hover:border-ink-300',
              )}
            >
              <span className={cn('h-1.5 w-1.5 rounded-full', categoryAccent[cat])} />
              {shortCategory[cat]} · {count}
            </button>
          )
        })}
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-ink-100 p-4">
          <SearchInput value={query} onChange={setQuery} placeholder="Search product, code or brand…" className="w-full sm:max-w-xs" />
          <Select value={brand} onChange={(e) => setBrand(e.target.value)} className="w-full sm:w-44" aria-label="Filter by brand">
            <option value="All">All brands</option>
            {brands.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </Select>
          <label className="flex cursor-pointer items-center gap-1.5 text-[12px] font-medium text-ink-600">
            <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} className="h-3.5 w-3.5 accent-brand-700" />
            Low stock only
          </label>
          <div className="ml-auto flex items-center gap-1 rounded-lg border border-ink-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setView('grouped')}
              className={cn('flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-medium', view === 'grouped' ? 'bg-ink-100 text-ink-800' : 'text-ink-500 hover:text-ink-800')}
              aria-pressed={view === 'grouped'}
            >
              <LayoutGrid size={13} /> Grouped
            </button>
            <button
              type="button"
              onClick={() => setView('table')}
              className={cn('flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-medium', view === 'table' ? 'bg-ink-100 text-ink-800' : 'text-ink-500 hover:text-ink-800')}
              aria-pressed={view === 'table'}
            >
              <Rows3 size={13} /> Table
            </button>
          </div>
          <Button
            variant="primary"
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            <PackagePlus size={15} /> Add product
          </Button>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<SearchX size={20} />}
            title="No products match"
            description={`Try a different search, brand or category — the catalogue has ${state.products.length} demo lines.`}
            action={<Button variant="secondary" onClick={() => { setQuery(''); setCategory('All'); setBrand('All'); setLowOnly(false) }}>Clear filters</Button>}
          />
        ) : view === 'grouped' ? (
          <div className="divide-y divide-ink-100">
            {grouped.map((group) => (
              <div key={group.category}>
                <div className="flex items-center gap-2 bg-ink-50/50 px-4 py-2.5">
                  <span className={cn('h-2 w-2 rounded-full', categoryAccent[group.category])} />
                  <h3 className="text-[12px] font-semibold uppercase tracking-wider text-ink-600">{group.category}</h3>
                  <span className="text-[11px] text-ink-400">{group.items.length} lines</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-ink-100">
                        <th className="th py-2">Product code</th>
                        <th className="th py-2">Product name</th>
                        <th className="th py-2">Brand</th>
                        <th className="th py-2 text-right">Indicative price</th>
                        <th className="th py-2 text-right">Stock</th>
                        <th className="th py-2 text-right">Edit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink-100/70">
                      {group.items.map((p) => (
                        <tr key={p.id} className="transition-colors hover:bg-ink-50/40">
                          <td className="td py-2.5 font-mono text-[11.5px] text-ink-500">{p.code}</td>
                          <td className="td py-2.5 text-[12.5px] font-medium text-ink-900">{p.name}</td>
                          <td className="td py-2.5"><Badge tone={brandTone(p.brand)}>{p.brand}</Badge></td>
                          <td className="td py-2.5 text-right tabular-nums text-ink-800">
                            {inr(p.price)}
                            <span className="text-[10.5px] text-ink-400"> /{p.unit}</span>
                          </td>
                          <td className="td py-2.5 text-right">
                            <span
                              className={cn(
                                'tabular-nums',
                                p.stock === 0 ? 'font-medium text-rose-600' : p.stock < state.settings.lowStockThreshold ? 'font-medium text-amber-700' : 'text-ink-600',
                              )}
                            >
                              {num(p.stock)}
                            </span>
                            {p.stock < state.settings.lowStockThreshold && (
                              <span className="ml-1 text-[10px] text-amber-600">low</span>
                            )}
                          </td>
                          <td className="td py-2.5 text-right">
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => {
                                setEditing(p)
                                setFormOpen(true)
                              }}
                              aria-label={`Edit ${p.name}`}
                            >
                              <Pencil size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-ink-100 bg-ink-50/60">
                <tr>
                  <th className="th">Code</th>
                  <th className="th">Product</th>
                  <th className="th">Category</th>
                  <th className="th">Brand</th>
                  <th className="th text-right">Price</th>
                  <th className="th text-right">Stock</th>
                  <th className="th text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {filtered.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-ink-50/40">
                    <td className="td font-mono text-[11.5px] text-ink-500">{p.code}</td>
                    <td className="td text-[12.5px] font-medium text-ink-900">{p.name}</td>
                    <td className="td"><span className="flex items-center gap-1.5 text-[11.5px] text-ink-600"><span className={cn('h-1.5 w-1.5 rounded-full', categoryAccent[p.category])} />{shortCategory[p.category]}</span></td>
                    <td className="td"><Badge tone={brandTone(p.brand)}>{p.brand}</Badge></td>
                    <td className="td text-right tabular-nums text-ink-800">{inr(p.price)}</td>
                    <td className={cn('td text-right tabular-nums', p.stock < state.settings.lowStockThreshold ? 'font-medium text-amber-700' : 'text-ink-600')}>{num(p.stock)}</td>
                    <td className="td text-right">
                      <button type="button" className="icon-btn" onClick={() => { setEditing(p); setFormOpen(true) }} aria-label={`Edit ${p.name}`}>
                        <Pencil size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ProductForm
        open={formOpen}
        product={editing}
        onClose={() => setFormOpen(false)}
        onSubmit={(draft) => {
          if (editing) {
            updateProduct(editing.id, draft)
            toast('Product updated', { description: `${editing.code} · ${draft.name}` })
          } else {
            addProduct(draft)
            toast('Product added to catalogue', { description: `${draft.code} · ${draft.name} (demo record)` })
          }
          setFormOpen(false)
        }}
      />
    </div>
  )
}

function ProductForm({
  open,
  product,
  onClose,
  onSubmit,
}: {
  open: boolean
  product: Product | null
  onClose: () => void
  onSubmit: (draft: Omit<Product, 'id'>) => void
}) {
  const { toast } = useToast()
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState<ProductCategory>('Lighting Solutions')
  const [brand, setBrand] = useState('Crompton')
  const [unit, setUnit] = useState('Nos')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    setCode(product?.code ?? '')
    setName(product?.name ?? '')
    setCategory(product?.category ?? 'Lighting Solutions')
    setBrand(product?.brand ?? 'Crompton')
    setUnit(product?.unit ?? 'Nos')
    setPrice(product ? String(product.price) : '')
    setStock(product ? String(product.stock) : '')
    setErrors({})
  }, [open, product])

  function submit() {
    const next: Record<string, string> = {}
    if (!code.trim()) next.code = 'Product code is required.'
    if (!name.trim()) next.name = 'Product name is required.'
    if (!price || Number(price) <= 0) next.price = 'Enter an indicative price greater than zero.'
    if (stock === '' || Number(stock) < 0) next.stock = 'Enter stock quantity (0 or more).'
    setErrors(next)
    if (Object.keys(next).length > 0) {
      toast('Please complete the highlighted fields', { kind: 'warning' })
      return
    }
    onSubmit({
      code: code.trim().toUpperCase(),
      name: name.trim(),
      category,
      brand,
      unit,
      price: Number(price),
      stock: Number(stock),
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? 'Edit product' : 'Add product'}
      subtitle="Demo catalogue entry — pricing is indicative and not a quotation."
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit}>{product ? 'Save changes' : 'Add to catalogue'}</Button>
        </>
      }
    >
      <div className="space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Product code" required error={errors.code}>
            <input className="input font-mono uppercase" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. LGT-1009" />
          </Field>
          <Field label="Unit">
            <Select value={unit} onChange={(e) => setUnit(e.target.value)}>
              {['Nos', 'Roll', 'Set', 'Metre', 'Kg', 'Length', 'Box'].map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Product name" required error={errors.name}>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. LED Panel Light 24W Round" />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Category" required>
            <Select value={category} onChange={(e) => setCategory(e.target.value as ProductCategory)}>
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </Field>
          <Field label="Brand">
            <Select value={brand} onChange={(e) => setBrand(e.target.value)}>
              {['Crompton', 'Havells', 'Panasonic', 'Schneider Electric', 'Siemens', 'Philips', 'ABB', 'Polycab', 'Legrand', 'Unbranded'].map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Indicative price (₹)" required error={errors.price}>
            <input type="number" min={1} className="input" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0" />
          </Field>
          <Field label="Stock quantity" required error={errors.stock}>
            <input type="number" min={0} className="input" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="0" />
          </Field>
        </div>
        <p className="rounded-lg bg-brand-50 px-3 py-2 text-[11.5px] leading-relaxed text-brand-900/80 ring-1 ring-inset ring-brand-600/10">
          Brand names follow the company catalogue for illustration only. They do not imply an actual supplier relationship.
        </p>
      </div>
    </Modal>
  )
}
