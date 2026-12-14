import { useEffect, useState } from 'react'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Nav } from './components/Nav'
import { Pricing } from './components/Pricing'
import { Faq, Process, Proof, Services } from './components/Sections'
import { Work } from './components/Work'

export default function App() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const root = document.documentElement
      const max = root.scrollHeight - root.clientHeight
      setProgress(max > 0 ? Math.min(1, root.scrollTop / max) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <>
      <div className="ambient" aria-hidden="true">
        <span className="ambient-blob is-teal" />
        <span className="ambient-blob is-indigo" />
        <span className="ambient-blob is-amber" />
        <span className="ambient-lines" />
        <span className="ambient-grain" />
      </div>

      <div className="progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <Nav />
      <main>
        <Hero />
        <Proof />
        <Work />
        <Services />
        <Pricing />
        <Process />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
