
"use client";
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { featuredProducts } from '@/store/commerce'
import { ProductCard } from '@/components/ProductCard'
import { Icon, type IconName } from '@/components/Icon'
import { instagramHandle, instagramUrl } from '@/constants/site'

const images = {
  hero: '/images/sac-hero.png',
  editorial: '/images/sac-editorial.png',
  sunglasses: '/images/sac-sunglasses.png',
  eyeglasses: '/images/sac-eyeglasses.png',
}





function HeroSection() {
  return (
    <section className="hero" id="top">
      <img src={images.hero} alt="Model wearing black SAC sunglasses in dramatic golden light" />
      <div className="hero-overlay" />
      <div className="hero-content">
        <p className="eyebrow">The new vision of everyday luxury</p>
        <h1>See the world.<br /><em>Define your style.</em></h1>
        <p className="hero-copy">Discover eyewear that brings together timeless design and everyday confidence.</p>
        <div className="hero-actions">
          <a className="button button--gold" href="#sunglasses">Shop sunglasses</a>
          <a className="button button--outline" href="#eyeglasses">Explore eyeglasses</a>
        </div>
      </div>
      <a className="scroll-cue" href="#brand" aria-label="Scroll to discover"><span>Scroll to discover</span><i /></a>
    </section>
  )
}

function BrandStrip() {
  return (
    <section className="brand-strip" id="brand">
      <span />
      <div><h2>Style that speaks.</h2><p>Luxury eyewear for everyday style</p></div>
      <span />
    </section>
  )
}

function SectionHeader({ eyebrow, title, copy }: { eyebrow?: string; title: string; copy: string }) {
  return (
    <div className="section-header reveal">
      {eyebrow && <p className="eyebrow eyebrow--dark">{eyebrow}</p>}
      <h2>{title}</h2>
      <p>{copy}</p>
    </div>
  )
}

function CategorySection() {
  const categories = [
    { title: 'Sunglasses', id: 'sunglasses', image: images.hero, copy: 'Made for light, designed for impact.' },
    { title: 'Eyeglasses', id: 'eyeglasses', image: images.editorial, copy: 'Considered frames for every point of view.' },
  ]
  return (
    <section className="section category-section" id="shop">
      <SectionHeader eyebrow="Shop the edit" title="Find your frame" copy="Explore eyewear designed to complement your individuality." />
      <div className="category-grid">
        {categories.map((category) => (
          <Link className="category-card reveal focus-visible:outline-2 focus-visible:outline-(--black)" id={category.id} href={`/${category.id}`} aria-label={`Explore ${category.title}`} key={category.title}>
            <img src={category.image} alt="" />
            <div className="category-shade" />
            <div className="category-content">
              <p>{category.copy}</p><h3>{category.title}</h3>
              <span className="category-card-cta">Explore collection <Icon name="arrow" /></span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

function NewArrivals() {
  return (
    <section className="section arrivals" id="arrivals">
      <SectionHeader eyebrow="New at SAC" title="The latest arrivals" copy="Discover the latest additions to the SAC collection." />
      <div className="product-grid">
        {featuredProducts.map((product) => <ProductCard product={product} key={product.id} />)}
      </div>
      <p className="mt-4 text-sm text-[#665c50]">*Sample catalogue prices.</p>
      <a className="text-link" href="#shop">View all products <Icon name="arrow" /></a>
    </section>
  )
}

function EditorialBanner() {
  return (
    <section className="editorial reveal" id="about">
      <img src={images.editorial} alt="Model wearing optical frames in warm architectural sunlight" />
      <div className="editorial-overlay" />
      <div className="editorial-content">
        <p className="eyebrow">The SAC perspective</p>
        <h2>More than a frame.<br /><em>It’s your signature.</em></h2>
        <p>Discover a style that feels uniquely yours.</p>
        <a className="button button--light" href="#story">Discover the SAC story</a>
      </div>
    </section>
  )
}

const frameStyles = [
  { name: 'Aviator', image: images.sunglasses, pos: 'style-pos-1' },
  { name: 'Wayfarer', image: images.sunglasses, pos: 'style-pos-2' },
  { name: 'Round', image: images.eyeglasses, pos: 'style-pos-1' },
  { name: 'Cat Eye', image: images.sunglasses, pos: 'style-pos-4' },
]

function FrameStyleSection() {
  return (
    <section className="section frame-styles" id="collections">
      <SectionHeader eyebrow="The shape edit" title="Explore your style" copy="Four iconic silhouettes. One distinctly personal point of view." />
      <div className="style-grid">
        {frameStyles.map((style, index) => (
          <a className="style-card reveal" href="#arrivals" key={style.name} style={{ '--delay': `${index * 70}ms` } as React.CSSProperties}>
            <div><img className={style.pos} src={style.image} alt={`${style.name} eyewear`} /></div>
            <span><b>0{index + 1}</b><h3>{style.name}</h3><Icon name="arrow" /></span>
          </a>
        ))}
      </div>
    </section>
  )
}

function SignatureSection() {
  const details = [
    { number: '01', title: 'Refined Design', copy: 'Timeless silhouettes and considered details.' },
    { number: '02', title: 'Everyday Style', copy: 'Frames designed to complement your look.' },
  ]

  return (
    <section className="signature-section" id="signature">
      <div className="signature-layout">
        <div className="signature-image reveal">
          <img
            src="/images/sac-signature.png"
            alt="Macro view of refined eyewear frame and hinge detailing"
          />
        </div>
        <div className="signature-content">
          <div className="signature-intro reveal">
            <p className="eyebrow">The SAC Signature</p>
            <h2>Every detail.<br /><em>A statement of style.</em></h2>
            <p>A closer look at the details that define your everyday eyewear.</p>
          </div>
          <div className="signature-details">
            {details.map((detail, index) => (
              <article
                className="signature-detail reveal"
                key={detail.number}
                style={{ '--delay': `${index * 90}ms` } as React.CSSProperties}
              >
                <span>{detail.number}</span>
                <div>
                  <h3>{detail.title}</h3>
                  <p>{detail.copy}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

const benefits = [
  { icon: 'design' as IconName, title: 'Premium Designs', copy: 'Elevated everyday eyewear styles.' },
  { icon: 'quality' as IconName, title: 'Quality Assurance', copy: 'Product quality you can trust.' },
  { icon: 'delivery' as IconName, title: 'Easy Delivery', copy: 'Convenient shopping and delivery.' },
  { icon: 'support' as IconName, title: 'Customer Support', copy: 'Assistance when you need it.' },
]

function BenefitsSection() {
  return (
    <section className="benefits">
      <div className="benefit-grid">
        {benefits.map((benefit) => (
          <article className="benefit reveal" key={benefit.title}>
            <Icon name={benefit.icon} size={31} />
            <div><h3>{benefit.title}</h3><p>{benefit.copy}</p></div>
          </article>
        ))}
      </div>
    </section>
  )
}

const testimonialSamples = [
  { style: 'Everyday eyeglasses', quote: 'I wanted frames I could put on without thinking twice. These feel light, and they go with pretty much everything I wear.' },
  { style: 'Sunglasses', quote: 'I bought them for a weekend away. Now they’re the pair I grab every time I leave the house.' },
  { style: 'Optical frames', quote: 'The shape is a little bolder than what I normally wear, but it still feels like me.' },
]

function TestimonialsSection() {
  const [active, setActive] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const [paused, setPaused] = useState(false)
  const cardsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mobile = window.matchMedia('(width < 48rem)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncLayout = () => setIsMobile(mobile.matches)
    const respectMotion = () => { if (reducedMotion.matches) setPaused(true) }
    syncLayout()
    respectMotion()
    mobile.addEventListener('change', syncLayout)
    reducedMotion.addEventListener('change', respectMotion)
    return () => {
      mobile.removeEventListener('change', syncLayout)
      reducedMotion.removeEventListener('change', respectMotion)
    }
  }, [])

  useEffect(() => {
    if (!isMobile || !cardsRef.current) return
    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.intersectionRatio >= 0.5)
    }, { threshold: 0.5 })
    observer.observe(cardsRef.current)
    return () => {
      observer.disconnect()
      setIsVisible(false)
    }
  }, [isMobile])

  useEffect(() => {
    if (!isMobile || !isVisible || paused) return
    const timer = window.setInterval(() => {
      setActive((index) => (index + 1) % testimonialSamples.length)
    }, 6500)
    return () => window.clearInterval(timer)
  }, [isMobile, isVisible, paused])

  return (
    <section aria-labelledby="testimonials-title" className="border-y border-(--gold)/30 bg-(--black) bg-[radial-gradient(ellipse_at_top,#30241a,transparent_70%)] px-5 py-16 text-(--ivory) sm:px-[5vw] sm:py-24">
      <div className="mx-auto max-w-[1360px]">
        <header className="mx-auto mb-9 max-w-xl text-center sm:mb-12">
          <div aria-hidden="true" className="mx-auto mb-5 flex items-center justify-center gap-3 text-(--gold)">
            <span className="h-px w-9 bg-current" />
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="m5 1 4 4-4 4-4-4Z" stroke="currentColor" /></svg>
            <span className="h-px w-9 bg-current" />
          </div>
          <p className="text-sm font-semibold tracking-[.22em] text-(--gold) uppercase">Customer testimonials</p>
          <h2 id="testimonials-title" className="mt-3 text-[clamp(2.625rem,5vw,4.5rem)] leading-[.95]">In their own <em className="text-(--gold)">words.</em></h2>
          <p className="mt-4 text-sm leading-relaxed text-(--sand)">Sample quotes are shown until customer reviews are available.</p>
        </header>
        <div id="testimonial-cards" ref={cardsRef} className="mx-auto grid max-w-lg grid-cols-1 gap-4 md:max-w-none md:grid-cols-3 lg:gap-6" aria-live={isMobile && paused ? 'polite' : 'off'}>
          {testimonialSamples.map(({ style, quote }, index) => (
            <figure key={style} className={`col-start-1 row-start-1 flex min-w-0 flex-col border border-(--gold)/40 bg-[linear-gradient(135deg,#29221c,#171514_70%)] p-2 shadow-[0_16px_40px_#0004] md:visible md:col-auto md:row-auto ${index === active ? 'visible' : 'invisible'}`}>
              <div className="flex flex-1 flex-col border border-(--gold)/20 px-5 pt-5 pb-6 lg:px-8 lg:pt-7 lg:pb-8">
                <div aria-hidden="true" className="mb-6 flex items-center justify-between gap-4 text-(--gold)">
                  <svg className="shrink-0" width="34" height="24" viewBox="0 0 34 24" fill="none">
                    <path d="M13 2C6 5 3 9 3 15a5 5 0 1 0 5-5H5m24-8c-7 3-10 7-10 13a5 5 0 1 0 5-5h-3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="h-px flex-1 bg-(--gold)/30" />
                  <span className="text-sm tabular-nums">{String(index + 1).padStart(2, '0')}</span>
                </div>
                <blockquote className="flex-1 font-['Cormorant_Garamond',serif] text-[clamp(1.75rem,2.45vw,2.375rem)] leading-[1.13]">
                  <p>{quote}</p>
                </blockquote>
                <div className="mt-7 border-t border-(--gold)/30 pt-4 text-sm">
                  <p className="font-semibold text-(--gold)">{style}</p>
                  <p className="mt-1 text-(--sand)">Sample quote</p>
                </div>
              </div>
            </figure>
          ))}
        </div>
        <div className="relative mx-auto mt-4 flex max-w-lg justify-center md:hidden">
          <div role="group" aria-label="Choose a testimonial" className="flex">
            {testimonialSamples.map(({ style }, index) => (
              <button key={style} type="button" aria-label={`Show testimonial ${index + 1}: ${style}`} aria-current={index === active ? 'true' : undefined} aria-controls="testimonial-cards" onFocus={() => setPaused(true)} onClick={() => { setPaused(true); setActive(index) }} className="grid size-11 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-(--gold)">
                <span aria-hidden="true" className={`h-2.5 rounded-full border border-(--gold) motion-safe:transition-[width,background-color] ${index === active ? 'w-6 bg-(--gold)' : 'w-2.5'}`} />
              </button>
            ))}
          </div>
          <button type="button" aria-label={paused ? 'Resume automatic rotation' : 'Pause automatic rotation'} aria-controls="testimonial-cards" onClick={() => setPaused(!paused)} className="absolute right-0 grid size-11 cursor-pointer place-items-center rounded-full border border-(--gold)/45 text-(--gold) focus-visible:outline-2 focus-visible:outline-(--gold)">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              {paused ? <path d="m6 3 7 5-7 5z" /> : <path d="M6 4v8m4-8v8" />}
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}


const gallery = [
  { image: images.hero, className: 'gallery-tall', title: 'After Dark', alt: 'SAC sunglasses campaign portrait' },
  { image: images.sunglasses, className: '', title: 'The Sun Edit', alt: 'Sunglasses collection still life' },
  { image: images.editorial, className: '', title: 'Everyday Perspective', alt: 'SAC optical style editorial' },
  { image: images.eyeglasses, className: 'gallery-wide', title: 'In Fine Detail', alt: 'Optical eyewear collection' },
  { image: images.hero, className: '', title: 'Golden Hour', alt: 'SAC model in golden studio light' },
]

function InstagramGallery() {
  return (
    <section className="section social-section" id="instagram">
      <SectionHeader eyebrow={`@${instagramHandle}`} title="Follow the SAC style" copy="New perspectives, considered details and everyday inspiration." />
      <div className="gallery">
        {gallery.map((item) => (
          <a className={`gallery-item ${item.className} reveal focus-visible:outline-2 focus-visible:outline-(--black)`} href={instagramUrl} target="_blank" rel="noreferrer" aria-label={`${item.title} — SAC on Instagram (opens in a new tab)`} key={item.title}>
            <img src={item.image} alt={item.alt} />
            <div className="gallery-caption"><h3>{item.title}</h3><Icon name="instagram" size={20} /></div>
          </a>
        ))}
      </div>
      <a className="text-link min-h-11 focus-visible:outline-2 focus-visible:outline-(--black)" href={instagramUrl} target="_blank" rel="noreferrer" aria-label="Follow us on Instagram (opens in a new tab)">Follow us <Icon name="arrow" /></a>
    </section>
  )
}



export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <BrandStrip />
      <CategorySection />
      <NewArrivals />
      <EditorialBanner />
      <FrameStyleSection />
      <SignatureSection />
      <BenefitsSection />
      <TestimonialsSection />
      <InstagramGallery />
    </main>
  )
}

// export function SiteLayout() {
//   const pathname = usePathname()
//   useEffect(() => {
//     window.scrollTo(0, 0)
//   }, [pathname])
//   return (
//     <>
//       <RevealObserver />
//       <AnnouncementBar />
//       <Navbar />
//     {/* <Outlet /> */}
//       {pathname === '/' && <FloatingActions />}
//       <Footer />
//     </>
//   )
// }
