"use client";
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { allProducts, cartLineKey, productHref, useCommerce } from '@/store/commerce'
import { configurationLabel, priceLabel, unitPrice } from '@/utils/purchase'
import { useAccountSession } from '@/components/accounts/AccountPages'

export type HeaderPanel = 'search' | 'account' | 'cart' | null

function CloseIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19" /></svg>
}

function SearchIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.25 4.25" /></svg>
}

export function HeaderCommercePanels({ active, onClose, startWithSignIn = false }: { active: HeaderPanel; onClose: () => void; startWithSignIn?: boolean }) {
  useEffect(() => {
    if (!active) return
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', close)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', close)
    }
  }, [active, onClose])

  if (!active) return null
  return (
    <div className={`header-commerce header-commerce--${active}`}>
      <button className="header-commerce-scrim" onClick={onClose} aria-label={`Close ${active}`} tabIndex={active === 'cart' ? -1 : undefined} />
      {active === 'search' && <SearchPanel onClose={onClose} />}
      {active === 'account' && <AccountPanel onClose={onClose} startWithSignIn={startWithSignIn} />}
      {active === 'cart' && <CartPanel onClose={onClose} />}
    </div>
  )
}

function PanelClose({ onClose }: { onClose: () => void }) {
  return <button className="commerce-close" onClick={onClose} aria-label="Close panel"><CloseIcon /></button>
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const [search, setSearch] = useState('')
  const results = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return []
    return allProducts.filter((product) => `${product.name} ${product.shape} ${product.frameColour} ${product.lensColour}`.toLowerCase().includes(term))
  }, [search])

  return (
    <section className="search-overlay" role="dialog" aria-modal="true" aria-labelledby="search-title">
      <div className="search-overlay-head"><p id="search-title">Search SAC</p><PanelClose onClose={onClose} /></div>
      <div className="search-input-wrap"><SearchIcon /><label className="sr-only" htmlFor="global-search">Search products</label><input id="global-search" autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search sunglasses, styles, collections..." /></div>
      {!search ? (
        <div className="search-discovery">
          <div><p>Popular searches</p>{['Aviator', 'Black frames', 'Round', 'Sunglasses'].map((item) => <button onClick={() => setSearch(item)} key={item}>{item}</button>)}</div>
          <div><p>Suggested categories</p><Link href="/sunglasses" onClick={onClose}>All sunglasses</Link><Link href="/shop" onClick={onClose}>Shop all eyewear</Link><Link href="/bulk-custom" onClick={onClose}>Bulk & custom orders</Link></div>
        </div>
      ) : results.length ? (
        <div className="search-results">
          <p>{results.length} {results.length === 1 ? 'result' : 'results'}</p>
          <div>{results.map((product) => <Link href={productHref(product)} onClick={onClose} key={product.id}><img src={product.image} alt="" /><span><b>{product.name}</b><small>{product.shape} · {product.sku}</small><strong>{product.price === null ? 'Price on request' : `₹${product.price.toLocaleString('en-IN')}*`}</strong></span></Link>)}</div>
        </div>
      ) : (
        <div className="search-empty"><span>○</span><h2>No frames in view.</h2><p>Try another style, shape or colour.</p></div>
      )}
    </section>
  )
}

function AccountPanel({ onClose, startWithSignIn }: { onClose: () => void; startWithSignIn: boolean }) {
  const { demoName, signIn, signOut } = useAccountSession()
  const [view, setView] = useState<'welcome' | 'signin' | 'register'>(startWithSignIn ? 'signin' : 'welcome')
  const [error, setError] = useState('')

  const submit = (event: FormEvent<HTMLFormElement>, type: 'signin' | 'register') => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')
    const name = String(form.get('name') ?? 'SAC Guest')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Enter a valid email address.')
    if (password.length < 6) return setError('Password must contain at least 6 characters.')
    setError('')
    signIn(type === 'register' && name ? name : 'SAC Guest')
    if (startWithSignIn) {
      onClose()
      window.requestAnimationFrame(() => document.getElementById('account-page-title')?.focus())
    }
  }

  return (
    <aside className="account-drawer" role="dialog" aria-modal="true" aria-labelledby="account-heading">
      <div className="commerce-drawer-head"><div><p className="eyebrow eyebrow--dark">Your SAC</p><h2 id="account-heading">{demoName ? `Welcome, ${demoName}` : 'Account'}</h2></div><PanelClose onClose={onClose} /></div>
      {!demoName && view === 'welcome' && <div className="account-welcome"><h3>Welcome to SAC.</h3><p>Sign in to the demo to view your account pages.</p><button className="button button--gold" onClick={() => setView('signin')}>Sign in</button><button className="account-link" onClick={() => setView('register')}>Create account</button><small>Authentication is a frontend demonstration only. No real account is created.</small></div>}
      {!demoName && (view === 'signin' || view === 'register') && <form className="account-form" onSubmit={(event) => submit(event, view)} noValidate>
        <button type="button" className="account-back" onClick={() => setView('welcome')}>← Back</button>
        <h3>{view === 'signin' ? 'Sign In' : 'Create Account'}</h3>
        {view === 'register' && <label>Full name<input name="name" required autoComplete="name" /></label>}
        <label>Email address<input name="email" type="email" required autoComplete="email" autoFocus={view === 'signin'} /></label>
        <label>Password<input name="password" type="password" required minLength={6} autoComplete={view === 'signin' ? 'current-password' : 'new-password'} /></label>
        {error && <p className="account-error" role="alert">{error}</p>}
        <button className="button button--gold">{view === 'signin' ? 'Continue' : 'Create demo account'}</button>
        <small>This demo does not authenticate or store credentials.</small>
      </form>}
      {demoName && <div className="account-profile"><p className="account-demo">Demo account preview</p><AccountPageLinks onClose={onClose} /><Link href="/wishlist" onClick={onClose}>Wishlist <span>→</span></Link><button className="account-logout" onClick={() => { signOut(); setView('welcome') }}>Sign out of demo</button></div>}
    </aside>
  )
}

function AccountPageLinks({ onClose }: { onClose: () => void }) {
  return <nav aria-label="Account" className="mb-1 grid gap-1"><Link href="/account/orders" onClick={onClose}>My orders <span aria-hidden="true">→</span></Link><Link href="/account/addresses" onClick={onClose}>Saved addresses <span aria-hidden="true">→</span></Link></nav>
}

const bagInset = 'px-5 sm:px-8'
const bagRule = 'border-[#cfc2b2]'
const bagMuted = 'text-[#665c50]'
const bagKicker = 'text-sm font-semibold tracking-[.13em] uppercase'
const bagAction = 'relative inline-flex min-h-12 items-center justify-center border border-[#9b733a] bg-(--gold) px-12 py-3 text-center text-sm font-semibold tracking-[.12em] text-(--black) uppercase motion-safe:transition-colors hover:bg-[#d6ae6e]'
const quantityButton = 'grid size-11 cursor-pointer place-items-center text-lg leading-none motion-safe:transition-colors hover:bg-(--sand)'

function BagArrow() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="absolute right-4"><path d="M4 12h15m-5-5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

function BagThumbnail({ src }: { src: string }) {
  const [failed, setFailed] = useState(false)
  return <div className={`grid aspect-[4/5] place-items-center overflow-hidden border ${bagRule} bg-(--sand)`}>
    {failed ? <span className="px-1 text-center text-sm">No image</span> : <img src={src} alt="" className="size-full object-cover" onError={() => setFailed(true)} />}
  </div>
}

function CartPanel({ onClose }: { onClose: () => void }) {
  const { cart, cartCount, removeFromCart, updateQuantity } = useCommerce()
  const close = useRef<HTMLButtonElement>(null)
  const items = cart.flatMap((item) => {
    const product = allProducts.find(({ id }) => id === item.productId)
    return product ? [{ ...item, product, unit: unitPrice(product.price, item.configuration) }] : []
  })
  const knownSubtotal = items.reduce((total, { unit, quantity }) => total + (unit ?? 0) * quantity, 0)
  const hasPendingPrices = items.some(({ unit }) => unit === null)

  useEffect(() => {
    const opener = document.activeElement
    close.current?.focus({ preventScroll: true })
    return () => { if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true }) }
  }, [])

  return <aside
    className={`cart-drawer absolute inset-y-0 right-0 z-10 grid w-full max-w-[500px] overflow-y-auto bg-[#fbf7ef] text-(--espresso) shadow-[-12px_0_48px_#10100f40] motion-safe:animate-[drawer-in_.3s_ease-out_both] [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-[#76582c] ${items.length ? 'grid-rows-[auto_minmax(5rem,1fr)_auto]' : 'grid-rows-[auto_1fr]'}`}
    role="dialog" aria-modal="true" aria-labelledby="cart-heading"
    onKeyDown={(event) => {
      if (event.key !== 'Tab') return
      const targets = event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
      const first = targets[0], last = targets[targets.length - 1]
      if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
        event.preventDefault()
        const next = event.shiftKey ? last : first
        next?.focus()
      }
    }}
  >
    <header className={`flex items-start justify-between gap-3 border-b border-(--gold)/60 bg-(--black) bg-[radial-gradient(ellipse_at_top_right,#34281c,transparent_72%)] py-5 text-(--ivory) sm:gap-4 sm:py-7 ${bagInset}`}>
      <div className="min-w-0">
        <p className={`${bagKicker} flex items-center gap-2 text-[#edc98c]`}><span aria-hidden="true" className="size-1.5 shrink-0 rotate-45 bg-current" /> SAC Eyewear</p>
        <h2 id="cart-heading" className="mt-2 text-[clamp(2.25rem,9vw,3.5rem)] leading-[.92] font-medium tracking-[-.03em]">Shopping Bag</h2>
      </div>
      <button ref={close} type="button" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-[#b89e78] text-(--ivory) motion-safe:transition-colors hover:border-[#edc98c] hover:bg-white/10 focus-visible:outline-[#edc98c]!" onClick={onClose} aria-label="Close shopping bag"><CloseIcon /></button>
    </header>
    {items.length ? <>
      <div className={`cart-items min-h-0 overflow-y-auto overscroll-contain pb-1 ${bagInset}`}>
        <div className={`flex flex-wrap items-baseline justify-between gap-2 border-b pt-4 pb-3 sm:pt-5 ${bagRule}`}>
          <h3 className={`${bagKicker} font-['Manrope',sans-serif] text-[#76582c]`}>Your selection</h3>
          <p role="status" className={`text-sm tabular-nums ${bagMuted}`}>{cartCount} {cartCount === 1 ? 'item' : 'items'}</p>
        </div>
        <ul aria-label="Items in your bag" className="divide-y divide-[#cfc2b2]">
        {items.map((item) => {
          const { quantity, colour, configuration, product, unit } = item
          const lineId = cartLineKey(item)
          return <li key={lineId} className="grid grid-cols-[4rem_minmax(0,1fr)] items-start gap-3 py-4 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-5 sm:py-5">
            <BagThumbnail src={product.image} />
            <div className="min-w-0">
              <h3 className="text-2xl leading-none font-semibold tracking-[-.015em] sm:text-[1.625rem]"><Link className="underline-offset-4 hover:underline" href={productHref(product)} onClick={onClose}>{product.name}</Link></h3>
              <p className={`mt-1 text-sm leading-snug ${bagMuted}`}>{colour || product.frameColour} · {product.shape}</p>
              {configuration && <p className={`mt-1 text-sm leading-snug ${bagMuted}`}>{configurationLabel(configuration)}</p>}
              <p className={`mt-2 text-sm font-semibold tabular-nums ${unit === null ? 'text-[#76582c]' : ''}`}>{priceLabel(unit)}{unit !== null && quantity > 1 ? ' each' : ''}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                <div role="group" aria-label={`Quantity for ${product.name}`} className={`inline-flex items-center border bg-(--ivory) ${bagRule}`}>
                  <button type="button" className={quantityButton} onClick={() => { if (quantity === 1) close.current?.focus(); updateQuantity(lineId, quantity - 1) }} aria-label={`Decrease quantity for ${product.name}`}>−</button>
                  <output aria-label="Quantity" className="min-w-6 text-center text-sm font-semibold tabular-nums">{quantity}</output>
                  <button type="button" className={quantityButton} onClick={() => updateQuantity(lineId, quantity + 1)} aria-label={`Increase quantity for ${product.name}`}>+</button>
                </div>
                <button type="button" className={`min-h-11 cursor-pointer text-sm underline decoration-[#ad9d87] underline-offset-4 hover:text-(--black) hover:decoration-current ${bagMuted}`} aria-label={`Remove ${product.name}`} onClick={() => { close.current?.focus(); removeFromCart(lineId) }}>Remove</button>
              </div>
            </div>
          </li>
        })}
        </ul>
      </div>
      <div className={`cart-summary border-t bg-[#eee5d7] pt-4 pb-[max(.75rem,env(safe-area-inset-bottom))] ${bagInset} ${bagRule}`}>
        <dl className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <dt className={bagKicker}>Subtotal</dt>
          <dd className="text-right font-['Cormorant_Garamond',serif] text-2xl leading-none font-semibold tabular-nums">{hasPendingPrices ? 'To be confirmed' : priceLabel(knownSubtotal)}</dd>
        </dl>
        {hasPendingPrices && <p className={`mt-1.5 text-sm leading-snug ${bagMuted}`}>SAC will confirm pricing for items marked “Price on request.”</p>}
        <div className="mt-3 grid">
          <Link className={bagAction} href="/checkout" onClick={onClose}>Checkout <BagArrow /></Link>
          <Link className="inline-flex min-h-11 items-center justify-center text-sm font-semibold underline decoration-[#ad9d87] underline-offset-4 hover:decoration-current" href="/sunglasses" onClick={onClose}>Continue shopping</Link>
        </div>
      </div>
    </> : (
      <div className={`cart-empty grid place-content-center justify-items-center gap-3 bg-[radial-gradient(ellipse_at_center,#eee5d7,transparent_68%)] py-8 text-center ${bagInset}`}>
        <span aria-hidden="true" className="mb-2 grid size-16 place-items-center rounded-full border border-[#bda681] text-[#76582c]"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25"><path d="M5 8h14l1 12H4L5 8Zm4 0V6a3 3 0 0 1 6 0v2" /></svg></span>
        <h3 className="text-4xl leading-tight font-medium">Your bag is empty</h3>
        <p className={`max-w-xs text-sm leading-relaxed ${bagMuted}`}>Discover frames designed for your everyday point of view.</p>
        <Link className={`${bagAction} mt-2`} href="/shop" onClick={onClose}>Start shopping <BagArrow /></Link>
      </div>
    )}
  </aside>
}
