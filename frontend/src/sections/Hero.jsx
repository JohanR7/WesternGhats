import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { LOGOS } from '../lib/brand'
import { scrollToSection } from '../lib/lenis'

// How many px of scroll it takes for the hero logo to fly into the navbar.
const LOGO_DOCK_DISTANCE = 250

// Class set on the navbar while the hero logo is still on its way up
// (see navbar.css): hides the navbar logo and keeps the bar transparent.
const NAV_UNDOCKED_CLASS = 'hero-logo-active'

export default function Hero() {
  const heroRef = useRef(null)
  const bgRef = useRef(null)
  const logoWrapRef = useRef(null)
  const logoMarkRef = useRef(null) // never transformed — used for measuring
  const logoFlyRef = useRef(null) // the part that moves into the navbar
  const h1Ref = useRef(null)
  const ctaRef = useRef(null)
  const scrollRef = useRef(null)
  const [logoError, setLogoError] = useState(false)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(bgRef.current, { scale: 1.06 })
      // Re-measure scroll animations once the intro has settled (the logo
      // wrapper is offset by the intro while it plays).
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => ScrollTrigger.refresh(),
      })
      tl.to(bgRef.current, { scale: 1, duration: 2.4 }, 0)
        .from(logoWrapRef.current, { opacity: 0, y: 20, duration: 0.8 }, 0.2)
        .from(h1Ref.current, { opacity: 0, y: 28, duration: 0.9 }, 0.5)
        .from(ctaRef.current, { opacity: 0, y: 20, duration: 0.8 }, 0.9)
        .from(scrollRef.current, { opacity: 0, duration: 0.8 }, 1.2)

      gsap.to(bgRef.current, {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    }, heroRef)

    const cleanupDock = setupLogoDock({
      hero: heroRef.current,
      mark: logoMarkRef.current,
      fly: logoFlyRef.current,
      ctx,
    })

    return () => {
      cleanupDock()
      ctx.revert()
    }
  }, [])

  return (
    <section className="hero" id="home" ref={heroRef}>
      <div className="hero-bg" ref={bgRef} />
      <div className="hero-z">
        <div className="hero-logo-wrap" ref={logoWrapRef}>
          <div className="hero-logo-mark" ref={logoMarkRef}>
            <div className="hero-logo-fly" ref={logoFlyRef}>
              {!logoError ? (
                <img
                  src={LOGOS.submarkInverse}
                  alt="Atmranya"
                  className="hero-logo-img"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <div className="hero-logo-fallback">
                  <div className="hero-logo-icon">
                    <svg viewBox="0 0 24 24">
                      <path d="M12 2C8 2 4 5.5 4 10c0 3 1.5 5.5 4 7v3h8v-3c2.5-1.5 4-4 4-7 0-4.5-4-8-8-8zm0 2c3.3 0 6 2.7 6 6 0 2.3-1.2 4.3-3 5.5l-.8.5H9.8l-.8-.5C7.2 14.3 6 12.3 6 10c0-3.3 2.7-6 6-6z" />
                      <path d="M10 7c0 2-2 4-2 4s2-.5 4-.5 4 .5 4 .5-2-2-2-4-1-1-2-1-2 0-2 1z" />
                    </svg>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <h1 ref={h1Ref}>
          Worth the <em>wild!</em>
        </h1>
      </div>

      {/* Bottom-right: short line + pre-book button */}
      <div className="hero-cta" ref={ctaRef}>
        <div className="hero-cta-inner">
          <p>Wild honey and forest pickles, made by the communities who know the forest.</p>
          <a
            href="#products"
            className="btn-gold"
            onClick={(e) => {
              e.preventDefault()
              scrollToSection('#products')
            }}
          >
            Pre-book now
          </a>
        </div>
      </div>
      <div className="hero-scroll" ref={scrollRef}>
        <span>Scroll</span>
        <div className="scroll-line" />
      </div>
    </section>
  )
}

/**
 * Scroll-linked hand-off of the hero logo into the navbar.
 *
 * Over the first LOGO_DOCK_DISTANCE px of scroll, the hero logo moves and
 * scales until it sits exactly on top of the (hidden) navbar logo. At that
 * point they swap: the hero copy hides and the navbar copy shows. Scrolling
 * back up reverses it. Positions are re-measured on every ScrollTrigger
 * refresh (resize, fonts/images loading), so it lands correctly at any width.
 */
function setupLogoDock({ hero, mark, fly, ctx }) {
  const nav = document.querySelector('.site-nav')
  const navBrand = nav?.querySelector('.site-nav-brand')
  if (!hero || !mark || !fly || !nav || !navBrand) return () => {}

  function setDocked(docked) {
    nav.classList.toggle(NAV_UNDOCKED_CLASS, !docked)
    gsap.set(fly, { autoAlpha: docked ? 0 : 1 })
  }
  const sync = (self) => setDocked(self.progress >= 1)
  setDocked(false)

  const range = { trigger: hero, start: 'top top', end: `+=${LOGO_DOCK_DISTANCE}` }
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  ctx.add(() => {
    if (reduceMotion) {
      // No flight — just swap once the same scroll distance has passed.
      ScrollTrigger.create({ ...range, onUpdate: sync, onRefresh: sync })
      return
    }

    // `mark` is never transformed, so its box is the logo's resting spot.
    // The navbar logo is position: fixed, so its box doesn't depend on scroll.
    function measure() {
      const target = (
        navBrand.querySelector('img, .site-nav-brand-fallback') || navBrand
      ).getBoundingClientRect()
      const from = mark.getBoundingClientRect()
      const fromCenterY = from.top + window.scrollY + from.height / 2 // page coords
      return {
        x: target.left + target.width / 2 - (from.left + from.width / 2),
        // By the end of the range the page has scrolled LOGO_DOCK_DISTANCE px,
        // which already carries the logo that far up — move it the rest.
        y: target.top + target.height / 2 - (fromCenterY - LOGO_DOCK_DISTANCE),
        scale: target.height / from.height,
      }
    }

    gsap.to(fly, {
      x: () => measure().x,
      y: () => measure().y,
      scale: () => measure().scale,
      ease: 'none',
      scrollTrigger: {
        ...range,
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: sync,
        onRefresh: sync,
      },
    })
  })

  return () => nav.classList.remove(NAV_UNDOCKED_CLASS)
}
