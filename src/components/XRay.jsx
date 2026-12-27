import { useEffect, useRef } from 'react'
import { ScrollTrigger } from '../lib/scroll'

// Press X: see how the page is built, with live numbers measured in this browser.
const PARTS = [
  ['.nav', 'Nav · glass + active section'],
  ['#top', 'Hero · canvas audience + CSS follow spot'],
  ['#about', 'About · scroll-scrubbed words'],
  ['.clarity', 'Clarity · one CSS variable moves 6 pieces'],
  ['#skills', 'Skills · velocity-reactive marquee'],
  ['#experience', 'Experience · self-drawing timeline'],
  ['#work', 'Projects · vertical scroll → horizontal 3D'],
  ['#wall', 'Wall · Firestore realtime, lazy loaded'],
  ['#contact', 'Contact · gradient sheen text'],
]

export default function XRay({ on }) {
  const box = useRef(null)
  const tag = useRef(null)
  const out = useRef({})

  useEffect(() => {
    if (!on) return
    const marked = PARTS.map(([sel, label]) => {
      const el = document.querySelector(sel)
      el?.setAttribute('data-xray', `<${label.split(' · ')[0]} />  ${label.split(' · ')[1]}`)
      return el
    })
    document.documentElement.classList.add('xray')

    let raf, frames = 0, since = performance.now()
    const loop = (now) => {
      frames++
      if (now - since > 500) {
        const max = document.documentElement.scrollHeight - innerHeight
        out.current.fps.textContent = Math.round((frames * 1000) / (now - since))
        out.current.nodes.textContent = document.getElementsByTagName('*').length
        out.current.st.textContent = ScrollTrigger.getAll().length
        out.current.scroll.textContent = `${Math.round((scrollY / Math.max(1, max)) * 100)}%`
        out.current.view.textContent = `${innerWidth}×${innerHeight}`
        frames = 0
        since = now
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    const inspect = (e) => {
      const el = document.elementFromPoint(e.clientX, e.clientY)
      if (!el || el.closest('.xray-ui')) return (box.current.style.opacity = 0)
      const r = el.getBoundingClientRect()
      Object.assign(box.current.style, { opacity: 1, left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` })
      const cls = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/)[0] : ''
      tag.current.textContent = `${el.tagName.toLowerCase()}${cls}  ${Math.round(r.width)}×${Math.round(r.height)}`
    }
    const hide = () => (box.current.style.opacity = 0)
    window.addEventListener('pointermove', inspect)
    window.addEventListener('scroll', hide, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', inspect)
      window.removeEventListener('scroll', hide)
      document.documentElement.classList.remove('xray')
      marked.forEach((el) => el?.removeAttribute('data-xray'))
    }
  }, [on])

  return (
    <div className="xray-ui">
      {on && (
        <>
          <div className="xray-box" ref={box} aria-hidden="true"><span ref={tag} /></div>
          <aside className="xray-hud" aria-label="Page diagnostics">
            <b>X-RAY · LIVE</b>
            <dl>
              {[['fps', 'Frames / sec'], ['nodes', 'DOM nodes'], ['st', 'Scroll triggers'], ['scroll', 'Scrolled'], ['view', 'Viewport']].map(([k, l]) => (
                <div key={k}><dt>{l}</dt><dd ref={(el) => (out.current[k] = el)}>…</dd></div>
              ))}
            </dl>
            <p>React · Vite · GSAP · Lenis · Framer Motion · Firebase</p>
          </aside>
        </>
      )}
    </div>
  )
}
