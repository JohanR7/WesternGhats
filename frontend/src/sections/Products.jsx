import { useLayoutEffect, useRef } from 'react'
import Reveal from '../components/Reveal'
import { useCart } from '../context/CartContext'
import { gsap } from '../lib/gsap'

const PICKLES = [
  {
    id: 'pickle-mango',
    name: 'Wild Mango Pickle',
    size: '250 ml',
    price: 379,
    image: '/products/pickles/mango%20pickle.webp',
  },
  {
    id: 'pickle-ginger',
    name: 'Wild Ginger Pickle',
    size: '250 ml',
    price: 399,
    image: '/products/pickles/ginger%20pickle.webp',
  },
  {
    id: 'pickle-bamboo',
    name: 'Wild Bamboo Pickle',
    size: '250 ml',
    price: 399,
    image: '/products/pickles/bamboo%20pickle.webp',
  },
]

const HONEY = [
  {
    id: 'honey-normal',
    name: 'Normal Honey',
    size: '250 ml',
    price: 479,
    image: '/products/honey/natural%20honey.webp',
  },
  {
    id: 'honey-tulsi',
    name: 'Tulsi Honey',
    size: '250 ml',
    price: 499,
    image: '/products/honey/tulsi%20honey.webp',
  },
  {
    id: 'honey-ginger',
    name: 'Ginger Honey',
    size: '250 ml',
    price: 499,
    image: '/products/honey/ginger%20honey.webp',
  },
]

const DISCOVERY = [
  {
    id: 'discovery-honey',
    name: 'Honey Discovery Set',
    desc: 'Ginger + Tulsi + Normal Honey',
    size: '3 × 70 ml',
    price: 449,
    image: '/products/discover/honey%20discover%20pack.webp',
  },
  {
    id: 'discovery-pickle',
    name: 'Pickle Discovery Set',
    desc: 'Bamboo + Mango + Ginger Pickle',
    size: '3 × 70 ml',
    price: 349,
    image: '/products/discover/discoveryset%20pickle.webp',
  },
]

// Best-seller rows: honey on top, pickles below.
const ROWS = [
  { label: 'Honey', items: HONEY },
  { label: 'Pickles', items: PICKLES },
]

// The pinned horizontal scroll runs only on desktop, and only when the visitor
// hasn't asked for reduced motion. Everywhere else the rows are swipeable.
const HORIZONTAL_QUERY = '(min-width: 901px) and (prefers-reduced-motion: no-preference)'

// Same full-image card everywhere; variant only changes size/type scale
// ('row' = best-seller track, 'bundle' = Discovery Sets).
function ProductCard({ variant = 'row', id, name, desc, size, price, image }) {
  const { addItem } = useCart()

  return (
    <div className={`p-card p-card--${variant}`}>
      <div className="p-img-wrap">
        <img className="p-img" src={image} alt={name} loading="eager" />
      </div>
      <div className="p-card-body">
        <h4>{name}</h4>
        {desc && <p>{desc}</p>}
        <div className="p-card-meta">
          <span className="p-card-size">{size}</span>
          <span className="p-card-price">₹{price}</span>
        </div>
        <button
          type="button"
          className="p-add-btn"
          onClick={() => addItem({ id, name, size, price, image })}
        >
          Add to Cart
        </button>
      </div>
    </div>
  )
}

export default function Products() {
  const sectionRef = useRef(null)
  const pinRef = useRef(null)
  const trackRef = useRef(null)

  useLayoutEffect(() => {
    const section = sectionRef.current
    const pin = pinRef.current
    const track = trackRef.current
    const mm = gsap.matchMedia()

    mm.add(HORIZONTAL_QUERY, () => {
      // Switch the CSS to the side-by-side layout before measuring it.
      section.classList.add('is-horizontal')

      // How far the track must travel so its last column ends on screen.
      const distance = () => Math.max(0, track.scrollWidth - pin.clientWidth)

      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: pin,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      })

      return () => section.classList.remove('is-horizontal')
    })

    return () => mm.revert()
  }, [])

  return (
    <section className="products" id="products" ref={sectionRef}>
      {/* Best sellers — pinned + scrolls sideways on desktop, swipeable rows elsewhere */}
      <div className="bs-pin" ref={pinRef}>
        <div className="bs-track" ref={trackRef}>
          <Reveal className="bs-intro">
            <h2 className="bs-intro-title">
              Take a look at our <em>best sellers</em>
            </h2>
            <span className="bs-intro-arrow" aria-hidden="true">
              →
            </span>
          </Reveal>

          <div className="bs-rows">
            {ROWS.map((row) => (
              <div className="bs-row" key={row.label}>
                <h3 className="bs-row-label">{row.label}</h3>
                <div className="bs-row-items">
                  {row.items.map((p) => (
                    <ProductCard key={p.id} {...p} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bundles — regular vertical scroll, two containers side by side */}
      <div className="bundles">
        <div className="inner">
          <Reveal className="bundles-head">
            <div className="eyebrow">Try them all</div>
            <h2 className="display">
              Discovery <em>Sets</em>
            </h2>
          </Reveal>
          <div className="bundle-grid">
            {DISCOVERY.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.1}>
                <ProductCard variant="bundle" {...p} />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
