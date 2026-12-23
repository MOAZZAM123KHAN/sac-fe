"use client";
import { useEffect, useMemo, useState } from 'react'
import { allProducts, featuredProducts } from '@/store/commerce'
import { ProductCard } from '@/components/ProductCard'
import { ActiveCollectionFilters, CollectionFilterLayout, createFilterModel, emptyFilters, matchesFilters } from '@/components/collections/CollectionFilters'

const products = [...featuredProducts, ...allProducts.filter((product) => !featuredProducts.includes(product))]
const filterModel = createFilterModel(allProducts, true)

const slides = [
  { eyebrow: 'Discover the SAC collection', title: 'Find Your Perfect Frame.', copy: 'Explore eyewear designed to complement your individuality.', cta: 'Shop now', href: '#collection', image: '/images/sac-shop-campaign.png', position: 'center' },
  { eyebrow: 'New arrivals', title: 'A New Perspective.', copy: 'Discover the latest additions to our eyewear collection.', cta: 'Explore new arrivals', href: '#most-loved', image: '/images/sac-hero.png', position: 'center' },
  { eyebrow: 'Sunglasses', title: 'Own Every Moment.', copy: 'Make every look unforgettable with the right frame.', cta: 'Shop sunglasses', href: '#collection', image: '/images/sac-sunglasses.png', position: 'center' },
  { eyebrow: 'Bulk & corporate orders', title: 'Great Style. Greater Possibilities.', copy: 'Looking for eyewear in bulk? Connect with SAC for bulk and business enquiries.', cta: 'Enquire now', href: '#shop-footer', image: '/images/sac-signature.png', position: 'center' },
  { eyebrow: 'Eyeglasses', title: 'Everyday, Elevated.', copy: 'Discover frames that bring comfort and style together.', cta: 'Explore eyeglasses', href: '#collection', image: '/images/sac-editorial.png', position: 'center' },
]

function Arrow({ direction = 'right' }: { direction?: 'left' | 'right' }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      {direction === 'left' ? <path d="m15 5-7 7 7 7M8 12h12" /> : <path d="m9 5 7 7-7 7M4 12h12" />}
    </svg>
  )
}

function SearchIcon() {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.25 4.25" /></svg>
}

function ShopHero() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const move = (direction: number) => setActive((current) => (current + direction + slides.length) % slides.length)

  useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => move(1), 8000)
    return () => window.clearInterval(timer)
  }, [paused])

  return (
    <section
      className="shop-hero"
      id="shop-top"
      aria-roledescription="carousel"
      aria-label="SAC collections"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="shop-slides" style={{ transform: `translateX(-${active * 100}%)` }}>
        {slides.map((slide, index) => (
          <article className="shop-slide" aria-hidden={active !== index} key={slide.title}>
            <img src={slide.image} alt="" style={{ objectPosition: slide.position }} />
            <div className="shop-slide-shade" />
            <div className="shop-slide-content">
              <p className="eyebrow">{slide.eyebrow}</p>
              <h1>{slide.title}</h1>
              <p>{slide.copy}</p>
              <a className="button button--gold" href={slide.href}>{slide.cta}</a>
            </div>
          </article>
        ))}
      </div>
      <div className="shop-carousel-controls">
        <button onClick={() => move(-1)} aria-label="Previous campaign"><Arrow direction="left" /></button>
        <button onClick={() => move(1)} aria-label="Next campaign"><Arrow /></button>
      </div>
      <div className="shop-indicators" role="tablist" aria-label="Choose campaign slide">
        {slides.map((slide, index) => (
          <button className={active === index ? 'is-active' : ''} onClick={() => setActive(index)} aria-label={`Show slide ${index + 1}: ${slide.title}`} aria-selected={active === index} role="tab" key={slide.title}>
            <span />
          </button>
        ))}
      </div>
      <p className="shop-slide-count"><b>0{active + 1}</b> / 0{slides.length}</p>
    </section>
  )
}

function ShopHeading({ eyebrow, title, copy }: { eyebrow?: string; title: string; copy: string }) {
  return (
    <div className="shop-heading reveal">
      {eyebrow && <p className="eyebrow eyebrow--dark">{eyebrow}</p>}
      <h2>{title}</h2>
      <p>{copy}</p>
    </div>
  )
}

const categoryTiles = [
  { title: 'Sunlit Aviators', gender: 'Unisex', image: '/images/sac-sunglasses.png', position: 'left top' },
  { title: 'Statement Squares', gender: 'Men', image: '/images/sac-sunglasses.png', position: 'right top' },
  { title: 'Fine Opticals', gender: 'Women', image: '/images/sac-eyeglasses.png', position: 'right top' },
  { title: 'Everyday Frames', gender: 'Unisex', image: '/images/sac-eyeglasses.png', position: 'left bottom' },
]

function ShopCategories() {
  const [filter, setFilter] = useState('All')
  const visible = categoryTiles.filter((tile) => filter === 'All' || tile.gender === filter)
  return (
    <section className="shop-section shop-categories">
      <ShopHeading eyebrow="Curated for you" title="Shop by Category" copy="Discover silhouettes for every expression and point of view." />
      <div className="shop-segments" role="group" aria-label="Filter categories">
        {['All', 'Men', 'Women', 'Unisex'].map((item) => <button className={filter === item ? 'is-active' : ''} onClick={() => setFilter(item)} key={item}>{item}</button>)}
      </div>
      <div className="shop-category-grid" aria-live="polite">
        {visible.map((tile) => (
          <a className="shop-category-tile reveal" href="#collection" key={tile.title}>
            <img src={tile.image} alt="" style={{ objectPosition: tile.position }} />
            <span><small>{tile.gender}</small><strong>{tile.title}</strong><Arrow /></span>
          </a>
        ))}
      </div>
    </section>
  )
}

function MostLoved() {
  return (
    <section className="shop-section most-loved" id="most-loved">
      <ShopHeading eyebrow="The SAC edit" title="The Most Loved" copy="Frames our customers keep coming back to." />
      <p className="catalogue-disclaimer">Catalogue preview. *Sample catalogue prices.</p>
      <div className="shop-product-grid">
        {featuredProducts.map((product) => <ProductCard product={product} key={product.id} />)}
      </div>
      <a className="shop-text-link" href="#collection">Explore all best sellers <Arrow /></a>
    </section>
  )
}

function Collection() {
  const [filters, setFilters] = useState(emptyFilters)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('Featured')
  const [shown, setShown] = useState(8)

  const filtered = useMemo(() => {
    const result = products.filter((product) => {
      const term = search.trim().toLowerCase()
      return (!term || `${product.name} ${product.category} ${product.gender} ${product.shape}`.toLowerCase().includes(term))
        && matchesFilters(product, filters)
    })
    if (sort === 'Newest') return [...result].sort((a, b) => Number(b.id.slice(-3)) - Number(a.id.slice(-3)))
    if (sort === 'Price: Low to High') return [...result].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity))
    if (sort === 'Price: High to Low') return [...result].sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity))
    return result
  }, [filters, search, sort])

  useEffect(() => setShown(8), [filters, search, sort])
  const reset = () => { setFilters(emptyFilters()); setSearch('') }

  return (
    <section className="shop-section collection-section" id="collection">
      <ShopHeading eyebrow="The complete collection" title="Find Your Frame." copy="Explore the complete SAC collection and find a style that feels like you." />
      <CollectionFilterLayout
        model={filterModel} value={filters} onChange={setFilters} plain
        afterResults={shown < filtered.length && <button className="load-more" onClick={() => setShown((count) => count + 4)}>Load more <span>{shown} / {filtered.length}</span></button>}
      >{(mobileFilter) => <>
      <div className="mb-5 grid grid-cols-2 items-center gap-2 border-y border-[#cfc3b3] py-3 text-sm min-[821px]:grid-cols-[minmax(0,1fr)_auto] min-[821px]:gap-4">
        <div className="col-span-2 flex min-h-11 items-center gap-2 border-b border-[#cfc3b3] min-[821px]:col-span-1"><SearchIcon /><label className="sr-only" htmlFor="product-search">Search products</label><input className="min-h-11 min-w-0 flex-1 focus-visible:outline-2 focus-visible:outline-[#76582c]" id="product-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search the collection" /></div>
        {mobileFilter}
        <label className="flex min-w-0 items-center gap-2"><span className="sr-only min-[821px]:not-sr-only">Sort by</span><select className="min-h-11 min-w-0 flex-1 border border-[#cfc3b3] px-2 focus-visible:outline-2 focus-visible:outline-[#76582c]" value={sort} onChange={(event) => setSort(event.target.value)}><option>Featured</option><option>Newest</option><option>Price: Low to High</option><option>Price: High to Low</option></select></label>
      </div>
      <div className="mb-5 flex flex-wrap justify-between gap-2 text-sm text-[#655b50]"><p aria-live="polite">{filtered.length} {filtered.length === 1 ? 'frame' : 'frames'}</p><p>*Sample catalogue prices.</p></div>
      <ActiveCollectionFilters value={filters} onChange={setFilters} plain />
      {filtered.length ? (
        <div className="shop-product-grid">
          {filtered.slice(0, shown).map((product) => <ProductCard product={product} key={product.id} />)}
        </div>
      ) : (
        <div className="empty-results"><p className="eyebrow eyebrow--dark">No frames found</p><h3>Try a different point of view.</h3><p>Adjust your search or filters to explore more of the collection.</p><button className="button button--gold" onClick={reset}>Reset filters</button></div>
      )}
      </>}</CollectionFilterLayout>
    </section>
  )
}

function CampaignSection() {
  return (
    <section className="shop-campaign reveal">
      <img src="/images/sac-shop-campaign.png" alt="Models wearing premium eyewear in warm architectural light" />
      <div />
      <article>
        <p className="eyebrow">The SAC experience</p>
        <h2>Beyond the Ordinary.</h2>
        <p>Discover eyewear that brings together individuality, thoughtful design and timeless style.</p>
        <a className="button button--light" href="#collection">Explore the collection</a>
      </article>
    </section>
  )
}

function StoreSection() {
  return (
    <section className="store-section">
      <div className="store-image reveal">
        <img src="/images/sac-boutique-reference.png" alt="Premium eyewear boutique interior shown as a visual reference" />
        <span>Visual reference — not the SAC store location</span>
      </div>
      <article className="reveal">
        <p className="eyebrow eyebrow--dark">Experience SAC</p>
        <h2>A Closer Look.<br />A Better Experience.</h2>
        <p>Some things are better experienced in person. Visit our store, explore our collection and find the frames that feel uniquely yours.</p>
        <p className="store-note">Store address and directions will appear here once verified location details are available.</p>
        <a className="shop-text-link" href="#shop-footer">Contact SAC <Arrow /></a>
      </article>
    </section>
  )
}

// function ReviewsSection() {
//   return (
//     <section className="reviews-section">
//       <ShopHeading eyebrow="Customer stories" title="Words That Matter." copy="Real experiences from our customers." />
//       <div className="reviews-empty reveal">
//         <span>“</span>
//         <h3>Verified stories, shared honestly.</h3>
//         <p>Customer reviews will be published here when verified review content is connected. No placeholder ratings or testimonials have been fabricated.</p>
//         <i />
//       </div>
//     </section>
//   )
// }

export default function ShopPage() {
  return (
    <main className="shop-page">
      <ShopHero />
      <ShopCategories />
      <MostLoved />
      <Collection />
      <CampaignSection />
      <StoreSection />
      {/* <ReviewsSection /> */}
      <div id="shop-footer" />
    </main>
  )
}
