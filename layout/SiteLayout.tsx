"use client";
import { FormEvent, ReactNode, Suspense, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { HeaderCommercePanels, type HeaderPanel } from '@/components/commerce/HeaderCommerce'
import { useCommerce } from '@/store/commerce'
import { useAccountSession } from '@/components/accounts/AccountPages'
import { Icon } from '@/components/Icon'
import { instagramUrl } from '@/constants/site'

function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link className={`logo ${dark ? 'logo--dark' : ''}`} href="/" aria-label="SAC home">
      <img src="/brand/sac-logo-web.png" alt="" />
    </Link>
  )
}

function AnnouncementBar() {
  return <div className="announcement">Discover your signature style — Explore SAC</div>
}

const navItems = ['Home', 'Shop', 'Sunglasses', 'Eyeglasses', 'Collections', 'About']

function navHref(item: string, index: number, onHomePage: boolean) {
  if (item === 'Shop') return '/shop'
  if (item === 'Sunglasses') return '/sunglasses'
  if (item === 'Eyeglasses') return '/eyeglasses'
  if (item === 'Collections') return '/collections'
  if (item === 'About') return '/about'
  if (index === 0) return onHomePage ? '#top' : '/'
  return onHomePage ? `#${item.toLowerCase()}` : `/#${item.toLowerCase()}`
}

function MobileMenu({ open, onClose, onAccount, onHomePage }: { open: boolean; onClose: () => void; onAccount: () => void; onHomePage: boolean }) {
  return (
    <>
      <button className={`drawer-scrim ${open ? 'is-open' : ''}`} onClick={onClose} aria-label="Close menu" tabIndex={open ? 0 : -1} />
      {/* <aside className={`mobile-drawer ${open ? 'is-open' : ''}`} aria-hidden={!open}> */}
      <aside className={`mobile-drawer ${open ? 'is-open' : ''}`} inert={!open}>
        <div className="drawer-head">
          <Logo />
          <button className="icon-btn" onClick={onClose} aria-label="Close menu"><Icon name="close" size={24} /></button>
        </div>
        <nav aria-label="Mobile navigation">
          {navItems.map((item, index) => (
            <Link key={item} href={navHref(item, index, onHomePage)} onClick={onClose}>
              <span>{item}</span><Icon name="arrow" />
            </Link>
          ))}
        </nav>
        <div className="drawer-meta">
          <button onClick={() => { onClose(); onAccount() }}><Icon name="user" /> My account</button>
          <Link href="/wishlist" onClick={onClose}><Icon name="heart" /> Wishlist</Link>
        </div>
        <p>Luxury eyewear for everyday style.</p>
      </aside>
    </>
  )
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [panel, setPanel] = useState<HeaderPanel>(null)
  const { cartCount } = useCommerce()
  const { signInRequested, setSignInRequested } = useAccountSession()
  const pathname = usePathname()
  const router = useRouter()
  const onHomePage = pathname === '/'
  const solidFromStart = pathname === '/wishlist' || pathname === '/checkout' || pathname.startsWith('/sunglasses/') || pathname.startsWith('/eyeglasses/') || pathname.startsWith('/account/')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  return (
    <>
      <header className={`navbar ${solidFromStart ? 'navbar--solid' : ''} ${scrolled ? 'navbar--scrolled' : ''}`}>
        <div className="nav-inner">
          <button className="icon-btn nav-menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Icon name="menu" size={23} /></button>
          <Logo />
          <nav className="desktop-nav" aria-label="Primary navigation">
            {navItems.map((item, index) => <Link key={item} href={navHref(item, index, onHomePage)}>{item}</Link>)}
          </nav>
          <div className="nav-actions">
            <button className="icon-btn" aria-label="Search" onClick={() => setPanel('search')}><Icon name="search" /></button>
            <button className="icon-btn desktop-icon" aria-label="Account" onClick={() => setPanel('account')}><Icon name="user" /></button>
            <button className="icon-btn desktop-icon" aria-label="Wishlist" onClick={() => router.push('/wishlist')}><Icon name="heart" /></button>
            <button className="icon-btn bag-button" aria-label={`Shopping bag with ${cartCount} items`} onClick={() => setPanel('cart')}><Icon name="bag" /><span>{cartCount}</span></button>
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} onAccount={() => setPanel('account')} onHomePage={onHomePage} />
      <HeaderCommercePanels active={panel ?? (signInRequested ? 'account' : null)} startWithSignIn={signInRequested} onClose={() => { setPanel(null); setSignInRequested(false) }} />
    </>
  )
}

function Newsletter() {
  const [message, setMessage] = useState('')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('Thank you — welcome to The SAC Edit.')
    event.currentTarget.reset()
  }
  return (
    <div className="newsletter">
      <div><p className="eyebrow">Notes from SAC</p><h2>The SAC Edit</h2><p>Be the first to discover new arrivals, collections and exclusive updates.</p></div>
      <form onSubmit={submit}>
        <label className="sr-only" htmlFor="newsletter-email">Email address</label>
        <input id="newsletter-email" type="email" required placeholder="Enter your email address" />
        <button type="submit">Subscribe <Icon name="arrow" /></button>
        <p className="form-message" aria-live="polite">{message}</p>
      </form>
    </div>
  )
}

function Footer() {
  const groups = [
    { title: 'Shop', links: ['Sunglasses', 'Eyeglasses', 'New Arrivals', 'Collections'] },
    { title: 'About', links: ['About SAC', 'Contact', 'FAQ'] },
    { title: 'Information', links: ['Shipping and Returns', 'Privacy Policy', 'Terms and Conditions'] },
  ]
  return (
    <footer>
      <Newsletter />
      <div className="footer-main">
        <div className="footer-brand"><Logo /><p>Luxury eyewear for everyday style.</p><div><a href="#instagram" aria-label="Instagram"><Icon name="instagram" /></a></div></div>
        {groups.map((group) => <div className="footer-group" key={group.title}><h3>{group.title}</h3>{group.links.map((link) => <a href={`#${link.toLowerCase().replace(/ /g, '-')}`} key={link}>{link}</a>)}</div>)}
      </div>
<div className="footer-bottom"><p>© 2026 SAC. All rights reserved.</p><p>Sell Any Chashme</p></div>
    </footer>
  )
}

function RevealObserver() {
  const observer = useRef<IntersectionObserver | null>(null)
  const pathname = usePathname()
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'))
      return
    }
    observer.current = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.current?.unobserve(entry.target)
        }
      })
    }, { threshold: 0.08 })
    document.querySelectorAll('.reveal').forEach((el) => observer.current?.observe(el))
    return () => observer.current?.disconnect()
  }, [pathname])
  return null
}

function FloatingActions() {
  const message = 'Hello SAC, I would like to know more about your eyewear collection.'
  const configuredNumber = process.env.NEXT_PUBLIC_SAC_WHATSAPP_NUMBER?.replace(/\D/g, '') ?? ''
  const whatsappUrl = `https://wa.me/${configuredNumber}?text=${encodeURIComponent(message)}`

  return (
    <aside className="floating-actions" aria-label="Quick contact options">
      <a className="floating-instagram focus-visible:outline-2 focus-visible:outline-(--gold)" href={instagramUrl} target="_blank" rel="noreferrer" aria-label="Follow SAC on Instagram (opens in a new tab)">
        <Icon name="instagram" size={25} />
        <span className="text-sm!">Instagram</span>
      </a>
      <a className="floating-whatsapp" href={whatsappUrl} target="_blank" rel="noreferrer" aria-label="Chat with SAC on WhatsApp">
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16 4.2A11.7 11.7 0 0 0 5.92 21.84L4.4 27.6l5.9-1.55A11.7 11.7 0 1 0 16 4.2Z" />
          <path className="whatsapp-phone" d="M11.08 9.3c.27-.3.72-.26.92.1l1.43 2.53c.15.28.1.63-.13.85l-1.02.94a8.56 8.56 0 0 0 5.98 5.98l.94-1.02c.22-.23.57-.28.85-.13l2.53 1.43c.36.2.4.65.1.92l-1.3 1.18c-.48.44-1.13.68-1.79.62-6.78-.6-12.1-5.92-12.7-12.7-.06-.66.18-1.31.62-1.79l1.18-1.3Z" />
        </svg>
        <span>Chat with us</span>
      </a>
      <Link className="floating-bulk" href="/bulk-custom" aria-label="Enquire About Bulk Orders">
        <svg className="floating-bulk-ring" viewBox="0 0 120 120" aria-hidden="true">
          <defs><path id="bulk-order-ring" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0" /></defs>
          <text><textPath href="#bulk-order-ring" startOffset="1%">CLICK FOR BULK ORDERS • CLICK FOR BULK ORDERS •</textPath></text>
        </svg>
        <span className="floating-bulk-inner">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
          <b>Bulk Orders</b>
        </span>
        <i>Enquire About Bulk Orders</i>
      </Link>
    </aside>
  )
}

// export default function SiteLayout({ children }: { children: ReactNode }) {
//   const pathname = usePathname()

//   useEffect(() => {
//     window.scrollTo(0, 0)
//   }, [pathname])

//   return (
//     <>
//       <RevealObserver />
//       <AnnouncementBar />
//       <Navbar />
//       {children}
//       {pathname === '/' && <FloatingActions />}
//       <Footer />
//     </>
//   )
// }

function SiteLayoutContent({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <RevealObserver />
      <AnnouncementBar />
      <Navbar />
      {children}
      {pathname === '/' && <FloatingActions />}
      <Footer />
    </>
  )
}

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <SiteLayoutContent>{children}</SiteLayoutContent>
    </Suspense>
  )
}
