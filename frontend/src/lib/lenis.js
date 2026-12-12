let activeLenis = null

export function setLenis(instance) {
  activeLenis = instance
}

// Target sections carry `scroll-margin-top` in CSS to clear the fixed navbar;
// Lenis honors that automatically, so no extra offset is needed here (adding
// one double-counts the CSS margin and overshoots the scroll distance).
export function scrollToSection(target, options = {}) {
  if (activeLenis) {
    activeLenis.scrollTo(target, { duration: 1.2, ...options })
    return
  }
  document.querySelector(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
