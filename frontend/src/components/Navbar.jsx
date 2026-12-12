import { useEffect, useState } from 'react'
import { useCart } from '../context/CartContext'
import { scrollToSection } from '../lib/lenis'

const LOGO_URL =
  'https://raw.githubusercontent.com/azure-2k4/WesternGhatsBrochure/d2edb106ea36ae4d9b6fe6ae23cf4fe9aaed42e4/Jun%2010%2C%202026%2C%2011_58_03%20AM.png'

const LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Products', href: '#products' },
  { label: 'Community', href: '#community' },
  { label: 'Process', href: '#process' },
  { label: 'Contact', href: '#contact' },
]

function NavCartButton() {
  const { totalItems, openCart } = useCart()

  return (
    <button type="button" className="nav-cart-btn" onClick={openCart} aria-label="Open cart">
      <svg viewBox="0 0 24 24" className="nav-cart-icon">
        <path
          d="M7 8V6.5a5 5 0 0 1 10 0V8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <rect x="4.5" y="8" width="15" height="12" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <span>Cart</span>
      {totalItems > 0 && <span className="nav-cart-count">{totalItems}</span>}
    </button>
  )
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [logoError, setLogoError] = useState(false)

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 40)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function handleNavClick(e, href) {
    e.preventDefault()
    setMenuOpen(false)
    scrollToSection(href)
  }

  return (
    <header className={`site-nav${scrolled ? ' scrolled' : ''}`}>
      <div className="site-nav-inner">
        <a href="#home" className="site-nav-brand" onClick={(e) => handleNavClick(e, '#home')}>
          {!logoError ? (
            <img src={LOGO_URL} alt="Atmranya" onError={() => setLogoError(true)} />
          ) : (
            <span className="site-nav-brand-fallback">🌿</span>
          )}
          <span>Atmranya</span>
        </a>

        <nav className={`site-nav-links${menuOpen ? ' open' : ''}`}>
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} onClick={(e) => handleNavClick(e, link.href)}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="site-nav-actions">
          <NavCartButton />
          <button
            type="button"
            className={`site-nav-toggle${menuOpen ? ' open' : ''}`}
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  )
}
