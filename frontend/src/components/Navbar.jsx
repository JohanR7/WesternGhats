import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { LOGOS } from '../lib/brand'
import { scrollToSection } from '../lib/lenis'

const LEFT_LINKS = [
  { label: 'About', to: '/story' }, // separate page
  { label: 'Contact Us', href: '#contact' },
]

const RIGHT_LINKS = [{ label: 'Products', href: '#products' }]

// On mobile, every link lives in the dropdown menu.
const MENU_LINKS = [...LEFT_LINKS, ...RIGHT_LINKS]

const MOBILE_QUERY = '(max-width: 900px)'

function NavCartButton() {
  const { totalItems, openCart } = useCart()

  return (
    <button type="button" className="nav-cart-btn" onClick={openCart} aria-label="Open cart">
      <svg viewBox="0 0 24 24" className="nav-cart-icon" aria-hidden="true">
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

// Placeholder: login / sign-up logic will be added later.
function AuthButton({ className = '' }) {
  return (
    <button type="button" className={`nav-auth-btn ${className}`.trim()}>
      Login / Sign up
    </button>
  )
}

// solid: always use the filled (scrolled) look — for pages without a dark hero.
export default function Navbar({ solid = false }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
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

  // Close the mobile menu if the window grows back to desktop width.
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY)
    function onChange(e) {
      if (!e.matches) setMenuOpen(false)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  function handleNavClick(e, href) {
    e.preventDefault()
    setMenuOpen(false)
    // Sections live on the store page; from any other page, go there first.
    if (pathname !== '/') {
      navigate(`/${href}`)
      return
    }
    scrollToSection(href)
  }

  function renderLinks(links) {
    return links.map((link) =>
      link.to ? (
        <Link key={link.to} to={link.to}>
          {link.label}
        </Link>
      ) : (
        <a key={link.href} href={link.href} onClick={(e) => handleNavClick(e, link.href)}>
          {link.label}
        </a>
      ),
    )
  }

  const navClass = ['site-nav', (scrolled || solid) && 'scrolled', menuOpen && 'menu-open'].filter(Boolean).join(' ')

  return (
    <header className={navClass}>
      <div className="site-nav-inner">
        {/* Left: menu toggle (mobile) + name + links (desktop) */}
        <div className="site-nav-left">
          <button
            type="button"
            className={`site-nav-toggle${menuOpen ? ' open' : ''}`}
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            aria-controls="site-nav-mobile"
          >
            <span />
            <span />
            <span />
          </button>
          <a href="#home" className="site-nav-wordmark" onClick={(e) => handleNavClick(e, '#home')}>
            Atmranya
          </a>
          <nav className="site-nav-links" aria-label="Primary">
            {renderLinks(LEFT_LINKS)}
          </nav>
        </div>

        {/* Center: logo */}
        <a
          href="#home"
          className="site-nav-brand"
          aria-label="Atmranya, back to top"
          onClick={(e) => handleNavClick(e, '#home')}
        >
          {!logoError ? (
            <img src={LOGOS.submarkInverse} alt="Atmranya" onError={() => setLogoError(true)} />
          ) : (
            <span className="site-nav-brand-fallback" aria-hidden="true">
              🌿
            </span>
          )}
        </a>

        {/* Right: links + auth (desktop), cart (always) */}
        <div className="site-nav-right">
          <nav className="site-nav-links" aria-label="Shop">
            {renderLinks(RIGHT_LINKS)}
          </nav>
          <AuthButton />
          <NavCartButton />
        </div>
      </div>

      {/* Mobile dropdown */}
      <nav id="site-nav-mobile" className={`site-nav-mobile${menuOpen ? ' open' : ''}`} aria-label="Menu">
        {renderLinks(MENU_LINKS)}
        <AuthButton className="in-menu" />
      </nav>
    </header>
  )
}