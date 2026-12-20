"use client";
import { useEffect, useId, useRef, useState } from 'react'
import Link from 'next/link'
import { productHref, useCommerce } from '@/store/commerce'

import type { SunglassProduct } from '@/store/commerce'
import { priceLabel } from '@/utils/purchase'

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#76582c]'
const action = 'inline-flex min-h-11 min-w-0 cursor-pointer items-center justify-center px-1.5 py-1.5 text-center text-sm font-semibold leading-tight disabled:cursor-not-allowed'
const gold = 'bg-(--gold) text-(--black) hover:bg-[#d7b477]'
const dark = 'bg-(--black) text-(--ivory) hover:bg-[#342c23]'
const muted = 'text-[#665c50]'
const portrait = 'aspect-[.77] sm:aspect-[.82]'
const quickTarget = 'pointer-events-none [@media(hover:none)]:pointer-events-auto group-hover/card:pointer-events-auto group-focus-within/card:pointer-events-auto'

function Heart({ filled }: { filled: boolean }) {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M20.8 5.8c-2-2.1-5.3-2.1-7.3 0L12 7.4l-1.5-1.6a4.9 4.9 0 0 0-7.3 0c-1.8 2-1.8 5.2 0 7.2L12 22l8.8-9c1.8-2 1.8-5.2 0-7.2Z" /></svg>
}

function ProductPhoto({ product }: { product: SunglassProduct }) {
  const [failed, setFailed] = useState(false)
  return failed
    ? <span className="absolute inset-0 grid place-items-center px-3 text-center text-sm">Image unavailable</span>
    : <img src={product.image} alt={product.name} loading="lazy" className="absolute inset-0 size-full object-cover" onError={() => setFailed(true)} />
}

function Swatches({ product, colour, onSelect }: { product: SunglassProduct; colour: string; onSelect: (colour: string) => void }) {
  return <div className="flex flex-wrap" role="group" aria-label="Frame colour">
    {product.swatches.map((swatch) => (
      <button key={swatch.name} type="button" title={swatch.name} aria-label={swatch.name} aria-pressed={colour === swatch.name} className={`relative z-10 grid size-11 cursor-pointer place-items-center rounded-full ${focus}`} onClick={() => onSelect(swatch.name)}>
        <span className={`size-3.5 rounded-full border border-white ring-1 ${colour === swatch.name ? 'ring-[#76582c] ring-offset-2' : 'ring-[#9c8e7e]'}`} style={{ backgroundColor: swatch.hex }} />
      </button>
    ))}
  </div>
}

export function ProductCard({ product }: { product: SunglassProduct }) {
  const { addToCart, isWishlisted, toggleWishlist } = useCommerce()
  const [colour, setColour] = useState(product.swatches[0]?.name ?? product.frameColour)
  const [added, setAdded] = useState(false)
  const [quickView, setQuickView] = useState(false)
  const title = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const feedbackTimer = useRef<number | undefined>(undefined)
  const liked = isWishlisted(product.id)
  const href = productHref(product)
  const price = `${priceLabel(product.price)}${product.price === null ? '' : '*'}`
  const meta = [product.shape, product.style ?? product.sku].join(' · ')

  useEffect(() => () => window.clearTimeout(feedbackTimer.current), [])

  function add() {
    addToCart(product.id, 1, colour)
    setAdded(true)
    window.clearTimeout(feedbackTimer.current)
    feedbackTimer.current = window.setTimeout(() => setAdded(false), 1800)
  }

  return (
    <article className="group/card relative isolate min-w-0 text-(--espresso)">
      <Link href={href} aria-labelledby={title} className={`block min-h-full no-underline ${focus}`}>
        <div className={`${portrait} relative overflow-hidden bg-(--sand)`}>
          <ProductPhoto product={product} />
        </div>
        <div className={`px-0.5 ${product.swatches.length ? 'pt-12' : 'pt-3'}`}>
          <h3 id={title} className="mt-0.5 font-['Manrope',sans-serif] text-sm font-semibold leading-snug">{product.name}</h3>
          <p className={`mt-1 text-sm ${muted}`}>{meta}</p>
          <strong className="mt-2 block text-sm font-semibold">{price}</strong>
        </div>
      </Link>
      <div className={`${portrait} pointer-events-none absolute inset-x-0 top-0`}>
        <button type="button" aria-label={`${liked ? 'Remove' : 'Save'} ${product.name} ${liked ? 'from' : 'to'} wishlist`} aria-pressed={liked} className={`pointer-events-auto absolute top-2 right-2 grid size-11 cursor-pointer place-items-center rounded-full bg-(--ivory) ${liked ? 'text-[#8a3328]' : 'text-(--black)'} ${focus}`} onClick={() => toggleWishlist(product.id)}><Heart filled={liked} /></button>
        <div className="absolute inset-x-1.5 bottom-1.5 grid grid-cols-2 gap-px opacity-0 group-hover/card:opacity-100 group-focus-within/card:opacity-100 motion-safe:transition-opacity motion-safe:duration-200 [@media(hover:none)]:opacity-100">
          <button ref={trigger} type="button" aria-haspopup="dialog" aria-label={`Quick view: ${product.name}`} className={`${action} ${dark} ${focus} ${quickTarget}`} onClick={() => setQuickView(true)}>Quick view</button>
          <button type="button" disabled={product.available === false} className={`${action} ${gold} ${focus} ${quickTarget}`} onClick={add}>{product.available === false ? 'Unavailable' : added ? 'Added ✓' : 'Quick add'}</button>
        </div>
        <div className="absolute inset-x-0 top-full mt-1 overflow-x-auto [&_button]:pointer-events-auto [&_[role=group]]:flex-nowrap [&_[role=group]]:w-max [&_button]:shrink-0 [&_button:focus-visible]:outline-offset-[-3px]">
          <Swatches product={product} colour={colour} onSelect={setColour} />
        </div>
      </div>
      <span role="status" className="sr-only">{added ? `${product.name} added to your bag.` : ''}</span>
      {quickView && <ProductQuickView product={product} href={href} price={price} colour={colour} onSelect={setColour} liked={liked} onSave={() => toggleWishlist(product.id)} added={added} onAdd={add} onClose={() => { setQuickView(false); trigger.current?.focus() }} />}
    </article>
  )
}

function ProductQuickView({ product, href, price, colour, onSelect, liked, onSave, added, onAdd, onClose }: {
  product: SunglassProduct; href: string; price: string; colour: string; onSelect: (colour: string) => void
  liked: boolean; onSave: () => void; added: boolean; onAdd: () => void; onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const title = useId()
  useEffect(() => {
    const panel = dialog.current
    if (!panel?.open) panel?.showModal()
    close.current?.focus()
  }, [])

  return <dialog ref={dialog} aria-labelledby={title} onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }} className="fixed inset-0 m-auto max-h-[92dvh] w-[min(92vw,800px)] max-w-none overflow-auto border border-[#cfc2b2] bg-(--ivory) p-0 text-(--espresso) backdrop:bg-black/65">
    <div className="relative grid sm:grid-cols-2">
      <button ref={close} type="button" aria-label="Close quick view" className={`${action} ${dark} ${focus} absolute top-2 right-2 z-20 size-11 text-xl`} onClick={() => dialog.current?.close()}>×</button>
      <div className="relative min-h-44 bg-(--sand) max-sm:aspect-[5/3]"><ProductPhoto product={product} /></div>
      <div className="min-w-0 p-5 sm:py-10 sm:pr-12">
        <p className="text-sm font-semibold tracking-wider text-[#76582c] uppercase">{product.category} · Quick view</p>
        <h2 id={title} className="mt-2 text-4xl leading-none">{product.name}</h2>
        <p className={`mt-3 text-sm ${muted}`}>{[product.shape, product.material, product.gender].filter(Boolean).join(' · ')}</p>
        <p className="mt-4 text-lg font-semibold">{price}</p>
        {product.price !== null && <p className={`mt-1 text-sm ${muted}`}>*Sample catalogue price.</p>}
        <div className="mt-4 text-sm"><p>Frame colour: <strong>{colour}</strong></p><Swatches product={product} colour={colour} onSelect={onSelect} /></div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" disabled={product.available === false} className={`${action} ${gold} ${focus} px-4`} onClick={onAdd}>{product.available === false ? 'Unavailable' : 'Add to bag'}</button>
          <button type="button" aria-pressed={liked} className={`${action} ${focus} gap-2 border border-[#a99987] px-3`} onClick={onSave}><Heart filled={liked} /> {liked ? 'Saved' : 'Save frame'}</button>
        </div>
        <p role="status" className="mt-2 text-sm">{added && 'Added to your bag.'}</p>
        <Link href={href} onClick={() => dialog.current?.close()} className={`${focus} inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4`}>View product details <span aria-hidden="true" className="ml-2">→</span></Link>
      </div>
    </div>
  </dialog>
}
