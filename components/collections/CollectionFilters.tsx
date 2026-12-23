import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { SunglassProduct } from '@/store/commerce'

const fields = [
  ['shape', 'Frame Shape', 'All shapes'],
  ['frameColour', 'Frame Colour', 'All frame colours'],
  ['material', 'Frame Material', 'All materials'],
  ['lensColour', 'Lens Colour', 'All lens colours'],
  ['gender', 'Gender', 'All genders'],
  ['availability', 'Availability', 'All availability'],
  ['style', 'Style', 'All styles'],
  ['category', 'Product Type', 'All products'],
] as const
type Field = typeof fields[number][0]
type Range = [number, number]
export type FilterState = { choices: Partial<Record<Field, string[]>>; price: Range | null; onRequest: boolean }
type FilterModel = ReturnType<typeof createFilterModel>
type FilterProps = { model: FilterModel; value: FilterState; onChange: (value: FilterState) => void }

export const emptyFilters = (): FilterState => ({ choices: {}, price: null, onRequest: false })
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#76582c]'
const rule = 'border-[#cfc3b3]'
const secondary = 'text-[#655b50]'
const resetStyle = `min-h-11 cursor-pointer px-1 text-sm font-semibold tracking-wider uppercase underline-offset-4 hover:underline ${secondary} ${focus}`
const money = (value: number) => `₹${value.toLocaleString('en-IN')}`
const rangeLabel = ([min, max]: Range) => `${money(min)} – ${money(max)}`
const colours: Record<string, string> = {
  Black: '#171716', Brown: '#674534', Espresso: '#453a34', Gold: '#b08b4f', Amber: '#a86127',
  Tortoiseshell: '#68422b', Transparent: '#eee6da', Clear: '#f8f4eb', Smoke: '#6f6865',
  Charcoal: '#3c3b3a', Olive: '#566246',
}

function attribute(product: SunglassProduct, field: Field) {
  return field === 'availability'
    ? product.available === true ? 'In Stock' : product.available === false ? 'Out of Stock' : 'To Be Confirmed'
    : product[field]
}

export function createFilterModel(products: SunglassProduct[], mixed = false) {
  const options = fields.map(([key, label, fallback]) => ({
    key, label, fallback, values: [...new Set(products.map((product) => attribute(product, key)).filter((value): value is NonNullable<typeof value> => Boolean(value)))] as string[],
  })).filter(({ key, values }) => (key !== 'category' || mixed) && (key !== 'style' || values.length > 0))
  const prices = products.flatMap((product) => product.price === null ? [] : [product.price])
  const min = prices.length ? Math.floor(Math.min(...prices) / 1000) * 1000 : 0
  const max = prices.length ? Math.ceil(Math.max(...prices) / 1000) * 1000 : 0
  return { options, bounds: prices.length ? [min, Math.max(max, min + 1000)] as Range : null, hasOnRequest: products.some((product) => product.price === null) }
}

export function initialCollectionFilters(params: URLSearchParams): FilterState {
  const result = emptyFilters()
  for (const key of ['shape', 'material', 'gender', 'style', 'lensColour'] as const) {
    const value = params.get(key === 'lensColour' ? 'lens' : key)
    if (value && value !== 'All' && value !== 'All Sunglasses') result.choices[key] = [value]
  }
  return result
}

export function matchesFilters(product: SunglassProduct, filters: FilterState) {
  const matchesPrice = product.price === null ? filters.onRequest
    : Boolean(filters.price && product.price >= filters.price[0] && product.price <= filters.price[1])
  return (!filters.price && !filters.onRequest || matchesPrice)
    && fields.every(([key]) => {
      const selected = filters.choices[key]
      return !selected?.length || selected.includes(attribute(product, key) ?? '')
    })
}

function toggle(value: FilterState, key: Field, option: string): FilterState {
  const selected = value.choices[key] ?? []
  return { ...value, choices: { ...value.choices, [key]: selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option] } }
}

function Chevron({ className }: { className?: string }) {
  return <svg className={className} aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

function FilterRow({ label, summary, active, children }: { label: string; summary: string; active: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return <div className={`border-b ${rule}`}>
    <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={`grid min-h-[72px] w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-none py-2.5 text-left ${focus}`}>
      <span className="min-w-0">
        <span className="block text-sm font-semibold tracking-[.09em] uppercase">{label}</span>
        <span title={summary} className={`mt-1 block truncate text-sm ${active ? 'font-semibold text-[#76582c]' : secondary}`}>{summary}</span>
      </span>
      <Chevron className={`motion-safe:transition-transform motion-safe:duration-300 ${open ? 'rotate-180' : ''}`} />
    </button>
    <div id={id} inert={!open} className={`grid motion-safe:transition-[grid-template-rows] motion-safe:duration-300 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
      <div className="min-h-0 overflow-hidden"><div className="pb-3">{children}</div></div>
    </div>
  </div>
}

function CheckOption({ name, checked, colour, onChange }: { name: string; checked: boolean; colour?: string; onChange: () => void }) {
  return <label className={`flex min-h-11 cursor-pointer items-center gap-3 px-1 text-sm focus-within:outline-2 focus-within:outline-[#76582c] ${checked ? 'font-semibold' : secondary}`}>
    <input type="checkbox" checked={checked} onChange={onChange} className="size-4 shrink-0 accent-[#876338]" />
    {colour && <span aria-hidden="true" className="size-4 shrink-0 rounded-full border border-black/25" style={{ background: colour }} />}
    <span>{name}</span>
  </label>
}

function DualRange({ bounds, value, onChange }: { bounds: Range; value: Range; onChange: (value: Range) => void }) {
  const [min, max] = bounds
  const [low, high] = value
  const percent = (price: number) => `${100 * (price - min) / (max - min)}%`
  const slider = `pointer-events-none absolute inset-x-0 top-0 h-11 w-full appearance-none bg-transparent ${focus} [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-11 [&::-webkit-slider-thumb]:cursor-ew-resize [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-[radial-gradient(circle,#c49a55_9px,#76582c_9px_10px,transparent_10px)] [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-11 [&::-moz-range-thumb]:cursor-ew-resize [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[radial-gradient(circle,#c49a55_9px,#76582c_9px_10px,transparent_10px)]`
  return <div className="px-1 pb-2">
    <div aria-hidden="true" className={`flex justify-between gap-1 text-sm tabular-nums ${secondary}`}><span>{money(low)}</span><span>{money(high)}</span></div>
    <div className="relative h-11">
      <div className="absolute inset-x-5.5 top-1/2 h-0.5 -translate-y-1/2 bg-[#cfc3b3]">
        <div className="absolute h-full bg-[#876338]" style={{ left: percent(low), right: percent(max - high + min) }} />
      </div>
      <input type="range" aria-label="Minimum price" aria-valuetext={money(low)} min={min} max={max} value={low} onChange={(event) => onChange([Math.min(event.currentTarget.valueAsNumber, high - 1), high])} className={`${slider} z-10 focus-visible:z-30`} />
      <input type="range" aria-label="Maximum price" aria-valuetext={money(high)} min={min} max={max} value={high} onChange={(event) => onChange([low, Math.max(event.currentTarget.valueAsNumber, low + 1)])} className={`${slider} z-20 focus-visible:z-30`} />
    </div>
  </div>
}

function FilterFields({ model, value, onChange }: FilterProps) {
  const priceSummary = value.price ? `${rangeLabel(value.price)}${value.onRequest ? ' + on request' : ''}`
    : value.onRequest ? 'Price on request' : model.bounds ? 'All prices' : 'Prices on request'
  const price = <FilterRow label="Price Range" summary={priceSummary} active={Boolean(value.price || value.onRequest)}>
    {model.bounds
      ? <DualRange bounds={model.bounds} value={value.price ?? model.bounds} onChange={(next) => onChange({ ...value, price: next[0] === model.bounds?.[0] && next[1] === model.bounds?.[1] ? null : next })} />
      : <p className={`px-1 py-2 text-sm ${secondary}`}>Numeric prices aren’t listed for this collection yet.</p>}
    {model.hasOnRequest && <CheckOption name="Price on request" checked={value.onRequest} onChange={() => onChange({ ...value, onRequest: !value.onRequest })} />}
  </FilterRow>
  return <>{model.options.map(({ key, label, fallback, values }) => {
    const selected = value.choices[key] ?? []
    const options = [...new Set([...values, ...selected])]
    const summary = selected.length > 1 ? `${selected[0]} +${selected.length - 1}` : selected[0] ?? (values.length ? fallback : 'Details to be confirmed')
    return <div key={key}>
      <FilterRow label={label} summary={summary} active={selected.length > 0}>
        {options.length ? options.map((option) => <CheckOption key={option} name={option} checked={selected.includes(option)} colour={key === 'frameColour' || key === 'lensColour' ? colours[option] : undefined} onChange={() => onChange(toggle(value, key, option))} />)
          : <p className={`px-1 py-2 text-sm ${secondary}`}>No {label.toLowerCase()} details are listed yet.</p>}
      </FilterRow>
      {key === 'shape' && price}
    </div>
  })}</>
}

function FilterHeading({ titleId, onReset }: { titleId: string; onReset: () => void }) {
  return <div className={`flex items-center justify-between gap-2 border-b pb-2 ${rule}`}>
    <h2 id={titleId} className="text-[2.125rem] leading-none font-medium">Filters</h2>
    <button type="button" className={resetStyle} onClick={onReset}>Reset</button>
  </div>
}

const catalogueGrid = 'grid min-w-0 items-start min-[821px]:grid-cols-[224px_minmax(0,1fr)] min-[821px]:gap-[clamp(1.5rem,4vw,3.5rem)]'

export function CollectionFilterLayout({ model, value, onChange, children, plain = false, afterResults }: FilterProps & {
  children: (mobileFilter: ReactNode) => ReactNode
  plain?: boolean
  afterResults?: ReactNode
}) {
  const titleId = useId()
  const active = Object.values(value.choices).reduce((sum, values) => sum + values.length, 0) + Number(Boolean(value.price)) + Number(value.onRequest)
  const props = { model, value, onChange }
  return <>
    <div className={catalogueGrid}>
      <aside aria-labelledby={titleId} className={`sticky top-[100px] hidden max-h-[calc(100dvh-112px)] overflow-y-auto scroll-py-2 px-4 pt-2 pb-4 text-(--espresso) [scrollbar-color:#b6a38a_transparent] [scrollbar-width:thin] min-[821px]:block ${plain ? '' : 'bg-(--ivory)'}`}>
        <FilterHeading titleId={titleId} onReset={() => onChange(emptyFilters())} />
        <FilterFields {...props} />
      </aside>
      <div className="min-w-0">{children(<MobileFilters {...props} active={active} plain={plain} />)}</div>
    </div>
    {afterResults && <div className={catalogueGrid}><div className="min-[821px]:col-start-2">{afterResults}</div></div>}
  </>
}

function MobileFilters({ model, value, onChange, active, plain }: FilterProps & { active: number; plain: boolean }) {
  const [draft, setDraft] = useState(value)
  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const title = useId()
  const dialogId = useId()
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const overflow = root.style.overflow
    root.style.overflow = 'hidden'
    return () => { root.style.overflow = overflow }
  }, [open])
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 821px)')
    const closeOnDesktop = () => { if (desktop.matches && dialog.current?.open) dialog.current.close() }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  return <>
    <button ref={opener} type="button" aria-haspopup="dialog" aria-expanded={open} aria-controls={dialogId} onClick={() => { setDraft(value); dialog.current?.showModal(); setOpen(true) }} className={`flex min-h-11 min-w-0 cursor-pointer items-center justify-between gap-2 border px-3 text-sm font-semibold tracking-wider uppercase min-[821px]:hidden ${rule} ${focus}`}>
      <span>Filter{active > 0 && ` (${active})`}</span><Chevron />
    </button>
    <dialog id={dialogId} ref={dialog} aria-labelledby={title} onClose={() => { setOpen(false); opener.current?.focus() }} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }}
      className={`fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(94vw,420px)] max-w-none translate-x-full overflow-hidden border-l border-[#cfc3b3] p-0 text-(--espresso) backdrop:bg-black/45 open:translate-x-0 motion-safe:transition-[translate,display,overlay] motion-safe:transition-discrete motion-safe:duration-300 motion-safe:starting:open:translate-x-full ${plain ? 'bg-white' : 'bg-(--ivory)'}`}>
      <div className="flex h-full flex-col">
        <div className="flex justify-end px-4 pt-2"><button autoFocus type="button" aria-label="Close filters" className={`grid size-11 cursor-pointer place-items-center text-2xl ${focus}`} onClick={() => dialog.current?.close()}>×</button></div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4">
          <FilterHeading titleId={title} onReset={() => setDraft(emptyFilters())} />
          <FilterFields model={model} value={draft} onChange={setDraft} />
        </div>
        <div className={`grid border-t px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] ${rule}`}>
          <button type="button" className={`min-h-11 cursor-pointer bg-(--gold) px-4 text-sm font-semibold tracking-wider text-(--black) uppercase ${focus}`} onClick={() => { onChange(draft); dialog.current?.close() }}>Apply Filters</button>
        </div>
      </div>
    </dialog>
  </>
}

export function ActiveCollectionFilters({ value, onChange, plain }: Pick<FilterProps, 'value' | 'onChange'> & { plain?: boolean }) {
  const items = fields.flatMap(([key, label]) => (value.choices[key] ?? []).map((option) => ({
    key: `${key}-${option}`, label: option, name: `${label}: ${option}`, remove: () => onChange(toggle(value, key, option)),
  })))
  if (value.price) items.push({ key: 'price', label: rangeLabel(value.price), name: 'price range', remove: () => onChange({ ...value, price: null }) })
  if (value.onRequest) items.push({ key: 'on-request', label: 'Price on request', name: 'price on request', remove: () => onChange({ ...value, onRequest: false }) })
  if (!items.length) return null
  return <div className="my-4 flex flex-wrap items-center gap-2" aria-label="Applied filters" role="group">
    {items.map((item) => <button type="button" key={item.key} aria-label={`Remove ${item.name}`} className={`inline-flex min-h-11 cursor-pointer items-center gap-2 border px-3 text-sm ${plain ? 'bg-transparent' : 'bg-(--ivory)'} ${rule} ${focus}`} onClick={item.remove}>{item.label}<span aria-hidden="true">×</span></button>)}
    <button type="button" className={resetStyle} onClick={() => onChange(emptyFilters())}>Clear all</button>
  </div>
}
