// Brand assets — single source of truth. Files live in /public/logos.
// Use `submark` on light backgrounds and `submarkInverse` on dark ones.
export const LOGOS = {
  submark: '/logos/AtmranyaSubmarkLogo1.webp',
  submarkInverse: '/logos/AtmranyaSubmarkLogo2.webp',
}

// Third-party widgets (e.g. Razorpay checkout) render on their own domain,
// so they need a full URL rather than a site-relative path.
export function absoluteUrl(path) {
  return new URL(path, window.location.origin).href
}
