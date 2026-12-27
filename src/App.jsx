import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { gsap, ScrollTrigger, initScroll, lockScroll, unlockScroll, reducedMotion } from './lib/scroll'
import Loader from './components/Loader'
import Cursor from './components/Cursor'
import Nav from './components/Nav'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Experience from './components/Experience'
import Projects from './components/Projects'
import Contact from './components/Contact'
import Terminal from './components/Terminal'
import Wall from './components/Wall'
import XRay from './components/XRay'
import CaseStudy from './components/CaseStudy'

export default function App() {
  const [intro] = useState(() => !sessionStorage.getItem('ah-intro'))
  const [ready, setReady] = useState(!intro)
  const [loading, setLoading] = useState(intro)
  const [term, setTerm] = useState(false)
  const [project, setProject] = useState(null)
  const [xray, setXray] = useState(false)
  const toggleXray = useCallback(() => setXray((v) => !v), [])

  useEffect(() => initScroll(), [])

  // Fonts change layout; re-measure every ScrollTrigger once they have loaded.
  useEffect(() => {
    // Pinned sections must be measured first, or every trigger below them is off by the pin length.
    const remeasure = () => {
      ScrollTrigger.sort()
      ScrollTrigger.refresh()
    }
    remeasure()
    document.fonts?.ready.then(remeasure)
    const t = setTimeout(remeasure, 3200)
    return () => clearTimeout(t)
  }, [])

  // Each scene dims and recedes slightly as the next one rises over it.
  useLayoutEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      document.querySelectorAll('[data-cover]').forEach((sec) => {
        const inner = sec.previousElementSibling?.querySelector('.scene-inner')
        if (!inner) return
        gsap.to(inner, {
          scale: 0.94, opacity: 0.45, ease: 'none', transformOrigin: '50% 100%',
          scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 15%', scrub: true },
        })
      })
    })
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setProject(null)
        setTerm((v) => !v)
      } else if (e.key === 'Escape') setTerm(false)
      else if (e.key.toLowerCase() === 'x' && !e.altKey && !e.repeat && !e.target.closest?.('input, textarea, select, [role="dialog"]')) toggleXray()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggleXray])

  useEffect(() => {
    term ? lockScroll() : !project && unlockScroll()
  }, [term, project])

  const openTerm = useCallback(() => setTerm(true), [])
  const closeTerm = useCallback(() => setTerm(false), [])
  const openProject = useCallback((id) => setProject(id), [])
  const closeProject = useCallback(() => setProject(null), [])

  return (
    <>
      <a className="skip" href="#about">Skip to content</a>
      {loading && <Loader onReady={() => setReady(true)} onGone={() => setLoading(false)} />}
      <Cursor />
      <Nav onTerminal={openTerm} ready={ready} xray={xray} onXray={toggleXray} />
      <main>
        <Hero ready={ready} onTerminal={openTerm} />
        <About />
        <Skills />
        <Experience />
        <Projects onOpen={openProject} />
        <Wall />
      </main>
      <Contact onTerminal={openTerm} />
      <XRay on={xray} />
      <Terminal open={term} onClose={closeTerm} onOpenProject={openProject} onXray={toggleXray} />
      <AnimatePresence>{project && <CaseStudy key={project} id={project} onClose={closeProject} />}</AnimatePresence>
    </>
  )
}
