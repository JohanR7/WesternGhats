import { useEffect } from 'react'
import './styles/story.css'
import Navbar from './components/Navbar'
import About from './sections/About'
import Footer from './sections/Footer'

// "Our Story" — the About content, on its own page (linked from Vision + navbar).
export default function StoryPage() {
  // Arriving from a scrolled store page keeps the old scroll position; start at the top.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <>
      {/* solid: there's no dark hero behind the navbar here */}
      <Navbar solid />
      <div className="wg-page story-page">
        <About />
        <Footer />
      </div>
    </>
  )
}
