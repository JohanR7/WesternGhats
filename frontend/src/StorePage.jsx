import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import CartButton from './components/CartButton'
import Navbar from './components/Navbar'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import { scrollToSection } from './lib/lenis'
import Contact from './sections/Contact'
import Footer from './sections/Footer'
import Hero from './sections/Hero'
import Products from './sections/Products'
import Vision from './sections/Vision'

function PageRule() {
  return <div className="page-rule" />
}

function StorePage() {
  const { hash } = useLocation()
  const navType = useNavigationType()
  useSmoothScroll()

  // Arriving from another page: jump to the section in the link (e.g. /#contact),
  // otherwise start at the top. Refresh / back button keep the browser's own
  // scroll position. Waits a frame so the pinned Products spacer exists.
  useEffect(() => {
    if (!hash && navType !== 'PUSH') return
    const id = requestAnimationFrame(() => {
      if (hash) scrollToSection(hash, { immediate: true })
      else window.scrollTo(0, 0)
    })
    return () => cancelAnimationFrame(id)
  }, [hash, navType])

  return (
    <>
      <Navbar />
      <div className="wg-page">
        <Hero />
        <Products />
        <PageRule />

        <Vision />

        <Contact />
        <Footer />
      </div>

      <CartButton />
    </>
  )
}

export default StorePage
