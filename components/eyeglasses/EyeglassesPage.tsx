"use client";
import { useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { eyeglassesProducts } from '@/store/commerce'
import { ProductCard } from '@/components/ProductCard'
import { ActiveCollectionFilters, CollectionFilterLayout, createFilterModel, emptyFilters, initialCollectionFilters, matchesFilters } from '@/components/collections/CollectionFilters'

const filterModel = createFilterModel(eyeglassesProducts)

function Arrow() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 12h15M14 7l5 5-5 5" /></svg>
}

export default function EyeglassesPage() {
  const searchParams = useSearchParams()
  const [filters, setFilters] = useState(() => initialCollectionFilters(searchParams))
  const [sort, setSort] = useState(searchParams.get('sort') ?? 'Featured')
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const clear = () => setFilters(emptyFilters())
  const chooseStyle = (style: string) => {
    setFilters({ ...emptyFilters(), choices: { style: [style] } })
    document.getElementById('eye-catalogue')?.scrollIntoView()
  }

  const visible = useMemo(() => {
    const list = eyeglassesProducts.filter((product) => matchesFilters(product, filters))
    if (sort === 'New Arrivals') return [...list].reverse()
    if (sort === 'Price Low to High') return [...list].sort((a, b) => (a.price ?? 0) - (b.price ?? 0))
    if (sort === 'Price High to Low') return [...list].sort((a, b) => (b.price ?? 0) - (a.price ?? 0))
    return list
  }, [filters, sort])

  const faqs = [
    ['How do I choose the right frame shape?', 'Consider the proportions you enjoy in a frame and compare them with a pair that already feels comfortable. SAC assistance can help you explore available silhouettes.'],
    ['Can I order eyeglasses in bulk?', 'Yes. Use the bulk enquiry form to share quantities, preferred styles and your expected timeline.'],
    ['Are different frame colours available?', 'Available colour options are displayed on each product card. Final availability should be confirmed with SAC.'],
    ['Can I request customized orders?', 'Custom frame, lens and branding ideas can be submitted for feasibility review through the enquiry form.'],
    ['How do I get assistance with my selection?', 'Use the WhatsApp action or contact SAC through the bulk and custom enquiry experience.'],
  ]

  return (
    <main className="eyeglasses-page">
      <section className="eye-hero">
        <img src="/images/eyeglasses/hero.png" alt="Model wearing elegant gold optical frames" />
        <div />
        <article>
          <p className="eyebrow">The SAC Eyewear Collection</p><h1>See the World Differently.</h1>
          <p>Frames that define your perspective. Designed for every version of you.</p>
          <div><a className="button button--gold" href="#eye-catalogue">Explore eyeglasses</a><a className="button button--outline" href="#eye-styles">Discover your style</a></div>
          <small>The Seasonal Edit <i /> Special prices on selected frames</small>
        </article>
      </section>

      <section className="eye-shopping block!" id="eye-catalogue">
        <CollectionFilterLayout model={filterModel} value={filters} onChange={setFilters} plain>{(mobileFilter) => <div className="eye-catalogue">
          <header><div><p className="eyebrow eyebrow--dark">The optical collection</p><h2>All Eyeglasses</h2><span aria-live="polite">{visible.length} {visible.length === 1 ? 'frame' : 'frames'}</span></div><label>Sort by<select value={sort} onChange={(event) => setSort(event.target.value)}><option>Featured</option><option>New Arrivals</option><option>Price Low to High</option><option>Price High to Low</option><option>Best Selling</option></select></label></header>
          <div className="my-5 grid grid-cols-2 gap-2 min-[821px]:hidden">{mobileFilter}<label><span className="sr-only">Sort products</span><select className="min-h-11 w-full min-w-0 border border-[#cfc3b3] px-2 text-sm focus-visible:outline-2 focus-visible:outline-[#76582c]" value={sort} onChange={(event) => setSort(event.target.value)}><option>Featured</option><option>New Arrivals</option><option>Price Low to High</option><option>Price High to Low</option><option>Best Selling</option></select></label></div>
          <ActiveCollectionFilters value={filters} onChange={setFilters} plain />
          <p className="eye-price-note">*Prototype sample prices support filter and cart interactions and must be replaced with verified SAC catalogue pricing.</p>
          <div className="eye-product-grid">
            {visible.slice(0, 6).map((product) => <ProductCard product={product} key={product.id} />)}
            {visible.length >= 6 && <article className="eye-offer-card"><img src="/images/sac-editorial.png" alt="SAC optical campaign" /><div /><section><p className="eyebrow">The optical edit</p><h2>Your Next Favourite Frame Awaits.</h2><p>Discover timeless silhouettes and contemporary designs crafted to complement your everyday style.</p><a href="#eye-styles">Explore the edit <Arrow /></a></section></article>}
            {visible.slice(6).map((product) => <ProductCard product={product} key={product.id} />)}
          </div>
          {!visible.length && <div className="eye-empty"><h3>No frames match your edit.</h3><p>Adjust or clear your filters to continue exploring.</p><button className="button button--gold" onClick={clear}>Clear all filters</button></div>}
        </div>}</CollectionFilterLayout>
      </section>

      <section className="eye-style-section" id="eye-styles">
        <header><p className="eyebrow eyebrow--dark">Find your signature</p><h2>A Style for Every Side of You.</h2></header>
        <div>{[
          ['The Classics', '/images/sac-editorial.png', 'Classic'],
          ['The Bold Edit', '/images/eyeglasses/hero.png', 'Bold'],
          ['Minimal & Modern', '/images/eyeglasses/crystal-square.png', 'Minimal'],
          ['Vintage Revival', '/images/eyeglasses/espresso-oval.png', 'Vintage'],
        ].map(([title, image, value]) => <button onClick={() => chooseStyle(value)} key={title}><img src={image} alt="" /><span><small>Explore the edit</small><strong>{title}</strong><Arrow /></span></button>)}</div>
      </section>

      <section className="eye-bulk">
        <div><img src="/images/sac-eyeglasses.png" alt="Organised collection of optical frames" /></div>
        <article><p className="eyebrow">Business & Bulk Enquiries</p><h2>Great Frames. Bigger Possibilities.</h2><p>Looking to source eyewear for your business, retail store, organisation or event? Let's create something tailored to your requirements.</p><ul><li>Bulk Purchase Options</li><li>Customised Eyewear Requirements</li><li>Dedicated Order Assistance</li></ul><Link className="button button--gold" href="/bulk-custom">Request a Bulk Quote</Link><Link href="/bulk-custom">Have questions? Contact our team.</Link></article>
      </section>

      <section className="eye-trust">
        <header><p className="eyebrow eyebrow--dark">The SAC point of view</p><h2>More Than Just a Pair of Glasses.</h2></header>
        <div>{[
          ['◇', 'Thoughtful Designs', 'Considered silhouettes for everyday expression.'],
          ['○', 'Everyday Comfort', 'Explore frames with fit details as they become available.'],
          ['△', 'Styles for Every Personality', 'From understated to confidently expressive.'],
          ['□', 'Quality You Can Trust', 'Verified product details will accompany the final catalogue.'],
        ].map(([icon, title, copy]) => <article key={title}><span>{icon}</span><h3>{title}</h3><p>{copy}</p></article>)}</div>
      </section>

      <section className="eye-faq">
        <header><p className="eyebrow eyebrow--dark">A little clarity</p><h2>Frequently Asked Questions</h2></header>
        <div>{faqs.map(([question, answer], index) => <article className={openFaq === index ? 'is-open' : ''} key={question}><button onClick={() => setOpenFaq(openFaq === index ? null : index)} aria-expanded={openFaq === index}><span>{question}</span><b>{openFaq === index ? '−' : '+'}</b></button><p>{answer}</p></article>)}</div>
      </section>

      <section className="eye-final-cta"><img src="/images/eyeglasses/hero.png" alt="SAC eyeglasses editorial portrait" /><div /><article><h2>The Right Frame Changes Everything.</h2><p>Find the pair that feels like you.</p><a className="button button--light" href="#eye-catalogue">Shop eyeglasses</a></article></section>

    </main>
  )
}
