"use client";
import { FormEvent, ReactNode, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { notFound, useParams, usePathname, useRouter } from 'next/navigation'
import { allProducts, getProduct, useCommerce } from '@/store/commerce'
import type { SunglassProduct } from '@/store/commerce'
import { ProductCard } from '@/components/ProductCard'
import { LensStudio } from '@/components/collections/LensStudio'
import type { StudioSelection } from '@/components/collections/LensStudio'
import {
  configurationLabel, hasSACWhatsApp, lensName, lensSurcharge, prescriptionMethodLabel, priceLabel, qualityName, unitPrice, whatsappEnquiry,
} from '@/utils/purchase'
import type { PurchaseConfiguration } from '@/utils/purchase'

const wrap = 'mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-[5vw]'
const muted = 'text-[#665c50]'
const rule = 'border-[#cfc2b2]'
const kicker = 'text-sm font-semibold uppercase tracking-[.14em] text-[#76582c]'
const heading = 'text-[clamp(2.5rem,5vw,4.75rem)] leading-[.93] tracking-[-.02em]'
const button = 'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 border px-4 py-2 text-center text-sm font-semibold transition-colors'
const goldButton = `${button} border-(--gold) bg-(--gold) text-(--black) hover:bg-[#d7b477]`
const outlineButton = `${button} ${rule} hover:border-(--black) hover:bg-[#eae0d1]`
const input = `min-h-11 w-full min-w-0 border ${rule} bg-(--ivory) px-3 text-base`
const campaigns = {
  Sunglasses: { src: '/images/sac-shop-campaign.png', alt: 'SAC sunglasses campaign' },
  Eyeglasses: { src: '/images/eyeglasses/hero.png', alt: 'SAC eyeglasses campaign' },
}

function Mark({ name, size = 20 }: { name: 'arrow' | 'zoom' | 'close' | 'heart' | 'left' | 'right' | 'diamond' | 'whatsapp' | 'box' | 'time' | 'return' | 'shield'; size?: number }) {
  const paths = {
    arrow: 'M3 12h17m-6-6 6 6-6 6', zoom: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5m8-7v8m-4-4h8',
    close: 'm5 5 14 14M19 5 5 19', heart: 'M12 21 3.4 13a5 5 0 0 1 7.1-7.1L12 7.4l1.5-1.5a5 5 0 0 1 7.1 7.1Z',
    left: 'm15 5-7 7 7 7', right: 'm9 5 7 7-7 7', diamond: 'm12 2 10 10-10 10L2 12Z',
    whatsapp: 'M20.5 11.5a8.5 8.5 0 0 1-12.9 7.3L3 20l1.2-4.3a8.5 8.5 0 1 1 16.3-4.2ZM8 8c.1 3.5 3.2 6.5 6.8 6.6l1.2-1.4-2.4-1-1 1a6.2 6.2 0 0 1-2.8-2.8l.8-.8-.9-2.3Z',
    box: 'm3 7 9-4 9 4v10l-9 4-9-4Zm0 0 9 4 9-4m-9 4v10', time: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    return: 'M8 6 3 11l5 5m-5-5h12a5 5 0 0 1 0 10h-2', shield: 'm12 2 8 4v6c0 5-8 9-8 9s-8-4-8-9V6Zm-3 10 2 2 4-4',
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

function Photo({ src, alt, className, eager = false }: { src: string; alt: string; className: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false)
  return failed ? <div className="grid h-full min-h-11 w-full place-items-center bg-(--sand) px-2 text-center text-sm">Image unavailable</div>
    : <img src={src} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(true)} />
}

function SectionTitle({ label, title }: { label: string; title: string }) {
  return <header><p className={kicker}>{label}</p><h2 className={`${heading} mt-3`}>{title}</h2></header>
}

function Gallery({ product, saved, onSave }: { product: SunglassProduct; saved: boolean; onSave: () => void }) {
  const views = [
    { src: product.image, label: 'Product portrait', alt: product.name, crop: '' },
    { src: product.image, label: 'Frame close-up', alt: `${product.name}, cropped to show frame detail`, crop: 'scale-[1.48] origin-[32%_48%]' },
    { src: product.image, label: 'Lens close-up', alt: `${product.name}, cropped to show lens detail`, crop: 'scale-[1.72] origin-[63%_49%]' },
    { ...campaigns[product.category], label: 'Campaign editorial', crop: '' },
    { src: '/images/sac-signature.png', label: 'Craft editorial', alt: 'SAC frame craftsmanship, editorial reference', crop: '' },
    { src: '/images/sac-hero.png', label: 'Styling editorial', alt: 'SAC eyewear styling, editorial reference', crop: '' },
  ]
  const [active, setActive] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const view = views[active]
  const next = (direction: number) => setActive((current) => (current + direction + views.length) % views.length)

  return (
    <div className="min-w-0">
      <div className="relative bg-[#e6dbcb]">
        <button ref={opener} type="button" onClick={() => dialog.current?.showModal()} aria-label={`Enlarge ${view.label.toLowerCase()}`} className="group relative block aspect-square w-full cursor-zoom-in overflow-hidden focus-visible:z-10">
          <div key={active} className="h-full w-full motion-safe:transition-opacity motion-safe:starting:opacity-40">
            <div className={`h-full w-full ${view.crop}`}><Photo src={view.src} alt={view.alt} className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" eager /></div>
          </div>
          <span className="absolute right-4 bottom-4 grid size-11 place-items-center border border-[#cfc2b2] bg-(--ivory) text-(--black)"><Mark name="zoom" /></span>
        </button>
        <button type="button" aria-pressed={saved} aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'} onClick={onSave} className={`absolute top-4 right-4 grid size-11 cursor-pointer place-items-center rounded-full border ${rule} bg-(--ivory) ${saved ? 'text-[#873c31] [&_svg]:fill-current' : ''}`}><Mark name="heart" /></button>
      </div>
      <div className={`mt-3 flex justify-between gap-2 text-sm ${muted}`}><p>{view.label}</p><p className="tabular-nums">{String(active + 1).padStart(2, '0')} / 0{views.length}</p></div>
      <div aria-label="Gallery images" className="mt-3 flex snap-x gap-2 overflow-x-auto p-1 sm:grid sm:grid-cols-6">
        {views.map((entry, index) => <button key={entry.label} type="button" aria-label={entry.label} aria-pressed={active === index} onClick={() => setActive(index)} className={`aspect-square w-[4.5rem] shrink-0 snap-start cursor-pointer overflow-hidden border-2 bg-(--sand) p-0.5 sm:w-full ${index === active ? 'border-[#8a683a]' : 'border-transparent hover:border-[#cfc2b2]'}`}>
          <div className="h-full overflow-hidden"><div className={`h-full ${entry.crop}`}><Photo src={entry.src} alt="" className="h-full w-full object-cover" /></div></div>
        </button>)}
      </div>
      <p className={`mt-4 text-sm leading-relaxed ${muted}`}>Product portrait and detail crops are shown alongside SAC campaign imagery.</p>
      <dialog ref={dialog} aria-labelledby="sac-gallery-title" onClose={() => opener.current?.focus()} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }} onKeyDown={(event) => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); next(event.key === 'ArrowLeft' ? -1 : 1) } }} className="fixed inset-0 m-auto max-h-[94dvh] w-[min(94vw,760px)] overflow-auto border border-(--gold) bg-(--ivory) p-0 text-(--black) backdrop:bg-black/75">
        <div className="p-3 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3"><h2 id="sac-gallery-title" className="text-2xl">{view.label}</h2><button autoFocus type="button" aria-label="Close gallery" onClick={() => dialog.current?.close()} className={`${outlineButton} size-11 px-0`}><Mark name="close" /></button></div>
          <div className="mx-auto aspect-square max-h-[66dvh] w-fit max-w-full overflow-hidden bg-(--sand)">
            <div className={`h-full ${view.crop}`}><Photo key={view.label} src={view.src} alt={view.alt} className="h-full w-full object-contain" eager /></div>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <button type="button" aria-label="Previous image" className={`${outlineButton} size-11 px-0`} onClick={() => next(-1)}><Mark name="left" /></button>
            <p aria-live="polite" className="text-sm">Image {active + 1} of {views.length}</p>
            <button type="button" aria-label="Next image" className={`${outlineButton} size-11 px-0`} onClick={() => next(1)}><Mark name="right" /></button>
          </div>
        </div>
      </dialog>
    </div>
  )
}

function Choice({ name, value, checked, onSelect, children }: { name: string; value: string; checked: boolean; onSelect: () => void; children: ReactNode }) {
  return <label className={`flex min-h-11 min-w-0 cursor-pointer items-start gap-3 border px-3 py-3 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#76582c] ${checked ? 'border-[#947140] bg-[#efe4d3]' : `${rule} bg-(--ivory) hover:border-[#947140]`}`}>
    <input className="mt-1 size-4 shrink-0 accent-[#76582c]" type="radio" name={name} value={value} checked={checked} onChange={onSelect} />
    <span className="min-w-0">{children}</span>
  </label>
}

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const pathname = usePathname()
  const category = pathname.startsWith('/eyeglasses') ? 'Eyeglasses' : 'Sunglasses'
  const product = getProduct(slug)
  if (!product || product.category !== category) return <main className="not-found"><p className="eyebrow eyebrow--dark">Product not found</p><h1>This frame is out of view.</h1><Link className="button button--gold" href={`/${category.toLowerCase()}`}>Explore {category.toLowerCase()}</Link></main>
  return <ConfiguredProduct key={product.id} product={product} />
}
function ConfiguredProduct({ product }: { product: SunglassProduct }) {
  const { addToCart, isWishlisted, toggleWishlist, setCheckoutDraft } = useCommerce()
  const router = useRouter()
  const [colour, setColour] = useState(product.swatches[0]?.name ?? product.frameColour)
  const [purchase, setPurchase] = useState<'frame' | 'prescription'>('frame')
  const [studioOpen, setStudioOpen] = useState(false)
  const [confirmed, setConfirmed] = useState<StudioSelection | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [sticky, setSticky] = useState(false)
  const actions = useRef<HTMLDivElement>(null)
  const feedback = useRef<HTMLDivElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const studioOpener = useRef<HTMLElement | null>(null)
  const configured = purchase === 'prescription' ? confirmed?.configuration : undefined
  const ready = purchase === 'frame' || Boolean(configured)
  const each = purchase === 'prescription' && !configured ? null : unitPrice(product.price, configured)
  const total = each === null ? null : each * quantity
  const selections = purchase === 'frame' ? 'Frame only' : (configured ? configurationLabel(configured) : 'Frame with prescription')
  const enquiry = whatsappEnquiry(`Hello SAC, I'd like to enquire about ${product.name} (${product.sku}). Colour: ${colour}. Quantity: ${quantity}. Configuration: ${selections}. Please confirm pricing and availability.`)

  useEffect(() => {
    const update = () => setSticky(Boolean(actions.current && end.current && actions.current.getBoundingClientRect().bottom < 75 && end.current.getBoundingClientRect().top > window.innerHeight))
    const resize = new ResizeObserver(update)
    if (actions.current?.parentElement) resize.observe(actions.current.parentElement)
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => { resize.disconnect(); window.removeEventListener('scroll', update); window.removeEventListener('resize', update) }
  }, [])

  function purchaseAction(buyNow: boolean, fromSticky = false) {
    if (!ready) return
    const issue = product.available === false ? 'This frame is not currently listed as available. Enquire with SAC for an update.' : ''
    const prescription = configured ? confirmed?.prescription : undefined
    setNotice('')
    setError(issue)
    if (issue) {
      window.requestAnimationFrame(() => feedback.current?.focus())
      return
    }
    if (buyNow) {
      setCheckoutDraft({ line: { productId: product.id, colour, quantity, configuration: configured }, prescription })
      router.push('/checkout?source=buy-now')
    } else {
      addToCart(product.id, quantity, colour, configured, prescription)
      setNotice(`${quantity} ${quantity === 1 ? 'frame' : 'frames'} added to your bag.`)
      if (fromSticky) window.requestAnimationFrame(() => document.getElementById('sticky-bag-link')?.focus())
    }
  }

  function openStudio(opener: HTMLElement) {
    studioOpener.current = opener
    setPurchase('prescription')
    setError('')
    setStudioOpen(true)
  }

  function dismissStudio(selection?: StudioSelection) {
    if (selection) setConfirmed(selection)
    setStudioOpen(false)
    window.requestAnimationFrame(() => {
      const trigger = document.getElementById('lens-studio-trigger')
      const previous = studioOpener.current
      const focusTarget = selection || !previous?.isConnected ? trigger : previous
      focusTarget?.focus()
    })
  }

  const related = allProducts.filter((item) => item.category === product.category && item.id !== product.id).sort((a, b) => Number(b.gender === product.gender) - Number(a.gender === product.gender)).slice(0, 4)
  const campaign = campaigns[product.category]

  return <main className="group bg-(--ivory) pt-[7.5rem] pb-20 text-(--espresso) [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-[#76582c] sm:pt-36">
    <div className={wrap}>
      <nav aria-label="Breadcrumb" className={`mb-6 flex min-h-11 flex-wrap items-center gap-x-3 border-b ${rule} pb-3 text-sm ${muted}`}>
        <Link className="inline-flex min-h-11 items-center hover:underline" href="/">Home</Link><span aria-hidden="true">/</span>
        <Link className="inline-flex min-h-11 items-center hover:underline" href="/shop">Shop</Link><span aria-hidden="true">/</span>
        <Link className="inline-flex min-h-11 items-center hover:underline" href={`/${product.category.toLowerCase()}`}>{product.category}</Link><span aria-hidden="true">/</span>
        <span aria-current="page" className="font-semibold text-(--black)">{product.name}</span>
      </nav>
      <section className="grid items-start gap-9 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:gap-12 xl:gap-[5vw]" aria-label="Product gallery and customization">
        <Gallery product={product} saved={isWishlisted(product.id)} onSave={() => toggleWishlist(product.id)} />
        <div className="min-w-0">
          <p className={kicker}>SAC {product.category}</p>
          <h1 className="mt-3 text-[clamp(3.35rem,6.3vw,6.35rem)] leading-[.87] tracking-[-.04em]">{product.name}</h1>
          <p className={`mt-5 text-sm ${muted}`}>{product.sku} <span aria-hidden="true">·</span> {product.shape}</p>
          <div className={`mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b ${rule} pb-5`}>
            <strong className="font-['Cormorant_Garamond',serif] text-3xl font-semibold">{priceLabel(product.price)}</strong>
            {product.price !== null && product.originalPrice && product.originalPrice > product.price && <><del className={`text-sm ${muted}`}>{priceLabel(product.originalPrice)}</del><span className="text-sm font-semibold text-[#76582c]">{Math.round(100 * (1 - product.price / product.originalPrice))}% off</span></>}
            {typeof product.available === 'boolean' && <span className="text-sm">{product.available ? 'Available' : 'Unavailable'}</span>}
            {product.price === null && <p className={`w-full text-sm leading-relaxed ${muted}`}>SAC will confirm pricing for your chosen configuration.</p>}
            {product.category === 'Eyeglasses' && product.price !== null && <p className={`w-full text-sm ${muted}`}>Sample catalogue price.</p>}
          </div>
          <fieldset className="mt-5"><legend className="text-sm">Frame colour <strong className="ml-1">{colour}</strong></legend><div className="mt-2 flex flex-wrap gap-2">
            {product.swatches.map((swatch) => <label key={swatch.name} title={swatch.name} className={`relative grid size-11 cursor-pointer place-items-center rounded-full border focus-within:outline-2 focus-within:outline-[#76582c] ${colour === swatch.name ? 'border-[#76582c]' : 'border-transparent'}`}>
              <input type="radio" name="frame-colour" value={swatch.name} aria-label={swatch.name} checked={colour === swatch.name} onChange={() => setColour(swatch.name)} className="sr-only" />
              <span className="size-8 rounded-full border border-black/20" style={{ backgroundColor: swatch.hex }} />
            </label>)}
          </div></fieldset>
          <fieldset className={`mt-7 min-w-0 border-t ${rule} pt-3`}>
            <legend className="pr-4 font-['Cormorant_Garamond',serif] text-3xl leading-none">Choose your purchase</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              <Choice name="purchase" value="frame" checked={purchase === 'frame'} onSelect={() => { setPurchase('frame'); setError('') }}><strong className="block text-sm">Frame only</strong><span className={`mt-1 block text-sm ${muted}`}>No prescription lenses.</span><span className="mt-2 block text-sm">{priceLabel(product.price)}</span></Choice>
              <Choice name="purchase" value="prescription" checked={purchase === 'prescription'} onSelect={() => { setPurchase('prescription'); setError('') }}><strong className="block text-sm">Frame with prescription lenses</strong><span className={`mt-1 block text-sm ${muted}`}>Choose lenses and how to share your prescription.</span><span className="mt-2 block text-sm">Lens pricing on request</span></Choice>
            </div>
          </fieldset>
          {purchase === 'prescription' && (configured ?
            <LensSummary configuration={configured} onEdit={openStudio} /> :
            <div className={`mt-7 border ${rule} bg-(--sand)/45 p-4 sm:p-5`}>
              <p className={kicker}>SAC Lens Studio</p>
              <p className={`mt-2 text-sm leading-relaxed ${muted}`}>Choose a lens type, quality and prescription method in three guided steps.</p>
              <button id="lens-studio-trigger" type="button" aria-haspopup="dialog" className={`${goldButton} mt-4 w-full sm:w-auto`} onClick={(event) => openStudio(event.currentTarget)}>Configure Your Lenses <Mark name="arrow" size={18} /></button>
            </div>)}
          <LensStudio open={studioOpen} onDismiss={() => dismissStudio()} onConfirm={dismissStudio} />
          {ready && <div ref={actions} className={`mt-8 border ${rule} bg-[#eee5d8] p-4 sm:p-5`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><p className={kicker}>Your selection</p><p className="mt-1 text-sm">{colour} · {selections}</p></div>
              <div role="group" aria-label="Quantity" className={`inline-flex items-center border ${rule} bg-(--ivory)`}><button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} className="size-11 cursor-pointer text-xl disabled:cursor-default disabled:text-[#918579]" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button><output aria-label="Quantity" className="min-w-7 text-center text-sm tabular-nums">{quantity}</output><button type="button" aria-label="Increase quantity" disabled={quantity >= 99} className="size-11 cursor-pointer text-xl disabled:cursor-default disabled:text-[#918579]" onClick={() => setQuantity((value) => Math.min(99, value + 1))}>+</button></div>
            </div>
            <div className={`mt-4 flex items-baseline justify-between gap-3 border-t ${rule} py-3`}><span className="text-sm">Subtotal</span><strong className="text-lg">{priceLabel(total)}</strong></div>
            {purchase === 'prescription' && each === null && product.price !== null && <p className={`mb-3 text-sm ${muted}`}>Frame subtotal: {priceLabel(product.price * quantity)}. Lens pricing is not yet confirmed.</p>}
            <div className="grid gap-2 sm:grid-cols-2">
              <button type="button" className={goldButton} onClick={() => purchaseAction(false)}>Add to cart</button>
              <button type="button" className={outlineButton} onClick={() => purchaseAction(true)}>Buy now <Mark name="arrow" size={16} /></button>
            </div>
            <div ref={feedback} tabIndex={-1} className="scroll-mt-28 text-sm">
              {error && <p role="alert" className="mt-3 font-semibold text-[#873c31]">{error}</p>}
              <div role="status">{notice && <p className="mt-3">{notice} <Link className="inline-flex min-h-11 items-center font-semibold underline" href="/checkout">Review bag</Link></p>}</div>
            </div>
            <div className="mt-3 flex items-center gap-2 text-sm">
              <a aria-label={hasSACWhatsApp ? 'Enquire with SAC on WhatsApp (opens in a new tab)' : 'Open prepared enquiry in WhatsApp (choose a recipient)'} title="Have a question? WhatsApp enquiry" target="_blank" rel="noreferrer" href={enquiry} className={`grid size-11 shrink-0 place-items-center rounded-full border ${rule} bg-(--ivory) hover:border-[#76582c]`}><Mark name="whatsapp" /></a>
              <span>Have a question?</span>
            </div>
          </div>}
        </div>
      </section>
      <section className={`mt-16 grid items-center gap-7 border ${rule} bg-[#eee5d8] px-5 py-9 sm:px-9 lg:mt-24 lg:grid-cols-[1fr_auto] lg:gap-12`}>
        <div><div className="mb-4 flex items-center gap-2 text-[#76582c]"><Mark name="diamond" size={15} /><p className={kicker}>Bulk & custom orders</p></div><h2 className="text-[clamp(2.4rem,4vw,4rem)] leading-none">Made for You. Made for More.</h2><p className={`mt-3 max-w-2xl text-sm leading-relaxed ${muted}`}>Looking to order in larger quantities, create custom designs or add your own brand identity? Let’s create something that reflects your vision.</p></div>
        <Link className={`${outlineButton} justify-self-start`} href={`/bulk-custom?${new URLSearchParams({ product: product.slug, colour })}`}>Request bulk / custom quote <Mark name="arrow" size={18} /></Link>
      </section>
    </div>

    <ProductSpecifications product={product} colour={colour} />
    <DeliverySection />
    <section className={`${wrap} py-14 lg:py-20`}>
      <div className="grid bg-(--black) text-(--ivory) md:grid-cols-2"><div className="aspect-[4/3] min-w-0 overflow-hidden md:aspect-auto md:min-h-[26rem]"><Photo src={campaign.src} alt={campaign.alt} className="h-full w-full object-cover" /></div><div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:p-14"><p className="text-sm font-semibold tracking-[.14em] text-(--gold) uppercase">The SAC perspective</p><h2 className={`${heading} mt-4`}>Beyond the Frame.</h2><p className="mt-5 max-w-md text-sm leading-relaxed text-(--sand)">Some days call for a quiet finishing touch; others call for a frame that sets the tone. Our {product.category.toLowerCase()} edit brings together both, with shapes that can work as easily with a favourite shirt as with a tailored jacket.</p></div></div>
    </section>
    <ProductReviews />
    <section className={`border-y ${rule} bg-[#eee5d8] py-14 lg:py-20`}>
      <div className={wrap}><SectionTitle label="Complete the edit" title="You May Also Like." /><div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4 md:gap-5">{related.map((item) => <ProductCard product={item} key={item.id} />)}</div></div>
    </section>
    <div ref={end} />
    {sticky && ready && <aside aria-label="Quick purchase" className={`fixed inset-x-0 bottom-0 z-50 border-t ${rule} bg-(--ivory) pt-2 pb-[max(.5rem,env(safe-area-inset-bottom))] group-has-[input:focus]:hidden`}>
      <div className={`${wrap} flex items-center justify-between gap-3`}>
        <div className="hidden min-w-0 items-center gap-3 md:flex"><div className="size-12 shrink-0 overflow-hidden bg-(--sand)"><Photo src={product.image} alt="" className="h-full w-full object-cover" /></div><div className="min-w-0"><b className="block truncate text-sm">{product.name}</b><p className={`truncate text-sm ${muted}`}>{colour} · {quantity} × {selections}</p></div></div>
        <div className="flex flex-1 flex-wrap items-center justify-between gap-2 md:flex-none md:justify-end md:gap-4"><div className="text-sm"><strong>{priceLabel(total)}</strong><div role="status">{notice && <Link id="sticky-bag-link" href="/checkout" className="block py-1 underline">Review bag</Link>}</div></div><button type="button" className={goldButton} onClick={() => purchaseAction(false, true)}>Add to cart</button></div>
      </div>
    </aside>}
  </main>
}

function LensSummary({ configuration, onEdit }: { configuration: PurchaseConfiguration; onEdit: (opener: HTMLElement) => void }) {
  const status = configuration.method === 'later' ? 'To be shared with SAC' : configuration.method === 'upload' ? 'File selected in this session; not sent' : 'Details entered in this session; not sent'
  const details = [
    ['Purchase type', 'Frame with prescription lenses'],
    ['Lens type', lensName(configuration.lens)],
    ['Lens quality', qualityName(configuration)],
    ['Prescription method', prescriptionMethodLabel[configuration.method]],
    ['Prescription status', status],
    ['Lens price', priceLabel(lensSurcharge(configuration))],
  ]
  return <section aria-labelledby="lens-summary-title" className={`mt-5 border ${rule} bg-(--sand)/35 px-4 pt-4 pb-2 sm:px-5`}>
    <h2 id="lens-summary-title" className={kicker}>Your lens configuration</h2>
    <dl className="mt-3 grid grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] gap-x-3 gap-y-2 text-sm">
      {details.map(([label, value]) => <div key={label} className="contents"><dt className={muted}>{label}</dt><dd className="font-semibold">{value}</dd></div>)}
    </dl>
    <button id="lens-studio-trigger" type="button" aria-haspopup="dialog" className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold underline underline-offset-4" onClick={(event) => onEdit(event.currentTarget)}>Edit configuration <Mark name="arrow" size={16} /></button>
  </section>
}

const exampleReviews = [
  { title: 'Easy to style', rating: 5, quote: 'I’d wear this shape with almost anything. It has enough character without taking over the outfit.', topic: 'Style' },
  { title: 'Helpful close-ups', rating: 4, quote: 'The detail crops made it easier to see the frame colour. A photo from the side would help me picture the fit.', topic: 'Product imagery' },
  { title: 'A distinct frame', rating: 5, quote: 'The silhouette is what caught my eye. It’s the kind of accessory I’d pack for a weekend away.', topic: 'Design' },
]

function ProductReviews() {
  return <section className={`${wrap} pb-14 lg:pb-20`}>
    <SectionTitle label="Customer reviews" title="Real experiences. Shared honestly." />
    <div className={`mt-6 border ${rule} bg-[#efe7db] p-5 sm:p-7`}>
      <p className="font-semibold text-(--black)">No verified reviews yet.</p>
      <p className={`mt-1 text-sm leading-relaxed ${muted}`}>The cards below are fictional examples of the review layout. They do not count toward this product’s rating.</p>
    </div>
    <div className="mt-4 grid gap-3 md:grid-cols-3">
      {exampleReviews.map((review) => <article key={review.title} className={`flex flex-col border ${rule} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span role="img" aria-label={`Example rating: ${review.rating} out of 5 stars`} className="text-lg tracking-[.1em] text-[#76582c]"><span aria-hidden="true">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span></span>
          <span className="border border-[#cfc2b2] bg-[#efe7db] px-2 py-1 text-xs font-semibold">Example review</span>
        </div>
        <h3 className="mt-3 text-3xl leading-none">{review.title}</h3>
        <blockquote className={`mt-3 flex-1 text-sm leading-relaxed ${muted}`}>{review.quote}</blockquote>
        <p className={`mt-4 border-t ${rule} pt-3 text-sm font-semibold`}>{review.topic}</p>
      </article>)}
    </div>
  </section>
}

function ProductSpecifications({ product, colour }: { product: SunglassProduct; colour: string }) {
  const measurements = product.measurements
  const mm = (value?: number) => value == null ? 'Not yet published' : `${value} mm`
  const details = [['Frame shape', product.shape], ['Frame material', product.material ?? 'Not yet published'], ['Frame colour', colour], ['Lens colour', product.lensColour], ['Catalogue fit', product.gender], ['Lens width', mm(measurements?.lens)], ['Bridge width', mm(measurements?.bridge)], ['Temple length', mm(measurements?.temple)]]
  return (
    <section className={`mt-14 border-y ${rule} bg-[#efe7db] py-14 lg:mt-20 lg:py-20`}>
      <div className={wrap}><SectionTitle label="Specifications & fit" title="Crafted to fit. Designed to last." />
        <div className="mt-7 grid items-start gap-8 md:grid-cols-2 lg:gap-14"><table className="w-full border-collapse text-left text-sm"><caption className="sr-only">Specifications for {product.name}</caption><tbody>{details.map(([label, value]) => <tr className={`border-t ${rule}`} key={label}><th scope="row" className="w-1/2 py-3 pr-3 font-semibold">{label}</th><td className={`py-3 ${muted}`}>{value}</td></tr>)}</tbody></table>
          <figure className={`border ${rule} bg-(--ivory) p-4 sm:p-6`}><svg viewBox="0 0 400 180" className="w-full text-(--espresso)" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="29" y="40" width="144" height="88" rx="32" /><rect x="227" y="40" width="144" height="88" rx="32" /><path d="M173 68q27-22 54 0M29 65l-20 9m362-9 20 9m-215 80h190l21 11" /></g><g fill="none" stroke="#8a683a"><path d="M30 142h142m-142-5v10m142-10v10M174 27h52m-52-5v10m52-10v10m-49 143h190m-190-5v10m190-10v10" /></g><g fill="#76582c" fontSize="15" fontFamily="Manrope"><text x="94" y="171">1</text><text x="196" y="18">2</text><text x="273" y="166">3</text></g></svg><figcaption className={`mt-3 text-sm leading-relaxed ${muted}`}><b className="text-(--espresso)">How to read the fit guide</b><p className="mt-1">1. Lens width · 2. Bridge width · 3. Temple length. Illustration is not to scale.</p></figcaption></figure>
        </div></div>
    </section>
  )
}

const services = [
  ['box', 'Delivery availability'], ['time', 'Estimated dispatch time'], ['return', 'Returns & exchanges'], ['shield', 'Warranty details'],
] as const

function DeliverySection() {
  const [pin, setPin] = useState('')
  const [result, setResult] = useState<{ message: string; invalid: boolean } | null>(null)
  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setResult(/^\d{6}$/.test(pin.trim())
      ? { message: `Live delivery checking is unavailable. Please confirm service to PIN ${pin.trim()} with SAC.`, invalid: false }
      : { message: 'Enter a six-digit PIN code using numbers only.', invalid: true })
  }
  return <section className={`border-y ${rule} bg-[#efe7db] py-14 lg:py-20`}><div className={wrap}>
    <SectionTitle label="Delivery & services" title="Before your frame arrives." />
    <div className="mt-7 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">{services.map(([icon, label]) => <article key={label} className={`min-w-0 border ${rule} bg-(--ivory) p-3 sm:p-5`}><span className="inline-block text-[#76582c]"><Mark name={icon} size={23} /></span><h3 className="mt-2 text-xl leading-tight sm:text-2xl">{label}</h3><p className={`mt-1.5 text-sm leading-snug ${muted}`}>Details to be confirmed with SAC.</p></article>)}</div>
    <form className={`mt-7 max-w-xl border ${rule} p-4 sm:p-5`} onSubmit={check} noValidate><label htmlFor="product-pin" className="text-sm font-semibold">Check delivery by PIN code</label><div className="mt-2 flex gap-2"><input id="product-pin" inputMode="numeric" autoComplete="postal-code" value={pin} onChange={(event) => { setPin(event.target.value); setResult(null) }} placeholder="Six-digit PIN code" aria-invalid={result?.invalid || undefined} aria-describedby="product-pin-result" className={input} /><button type="submit" className={goldButton}>Check</button></div><p id="product-pin-result" aria-live="polite" className={`mt-2 text-sm ${result?.invalid ? 'text-[#873c31]' : muted}`}>{result?.message ?? 'Delivery availability is not connected to a live service.'}</p></form>
  </div></section>
}
