"use client";
import { FormEvent, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { allProducts, getProduct, sunglassesProducts, useCommerce } from '@/store/commerce'
import { ProductCard } from '@/components/ProductCard'
import { ActiveCollectionFilters, CollectionFilterLayout, createFilterModel, emptyFilters, initialCollectionFilters, matchesFilters } from '@/components/collections/CollectionFilters'

function Heart({ filled }: { filled: boolean }) {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M20.8 5.8c-2-2.1-5.3-2.1-7.3 0L12 7.4l-1.5-1.6a4.9 4.9 0 0 0-7.3 0c-1.8 2-1.8 5.2 0 7.2L12 22l8.8-9c1.8-2 1.8-5.2 0-7.2Z" /></svg>
}

function SunglassesHero() {
  const [imageFailed, setImageFailed] = useState(false)
  return <header className="relative isolate flex min-h-[max(35rem,calc(92svh-30px))] items-end overflow-hidden bg-[#191410] bg-[radial-gradient(ellipse_at_top_right,#604632,transparent_70%)] px-[max(1.25rem,7vw)] pt-28 pb-12 text-(--ivory) md:min-h-[clamp(38rem,85svh,53rem)] md:items-center md:pb-20">
    {!imageFailed && <img src="/images/sac-sunglasses-hero.webp" alt="" fetchPriority="high" onError={() => setImageFailed(true)} className="absolute inset-0 -z-20 size-full object-cover object-[67%_top] md:object-[center_8%]" />}
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(16,16,15,.98),rgba(16,16,15,.84)_19%,rgba(16,16,15,.08)_70%)] md:bg-[linear-gradient(90deg,rgba(16,16,15,.9),rgba(16,16,15,.8)_28%,rgba(16,16,15,.2)_63%,transparent)]" />
    <div className="w-full max-w-[35rem]">
      <p className="text-sm font-semibold tracking-[.17em] text-[#f0cc8f] uppercase">The SAC Sun Edit</p>
      <h1 className="mt-4 text-[clamp(3rem,8.5vw,7rem)] leading-[.86] font-medium tracking-[-.04em]">Sunglasses<span className="mt-2 block text-[.58em] leading-none font-normal text-[#f0cc8f] italic">Made for the light.</span></h1>
      <p className="mt-5 max-w-xs text-base leading-relaxed">Timeless silhouettes, from everyday aviators to bold statement frames.</p>
      <a href="#sun-catalogue" className="mt-6 inline-flex min-h-11 items-center gap-3 bg-(--gold) px-5 py-3 text-sm font-semibold text-(--black) hover:bg-[#d6ae6e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--ivory)">Shop sunglasses <span aria-hidden="true">↓</span></a>
    </div>
  </header>
}

const shapes = ['All Sunglasses', 'Aviator', 'Wayfarer', 'Round', 'Square', 'Rectangle', 'Sports']
const filterModel = createFilterModel(sunglassesProducts)

export function SunglassesCollectionPage() {
  const searchParams = useSearchParams()
  const [filters, setFilters] = useState(() => {
    const initial = initialCollectionFilters(searchParams)
    if (!shapes.includes(initial.choices.shape?.[0] ?? '')) delete initial.choices.shape
    return initial
  })
  const [sort, setSort] = useState('Featured')

  const filtered = useMemo(() => {
    const list = sunglassesProducts.filter((product) => matchesFilters(product, filters))
    if (sort === 'New Arrivals') return [...list].reverse()
    if (sort === 'Price Low to High') return [...list].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity))
    if (sort === 'Price High to Low') return [...list].sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity))
    return list
  }, [filters, sort])

  return (
    <main className="sunglasses-page">
      <SunglassesHero />

      <section id="sun-catalogue" className="sun-categories scroll-mt-24" aria-label="Sunglasses categories">
        {shapes.map((item, index) => {
          const product = index === 0 ? sunglassesProducts[1] : sunglassesProducts.find((entry) => entry.shape === item)
          const active = index === 0 ? !filters.choices.shape?.length : Boolean(filters.choices.shape?.includes(item))
          return <button className={active ? 'is-active' : ''} aria-pressed={active} onClick={() => setFilters((current) => ({ ...current, choices: { ...current.choices, shape: index === 0 ? [] : [item] } }))} key={item}><img src={product?.image} alt="" /><span>{item}</span></button>
        })}
      </section>

      <section className="sun-catalogue block!">
        <CollectionFilterLayout model={filterModel} value={filters} onChange={setFilters}>{(mobileFilter) => <div className="sun-results">
        <div className="mb-5 grid grid-cols-2 gap-2 min-[821px]:hidden">
          {mobileFilter}
          <label><span className="sr-only">Sort products</span><select className="min-h-11 w-full min-w-0 border border-[#cfc3b3] px-2 text-sm focus-visible:outline-2 focus-visible:outline-[#76582c]" value={sort} onChange={(event) => setSort(event.target.value)}><option>Featured</option><option>New Arrivals</option><option>Best Selling</option><option>Price Low to High</option><option>Price High to Low</option></select></label>
        </div>
          <div className="sun-results-head flex!">
            <p aria-live="polite">{filtered.length} {filtered.length === 1 ? 'product' : 'products'}</p>
            <label className="max-[820px]:hidden!">Sort by<select value={sort} onChange={(event) => setSort(event.target.value)}><option>Featured</option><option>New Arrivals</option><option>Best Selling</option><option>Price Low to High</option><option>Price High to Low</option></select></label>
          </div>
          <ActiveCollectionFilters value={filters} onChange={setFilters} />
          {filtered.length ? <div className="sun-product-grid">{filtered.map((product) => <ProductCard product={product} key={product.id} />)}</div> : <div className="sun-no-results"><h3>No frames found.</h3><p>Try another category or reset your filters.</p><button type="button" className="button button--gold mt-4" onClick={() => setFilters(emptyFilters())}>Clear all filters</button></div>}
        </div>}</CollectionFilterLayout>
      </section>

      <section className="sun-promo">
        <img src="/images/sac-shop-campaign.png" alt="SAC sunglasses campaign" />
        <div />
        <article><p className="eyebrow">The SAC perspective</p><h2>Style That Speaks For You</h2><p>Explore eyewear designed to complement every personality.</p><a className="button button--light" href="#sun-results">Explore collection</a></article>
      </section>

      <section className="bulk-promo">
        <div className="bulk-promo-image"><img src="/images/sac-signature.png" alt="Close-up of premium eyewear detailing" /></div>
        <article>
          <p className="eyebrow">Bulk & custom enquiries</p>
          <h2>Looking for Something Beyond the Ordinary?</h2>
          <p>Whether you're ordering for your business, creating your own eyewear collection or looking for customised designs, we can help bring your vision to life.</p>
          <ul><li>Bulk & Wholesale Orders</li><li>Custom Branding & Logo Printing</li><li>Custom Frame & Lens Designs</li></ul>
          <Link className="button button--gold" href="/bulk-custom">Explore Bulk & Custom Orders</Link>
        </article>
      </section>

      <section className="sun-related" id="sun-results">
        <div><p className="eyebrow eyebrow--dark">Continue exploring</p><h2>Explore More Styles</h2></div>
        <div className="sun-related-row">{sunglassesProducts.slice(1, 5).map((product) => <ProductCard product={product} key={product.id} />)}</div>
      </section>

    </main>
  )
}
// Checking for comment change nothing to check here, 
const enquiryOptions = [
  ['Bulk / Wholesale Order', 'Ordering sunglasses in larger quantities.'],
  ['Custom Branding', 'Add your own brand logo or identity.'],
  ['Custom Frame & Lens', 'Choose custom colours, materials and lens variations.'],
  ['Completely Custom Design', 'Develop a unique eyewear design based on your concept.'],
  ['Business / Corporate Orders', 'Eyewear requirements for businesses, events and organisations.'],
]

export function BulkEnquiryPage() {
  const searchParams = useSearchParams()
  const initialProduct = getProduct(searchParams.get('product') ?? undefined)
  const initialColour = searchParams.get('colour') ?? initialProduct?.swatches[0]?.name ?? ''
  const [selectedProduct, setSelectedProduct] = useState(initialProduct)
  const requestedType = searchParams.get('type')
  const [types, setTypes] = useState<string[]>(requestedType ? [requestedType] : [])
  const [quantity, setQuantity] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [fileName, setFileName] = useState('')

  const toggleType = (type: string) => setTypes((items) => items.includes(type) ? items.filter((item) => item !== type) : [...items, type])
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (submitted) return (
    <main className="enquiry-success">
      <p className="eyebrow eyebrow--dark">Enquiry received</p><span>✓</span><h1>Thank You for Sharing Your Vision.</h1>
      <p>Our team will review your requirements and get in touch with you.</p><Link className="button button--gold" href="/sunglasses">Return to sunglasses</Link>
    </main>
  )

  return (
    <main className="bulk-enquiry-page">
      <header className="enquiry-hero">
        <img src="/images/sac-sunglasses.png" alt="A curated collection of premium sunglasses" />
        <div />
        <article><p className="eyebrow">Bulk & custom enquiries</p><h1>Let's Create Something Unique.</h1><p>From bulk eyewear orders to custom designs and branded collections, tell us what you have in mind and our team will help you explore the possibilities.</p></article>
      </header>
      <form className="enquiry-form" onSubmit={submit}>
        {selectedProduct && <section className="enquiry-selected"><div><img src={selectedProduct.image} alt={selectedProduct.name} /><article><p className="eyebrow eyebrow--dark">Selected product</p><h2>{selectedProduct.name}</h2><p>{selectedProduct.sku} · {initialColour}</p></article></div><button type="button" onClick={() => setSelectedProduct(undefined)}>Remove</button></section>}
        <section className="enquiry-block">
          <div className="enquiry-block-title"><span>01</span><div><h2>How Can We Help?</h2><p>Select one or more enquiry types.</p></div></div>
          <div className="enquiry-type-grid">{enquiryOptions.map(([title, copy]) => <button type="button" className={types.includes(title) ? 'is-active' : ''} onClick={() => toggleType(title)} aria-pressed={types.includes(title)} key={title}><span>{types.includes(title) ? '✓' : '+'}</span><h3>{title}</h3><p>{copy}</p></button>)}</div>
        </section>
        <section className="enquiry-block">
          <div className="enquiry-block-title"><span>02</span><div><h2>Order Requirements</h2><p>Share the essentials. Details can be refined together later.</p></div></div>
          <div className="enquiry-fields">
            <label>Estimated Quantity<select required value={quantity} onChange={(event) => setQuantity(event.target.value)}><option value="">Select a range</option>{['25–50 pieces', '50–100 pieces', '100–250 pieces', '250–500 pieces', '500+ pieces', 'Other'].map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Preferred Frame Type<input placeholder="e.g. Aviator, square, mixed" /></label>
            <label>Preferred Frame Colour<input placeholder="Enter a colour or palette" /></label>
            <label>Preferred Lens Colour<input placeholder="Enter a lens colour" /></label>
            <label>Expected Delivery Timeline<input placeholder="Preferred date or timeframe" /></label>
            <label>Customisation Requirements<input placeholder="Logo, packaging, colour or design" /></label>
            <label className="wide">Tell Us About Your Requirements<textarea required placeholder="Describe your desired design, quantity, branding preferences or any specific requirements..." /></label>
          </div>
        </section>
        <section className="enquiry-block">
          <div className="enquiry-block-title"><span>03</span><div><h2>Have a Design or Reference?</h2><p>Upload your logo, inspiration images, sketches or product references to help us understand your vision.</p></div></div>
          <label className="upload-area"><input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={(event) => setFileName(event.target.files?.[0]?.name ?? '')} /><span>↑</span><strong>{fileName || 'Choose a PDF, PNG or JPG file'}</strong><small>{fileName ? 'File selected for this enquiry' : 'Select a reference from your device'}</small></label>
        </section>
        <section className="enquiry-block">
          <div className="enquiry-block-title"><span>04</span><div><h2>Your Information</h2><p>Tell us how our team should reach you.</p></div></div>
          <div className="enquiry-fields customer-fields">
            <label>Full Name<input required autoComplete="name" /></label>
            <label>Company / Business Name <small>Optional</small><input autoComplete="organization" /></label>
            <label>Email Address<input required type="email" autoComplete="email" /></label>
            <label>Mobile Number<input required type="tel" autoComplete="tel" /></label>
            <label>City<input required autoComplete="address-level2" /></label>
            <label>Country<input required autoComplete="country-name" /></label>
          </div>
        </section>
        <div className="enquiry-submit"><button className="button button--gold" type="submit">Submit Enquiry</button><p>Our team will review your requirements and get in touch with you.</p></div>
      </form>
    </main>
  )
}

export function WishlistPage() {
  const { wishlist } = useCommerce()
  const items = allProducts.filter((product) => wishlist.includes(product.id))
  return (
    <main className="wishlist-page">
      <header><p className="eyebrow eyebrow--dark">Your saved edit</p><h1>Wishlist</h1><p>{items.length} {items.length === 1 ? 'saved frame' : 'saved frames'}</p></header>
      {items.length ? <div className="sun-product-grid">{items.map((product) => <ProductCard product={product} key={product.id} />)}</div> : <div className="wishlist-empty"><Heart filled={false} /><h2>Your Wishlist is Empty</h2><p>Save the frames that catch your eye and return to them anytime.</p><Link className="button button--gold" href="/shop">Explore Collection</Link></div>}
    </main>
  )
}
