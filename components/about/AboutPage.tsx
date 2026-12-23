import Link from 'next/link'

const principles = [
  {
    number: '01',
    title: 'Style with Intention',
    copy: 'Frames selected to feel considered, expressive and effortless in everyday life.',
  },
  {
    number: '02',
    title: 'Luxury Made Approachable',
    copy: 'A refined eyewear experience shaped around confidence, individuality and personal style.',
  },
  {
    number: '03',
    title: 'A Point of View',
    copy: 'Classic silhouettes and contemporary expressions, brought together through the SAC perspective.',
  },
]

export default function AboutPage() {
  return (
    <main className="about-page">
      <section className="about-hero">
        <img src="/images/about/sac-manifesto.png" alt="Model wearing elegant optical frames in cinematic golden light" />
        <div />
        <article>
          <p className="eyebrow">The SAC Point of View</p>
          <h1>Eyewear for<br /><em>Every Version of You.</em></h1>
          <p>Style is personal. The right frame makes it unmistakable.</p>
          <a className="button button--gold" href="#about-manifesto">Discover our perspective</a>
        </article>
        <span>Sell Any Chashme · Luxury eyewear for everyday style</span>
      </section>

      <section className="about-manifesto" id="about-manifesto">
        <div>
          <p className="eyebrow eyebrow--dark">Who we are</p>
          <span>“</span>
        </div>
        <article>
          <h2>We Believe a Frame Is More Than Something You Wear.</h2>
          <p>It is part of how you enter a room, how you express a mood and how you choose to be seen. SAC brings together timeless shapes and modern character for people who see eyewear as an extension of personal style.</p>
        </article>
      </section>

      <section className="about-principles">
        <header>
          <p className="eyebrow eyebrow--dark">The SAC signature</p>
          <h2>What Defines Our Perspective.</h2>
        </header>
        <div>
          {principles.map((principle) => (
            <article key={principle.number}>
              <span>{principle.number}</span>
              <h3>{principle.title}</h3>
              <p>{principle.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-details">
        <div className="about-details-image">
          <img src="/images/about/sac-details.png" alt="Curated eyewear frames in a warm architectural still life" />
        </div>
        <article>
          <p className="eyebrow">Considered from every angle</p>
          <h2>The Details Shape the Difference.</h2>
          <p>We are drawn to eyewear with presence: balanced silhouettes, thoughtful lines and details that reward a closer look. Every SAC edit is presented to help you find the frame that feels distinctly yours.</p>
          <div>
            <span>01 <b>Shape</b></span>
            <span>02 <b>Expression</b></span>
            <span>03 <b>Everyday Style</b></span>
          </div>
        </article>
      </section>

      <section className="about-editorial">
        <div>
          <img src="/images/sac-shop-campaign.png" alt="SAC eyewear campaign in warm architectural light" />
          <span>SAC / The everyday edit</span>
        </div>
        <article>
          <p className="eyebrow eyebrow--dark">Made personal</p>
          <h2>There Is No Single Way to Wear Confidence.</h2>
          <p>Understated or expressive. Optical or sun. Familiar or unexpected. SAC is an invitation to discover the frames that match your point of view—not someone else’s idea of it.</p>
          <nav>
            <Link href="/sunglasses">Explore sunglasses <span>→</span></Link>
            <Link href="/eyeglasses">Explore eyeglasses <span>→</span></Link>
          </nav>
        </article>
      </section>

      <section className="about-statement">
        <p className="eyebrow">The SAC philosophy</p>
        <h2>See Clearly.<br /><em>Show Up Distinctly.</em></h2>
        <div><span /><p>Luxury eyewear for everyday style</p><span /></div>
      </section>

      <section className="about-cta">
        <img src="/images/eyeglasses/hero.png" alt="SAC model wearing refined eyeglasses" />
        <div />
        <article>
          <p className="eyebrow">Find your signature</p>
          <h2>Your Next Frame Starts Here.</h2>
          <p>Explore the SAC collection and discover a style that feels like you.</p>
          <Link className="button button--light" href="/shop">Explore the collection</Link>
        </article>
      </section>
    </main>
  )
}
