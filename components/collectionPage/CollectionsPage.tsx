"use client";
import { useState } from 'react'
import  Link  from 'next/link'
import { allProducts } from '@/store/commerce'
import { ProductCard } from '@/components/ProductCard'

function Arrow() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 12h15M14 7l5 5-5 5" /></svg>
}

const faceGuides = {
  Round: { copy: 'Angular and rectangular silhouettes can introduce a sense of structure.', shapes: ['Square', 'Rectangle', 'Geometric'] },
  Oval: { copy: 'Balanced proportions allow room to explore both classic and expressive shapes.', shapes: ['Aviator', 'Square', 'Cat Eye'] },
  Square: { copy: 'Round and oval frames can create a softer visual counterpoint.', shapes: ['Round', 'Oval', 'Aviator'] },
  Heart: { copy: 'Lightweight round and gently curved silhouettes can feel naturally balanced.', shapes: ['Round', 'Oval', 'Aviator'] },
  Diamond: { copy: 'Distinctive brow lines and softly curved shapes can complement defined angles.', shapes: ['Cat Eye', 'Oval', 'Geometric'] },
}

export default function CollectionsPage() {
  const [face, setFace] = useState<keyof typeof faceGuides>('Oval')

  const genderCards = [
    { name: 'Men', image: '/images/sac-editorial.png', href: '/sunglasses?gender=Men' },
    { name: 'Women', image: '/images/eyeglasses/hero.png', href: '/eyeglasses?gender=Women' },
    { name: 'Unisex', image: '/images/collections/hero.png', href: '/sunglasses?gender=Unisex' },
  ]
  const shapes = ['Aviator', 'Round', 'Square', 'Rectangle', 'Cat Eye', 'Oval', 'Geometric']
  const lensColours = [
    ['Black', '#171716', '/images/products/black-square.png', 'Smoke'],
    ['Brown', '#70472f', '/images/products/tortoise-wayfarer.png', 'Brown'],
    ['Green', '#556046', '/images/products/round-olive.png', 'Olive'],
    ['Blue', '#4f6672', '/images/products/black-sport.png', 'Smoke'],
    ['Grey', '#77716a', '/images/products/gold-aviator.png', 'Charcoal'],
    ['Gradient', 'linear-gradient(#5a4b42, #d8c8b8)', '/images/sac-sunglasses.png', 'Brown'],
  ]
  const materials = [
    ['Acetate', 'Expressive colour and sculpted silhouettes.', '/images/eyeglasses/espresso-oval.png'],
    ['Metal', 'Fine lines with a restrained visual presence.', '/images/eyeglasses/gold-geometric.png'],
    ['Titanium', 'A refined material option for future catalogue edits.', '/images/sac-signature.png'],
    ['Mixed Materials', 'Contrasting details brought into one considered frame.', '/images/about/sac-details.png'],
  ]
  const curated = [
    ['The Everyday Edit', 'Versatile frames for every point of view.', '/images/sac-editorial.png', '/eyeglasses?style=Classic'],
    ['The Signature Collection', 'Frames with presence, chosen the SAC way.', '/images/about/sac-manifesto.png', '/shop'],
    ['The Classics', 'Familiar silhouettes, confidently expressed.', '/images/products/tortoise-wayfarer.png', '/sunglasses?shape=Wayfarer'],
    ['New Arrivals', 'A fresh perspective on the everyday frame.', '/images/eyeglasses/hero.png', '/eyeglasses?sort=New+Arrivals'],
  ]

  return (
    <main className="collections-page">
      <section className="collections-hero">
        <img src="/images/collections/hero.png" alt="Models wearing a curated mix of SAC sunglasses and eyeglasses" />
        <div />
        <article>
          <p className="eyebrow">The New-Season Collection</p>
          <h1>Find Your<br /><em>Signature Frame.</em></h1>
          <p>Explore eyewear designed to complement every face, every style and every moment.</p>
          <div><a className="button button--gold" href="#collection-discovery">Explore collections</a><Link className="button button--outline" href="/about">Discover SAC</Link></div>
        </article>
      </section>

      <section className="collection-section collection-gender" id="collection-discovery">
        <header><p className="eyebrow eyebrow--dark">Begin with a point of view</p><h2>Shop By Gender.</h2></header>
        <div>{genderCards.map((item) => <Link href={item.href} key={item.name}><img src={item.image} alt="" /><span><small>Explore collection</small><strong>{item.name}</strong><Arrow /></span></Link>)}</div>
      </section>

      <section className="collection-section collection-category">
        <header><p className="eyebrow eyebrow--dark">Two ways to see it</p><h2>Shop By Category.</h2></header>
        <div>
          <Link href="/eyeglasses"><img src="/images/eyeglasses/hero.png" alt="SAC eyeglasses collection" /><span><small>Everyday vision, elevated.</small><strong>Eyeglasses</strong><Arrow /></span></Link>
          <Link href="/sunglasses"><img src="/images/sac-hero.png" alt="SAC sunglasses collection" /><span><small>A statement in every light.</small><strong>Sunglasses</strong><Arrow /></span></Link>
        </div>
      </section>

      <section className="collection-section collection-shapes">
        <header><p className="eyebrow eyebrow--dark">The silhouette edit</p><h2>Find Your Shape.</h2><p>Discover the silhouettes that define your look.</p></header>
        <div>{shapes.map((shape) => {
          const product = allProducts.find((item) => item.shape === shape) ?? allProducts[0]
          const route = product.category === 'Sunglasses' ? `/sunglasses?shape=${encodeURIComponent(shape)}` : `/eyeglasses?shape=${encodeURIComponent(shape)}`
          return <Link href={route} key={shape}><img src={product.image} alt={`${shape} frame`} /><span>{shape}</span></Link>
        })}</div>
      </section>

      <section className="collection-section collection-lenses">
        <header><p className="eyebrow eyebrow--dark">Colour in focus</p><h2>Explore Lens Colours.</h2></header>
        <div>{lensColours.map(([name, colour, image, query]) => <Link href={`/sunglasses?lens=${encodeURIComponent(query)}`} key={name}><div><img src={image} alt="" /><i style={{ background: colour }} /></div><span>{name}</span></Link>)}</div>
      </section>

      <section className="collection-section collection-materials">
        <header><p className="eyebrow">A closer look</p><h2>Crafted in Every Detail.</h2></header>
        <div>{materials.map(([name, copy, image]) => <Link href={`/eyeglasses?material=${encodeURIComponent(name)}`} key={name}><img src={image} alt="" /><span><strong>{name}</strong><p>{copy}</p><small>Explore material <Arrow /></small></span></Link>)}</div>
      </section>

      <section className="collection-section curated-collections">
        <header><p className="eyebrow eyebrow--dark">Curated by SAC</p><h2>Four Edits. Endless Expression.</h2></header>
        <div>{curated.map(([title, copy, image, href], index) => <article className={`curated-card curated-card--${index + 1}`} key={title}><Link href={href}><img src={image} alt="" /></Link><div><span>0{index + 1}</span><h3>{title}</h3><p>{copy}</p><Link href={href}>Explore collection <Arrow /></Link></div></article>)}</div>
      </section>

      <section className="collection-section collection-loved">
        <header><div><p className="eyebrow eyebrow--dark">The customer edit</p><h2>Most Loved Frames.</h2><p>Discover the frames everyone's talking about.</p></div><Link href="/shop">View all frames <Arrow /></Link></header>
        <p className="collection-data-note">Product names and prices reflect the existing prototype catalogue; unverified prices remain marked as requests or samples.</p>
        <div>{allProducts.slice(0, 8).map((product) => <ProductCard product={product} key={product.id} />)}</div>
      </section>

      {/* <section className="collection-face-guide">
        <div className="face-guide-intro"><p className="eyebrow eyebrow--dark">A guide, not a rule</p><h2>The Perfect Frame Starts With You.</h2><p>Every face is unique. Find the frames that complement yours.</p></div>
        <div className="face-guide-selector">{(Object.keys(faceGuides) as (keyof typeof faceGuides)[]).map((item) => <button className={face === item ? 'is-active' : ''} onClick={() => setFace(item)} key={item}><span className={`face-outline face-outline--${item.toLowerCase()}`} /><b>{item}</b></button>)}</div>
        <article>
          <p className="eyebrow eyebrow--dark">{face} face guide</p><h3>{faceGuides[face].copy}</h3>
          <div>{faceGuides[face].shapes.map((shape) => <Link href={`/eyeglasses?shape=${encodeURIComponent(shape)}`} key={shape}>{shape}</Link>)}</div>
          <Link className="button button--gold" href={`/eyeglasses?shape=${encodeURIComponent(faceGuides[face].shapes[0])}`}>Find my frame</Link>
        </article>
      </section> */}

      <section className="collection-bulk">
        <div><img src="/images/about/sac-details.png" alt="A curated arrangement of eyewear frames" /></div>
        <article><p className="eyebrow">Business & Custom Enquiries</p><h2>Something Bigger in Mind?</h2><p>From bulk purchases to custom eyewear requirements, let's create something exceptional together.</p>
          <nav>
            <Link href="/bulk-custom?type=Bulk+%2F+Wholesale+Order">Bulk Orders <Arrow /></Link>
            <Link href="/bulk-custom?type=Custom+Frame+%26+Lens">Custom Eyewear <Arrow /></Link>
            <Link href="/bulk-custom?type=Business+%2F+Corporate+Orders">Business / Retail Partnerships <Arrow /></Link>
          </nav>
          <Link className="button button--gold" href="/bulk-custom">Explore Bulk Orders</Link>
        </article>
      </section>
    </main>
  )
}
