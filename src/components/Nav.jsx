import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, scrollToId, getLenis } from '../lib/scroll'
import { sections } from '../data/content'
import Magnetic from './Magnetic'

// Floating glass pill. Hides on scroll down, returns on scroll up, tints itself to the scene underneath.
export default function Nav({ onTerminal, ready, xray, onXray }) {
  const bar = useRef(null)
  const progress = useRef(null)
  const [scene, setScene] = useState('dark')
  const [active, setActive] = useState('')
  const [hidden, setHidden] = useState(false)
  const [menu, setMenu] = useState(false)
  const [index, setIndex] = useState(1)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(progress.current, {
        scaleX: 1, ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: 0.2 },
      })
      const all = ['top', ...sections.map((s) => s.id)]
      all.forEach((id, i) => {
        const el = document.getElementById(id)
        if (!el) return
        ScrollTrigger.create({
          trigger: el, start: 'top 45%', end: 'bottom 45%',
          onToggle: (self) => {
            if (!self.isActive) return
            setActive(id === 'top' ? '' : id)
            setIndex(i + 1)
          },
        })
        if (id === 'top') return
        ScrollTrigger.create({
          trigger: el, start: 'top 60px', end: 'bottom 60px',
          onToggle: (self) => self.isActive && setScene(el.dataset.scene || 'dark'),
        })
      })
      // The hero ends in an ivory reveal, so the nav flips to its light tint part-way through the pin.
      ScrollTrigger.create({
        trigger: '#top', start: 'top top', end: '+=140%',
        onUpdate: (self) => setScene(self.progress > 0.66 ? 'light' : 'dark'),
      })
    })
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    let last = 0
    const onScroll = () => {
      const y = window.scrollY
      setHidden(y > last && y > 240)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (id) => {
    setMenu(false)
    scrollToId(id)
  }
  useEffect(() => {
    getLenis() && (menu ? getLenis().stop() : getLenis().start())
  }, [menu])

  return (
    <>
      <div className="progress" aria-hidden="true"><i ref={progress} /></div>
      <header ref={bar} className={`nav ${scene} ${hidden && !menu ? 'is-hidden' : ''} ${ready ? 'is-ready' : ''}`}>
        <button className="nav-logo" onClick={() => go('top')} aria-label="Back to top" data-cursor="Top">
          AH<span>.</span>
        </button>
        <nav className="nav-links" aria-label="Primary">
          {sections.map((s) => (
            <button key={s.id} className={active === s.id ? 'on' : ''} onClick={() => go(s.id)}>
              {s.label}
            </button>
          ))}
        </nav>
        <div className="nav-right">
          <button className={`nav-xray ${xray ? 'on' : ''}`} onClick={onXray} aria-pressed={xray} aria-label="X-ray mode (press X)" data-cursor="X-ray">
            X-ray
          </button>
          <Magnetic strength={0.25}>
            <button className="nav-term" onClick={onTerminal} aria-label="Open terminal (Control or Command K)" data-cursor="Terminal">
              <kbd>⌘ K</kbd> <span>Terminal</span>
            </button>
          </Magnetic>
          <button className="nav-burger" aria-expanded={menu} aria-label="Menu" onClick={() => setMenu((v) => !v)}>
            <i /><i />
          </button>
        </div>
      </header>
      <div className={`sheet ${menu ? 'open' : ''}`} aria-hidden={!menu}>
        {sections.map((s, i) => (
          <button key={s.id} tabIndex={menu ? 0 : -1} onClick={() => go(s.id)} style={{ '--i': i }}>
            <small>0{i + 1}</small>
            {s.label}
          </button>
        ))}
        <button tabIndex={menu ? 0 : -1} onClick={() => { setMenu(false); onTerminal() }} style={{ '--i': sections.length }}>
          <small>⌘K</small>Terminal
        </button>
      </div>
      <div className={`counter ${scene}`} aria-hidden="true">
        <b>{String(index).padStart(2, '0')}</b> / {String(sections.length + 1).padStart(2, '0')}
      </div>
    </>
  )
}
