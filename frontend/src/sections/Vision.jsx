import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import { gsap, ScrollTrigger } from '../lib/gsap'

export default function Vision() {
  const wrapRef = useRef(null)
  const bgRef = useRef(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(bgRef.current, {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      })
    }, wrapRef)
    return () => ctx.revert()
  }, [])

  return (
    <div className="vision-wrap dark" ref={wrapRef}>
      <div className="vision-bg" ref={bgRef} />
      <div className="inner">
        <Reveal as="div" className="eyebrow lt" style={{ position: 'relative', zIndex: 2 }}>
          Our Story
        </Reveal>
        <Reveal
          as="h2"
          delay={0.1}
          className="display on-dark"
          style={{ position: 'relative', zIndex: 2 }}
        >
          The soul of the <em>forest</em>
        </Reveal>
        <Reveal
          as="div"
          delay={0.2}
          className="rule center"
          style={{ position: 'relative', zIndex: 2 }}
        />
        <Reveal
          as="p"
          delay={0.3}
          className="vision-body"
          style={{ position: 'relative', zIndex: 2 }}
        >
          Atmranya comes from two Sanskrit words: <em>Atma</em>, the soul, and{' '}
          <em>Aranya</em>, the forest. Everything we make begins there, with the wild and the
          communities who have lived alongside it for generations.
        </Reveal>
        <Reveal as="div" delay={0.4} className="vision-cta">
          <Link to="/story" className="btn-gold">
            Read our story
          </Link>
        </Reveal>
      </div>
    </div>
  )
}
