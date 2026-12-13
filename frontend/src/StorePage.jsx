import CartButton from './components/CartButton'
import CartDrawer from './components/CartDrawer'
import Navbar from './components/Navbar'
import { CartProvider } from './context/CartContext'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import About from './sections/About'
import Community from './sections/Community'
import Contact from './sections/Contact'
import Footer from './sections/Footer'
import Hero from './sections/Hero'
import Operations from './sections/Operations'
import Products from './sections/Products'
import SupplyChain from './sections/SupplyChain'
import Vision from './sections/Vision'

function PageRule() {
  return <div className="page-rule" />
}

function StorePage() {
  useSmoothScroll()

  return (
    <CartProvider>
      <Navbar />
      <div className="wg-page">
        <Hero />
        <Products />
        <PageRule />

        <About />
        <Vision />
        <PageRule />

        <Community />
        <Operations />
        <PageRule />

        <SupplyChain />

        <Contact />
        <Footer />
      </div>

      <CartButton />
      <CartDrawer />
    </CartProvider>
  )
}

export default StorePage
