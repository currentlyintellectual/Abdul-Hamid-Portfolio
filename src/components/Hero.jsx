import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, reducedMotion, scrollToId } from '../lib/scroll'
import Magnetic from './Magnetic'
import StageScene from './StageScene'

const LINES = [['ABDUL', 'HAMID'], ['SAYYED']]

function Letters({ layer }) {
  let n = 0
  return (
    <div className={`hero-layer ${layer}`} aria-hidden="true">
      {LINES.map((parts, li) => (
        <span className="hero-line" key={li}>
          <span className="rise">
          {parts.map((word, wi) => (
            <span className="part" key={word}>
              {word.split('').map((c) => (
                <span className="hl" data-i={n++} key={n}>{c}</span>
              ))}
              {wi < parts.length - 1 && <span className="sp" />}
            </span>
          ))}
          </span>
        </span>
      ))}
    </div>
  )
}

function useClock() {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date())
  const [t, setT] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15000)
    return () => clearInterval(id)
  }, [])
  return t
}

export default function Hero({ ready, onTerminal }) {
  const root = useRef(null)
  const time = useClock()

  // Spotlight: follows the pointer, or drifts on its own on touch screens / when idle.
  useLayoutEffect(() => {
    const el = root.current
    if (reducedMotion()) {
      el.classList.add('static')
      const nameEl = el.querySelector('.hero-name')
      const fit = () => {
        nameEl.style.fontSize = '100px'
        const w = Math.max(...[...nameEl.querySelectorAll('.lit .hero-line')].map((l) => l.scrollWidth))
        const avail = el.clientWidth - parseFloat(getComputedStyle(el).paddingLeft) * 2
        nameEl.style.fontSize = Math.min((100 * avail) / w * 0.985, (el.clientHeight * 0.43) / ((innerWidth < 640 ? 3 : 2) * 0.84)) + 'px'
      }
      fit()
      document.fonts?.ready.then(fit)
      window.addEventListener('resize', fit)
      return () => window.removeEventListener('resize', fit)
    }
    const nameEl = el.querySelector('.hero-name')
    const fit = () => {
      // Fill the width whatever font is loaded, but never taller than ~58% of the hero.
      nameEl.style.fontSize = '100px'
      const lines = [...nameEl.querySelectorAll('.lit .hero-line')]
      const w = Math.max(...lines.map((l) => l.scrollWidth))
      const avail = el.clientWidth - parseFloat(getComputedStyle(el).paddingLeft) * 2
      const byWidth = (100 * avail) / w
      const rows = innerWidth < 640 ? 3 : 2
      const byHeight = (el.clientHeight * 0.43) / (rows * 0.84)
      nameEl.style.fontSize = Math.min(byWidth * 0.985, byHeight) + 'px'
    }
    fit()
    document.fonts?.ready.then(fit)
    el.addEventListener('hero:fit', fit)
    window.addEventListener('resize', fit)
    const hover = window.matchMedia('(hover: hover)').matches
    const pos = { x: innerWidth / 2, y: innerHeight * 0.45 }
    const target = { x: pos.x, y: pos.y }
    let lastMove = -1e9
    let visible = true
    const onMove = (e) => {
      target.x = e.clientX
      target.y = e.clientY
      lastMove = performance.now()
    }
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 })
    io.observe(el)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', onMove)
    const onTouch = (e) => onMove(e.touches[0])
    window.addEventListener('touchmove', onTouch, { passive: true })
    const tick = (t) => {
      if (!visible || !el.classList.contains('landed')) return
      const idle = performance.now() - lastMove > (hover ? 3500 : 1800)
      if (idle) {
        const s = t * (hover ? 0.5 : 1.1)
        target.x = innerWidth * (0.5 + Math.sin(s) * (hover ? 0.32 : 0.42))
        target.y = nameEl.offsetTop + nameEl.offsetHeight * (0.5 + Math.cos(s * 1.4) * 0.22)
      }
      pos.x += (target.x - pos.x) * 0.09
      pos.y += (target.y - pos.y) * 0.09
      const ox = innerWidth * 0.5
      const beam = 180 - (Math.atan2(pos.x - ox, pos.y + innerHeight * 0.08) * 180) / Math.PI
      el.style.setProperty('--lx', (pos.x - nameEl.offsetLeft).toFixed(1) + 'px')
      el.style.setProperty('--ly', (pos.y - nameEl.offsetTop).toFixed(1) + 'px')
      el.style.setProperty('--mx', pos.x.toFixed(1) + 'px')
      el.style.setProperty('--my', pos.y.toFixed(1) + 'px')
      el.style.setProperty('--beam', beam.toFixed(2))
    }
    gsap.ticker.add(tick)
    return () => {
      io.disconnect()
      el.removeEventListener('hero:fit', fit)
      window.removeEventListener('resize', fit)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      window.removeEventListener('touchmove', onTouch)
      gsap.ticker.remove(tick)
    }
  }, [])

  // Scroll choreography: the name flies apart through the camera while an ivory iris opens onto the About scene.
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const letters = gsap.utils.toArray('.base .hl, .lit .hl', root.current)
        const mid = 8
        gsap.set(letters, { transformPerspective: 800 })
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: 'top top', end: '+=140%', pin: true, scrub: 0.8, anticipatePin: 1, refreshPriority: 2 },
        })
        tl.fromTo('.hero-meta, .hero-foot', { opacity: 1, y: 0 }, { opacity: 0, y: -24, duration: 0.3, ease: 'power2.in', immediateRender: false }, 0)
          .fromTo(letters, { z: 0, x: 0, rotationY: 0, opacity: 1 }, {
            immediateRender: false,
            z: (i, el) => 380 + Math.abs(el.dataset.i - mid) * 45,
            x: (i, el) => (el.dataset.i - mid) * 55,
            rotationY: (i, el) => (el.dataset.i - mid) * 3,
            opacity: 0,
            duration: 0.7,
            ease: 'power2.in',
          }, 0.08)
          .fromTo('.hero-layer.mirror', { autoAlpha: 0.17 }, { autoAlpha: 0, duration: 0.2, immediateRender: false }, 0)
          .fromTo('.hero-beam, .stage-floor, .stage-beam', { opacity: 1 }, { opacity: 0, duration: 0.5, immediateRender: false }, 0.2)
          // the camera pushes over the heads and onto the stage
          .fromTo('.stage-crowd', { scale: 1, yPercent: 0, opacity: 1 }, { scale: 1.35, yPercent: 38, opacity: 0, transformOrigin: '50% 0%', duration: 0.65, ease: 'power2.in', immediateRender: false }, 0)
          .fromTo('.hero-reveal', { clipPath: 'circle(0% at 50% 62%)' }, { clipPath: 'circle(150% at 50% 62%)', duration: 0.85, ease: 'power2.inOut' }, 0.3)
          .fromTo('.hero-reveal-in', { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' }, 0.82)
      })
    }, root)
    return () => ctx.revert()
  }, [])

  // Entrance, once the loader has opened. CSS runs it on the compositor, so it stays smooth while the page boots.
  useEffect(() => {
    if (!ready) return
    const el = root.current
    if (reducedMotion()) {
      el.classList.add('go', 'landed')
      return
    }
    let off = false
    const timers = []
    const font = document.fonts?.load('700 100px "Bricolage Grotesque"').then(() => document.fonts.ready)
    // Start only when the real font is in (or after 1.2s), so the name never jumps mid-rise.
    Promise.race([font, new Promise((r) => timers.push(setTimeout(r, 1200)))]).catch(() => {}).then(() => {
      if (off) return
      el.dispatchEvent(new Event('hero:fit'))
      timers.push(setTimeout(() => el.classList.add('go'), 180))
      timers.push(setTimeout(() => {
        el.classList.add('landed')
        ScrollTrigger.refresh()
      }, 1750))
    })
    return () => {
      off = true
      timers.forEach(clearTimeout)
    }
  }, [ready])

  return (
    <section id="top" className="hero" data-scene="dark" ref={root} aria-label="Introduction">
      <div className="hero-beam" aria-hidden="true" />
      <div className="stage-beam l" aria-hidden="true" />
      <div className="stage-beam r" aria-hidden="true" />
      <div className="stage-floor" aria-hidden="true" />
      <div className="hero-vignette" aria-hidden="true" />

      <div className="hero-meta">
        <span>FULL STACK DEVELOPER</span>
        <span className="hero-tag">RINGED LIGHTS ARE NOTES · HOVER ONE</span>
        <span className="hero-live"><i /> PUNE, IN · {time} IST</span>
      </div>

      <h1 className="hero-name" aria-label="Abdul Hamid Sayyed">
        <Letters layer="base" />
        <Letters layer="lit" />
        <Letters layer="mirror" />
      </h1>

      <StageScene />

      <div className="hero-foot">
        <p>
          I build useful digital products, thoughtful interfaces <em>and reliable systems.</em>
        </p>
        <div className="hero-cta">
          <Magnetic>
            <button className="btn solid" onClick={() => scrollToId('work')} data-cursor="Go">
              Selected work <span aria-hidden="true">↓</span>
            </button>
          </Magnetic>
          <Magnetic>
            <button className="btn ghost" onClick={onTerminal} data-cursor="Open">
              <kbd>⌘ K</kbd> Terminal
            </button>
          </Magnetic>
        </div>
        <span className="hero-scroll" aria-hidden="true"><i /> SCROLL</span>
      </div>

      <div className="hero-reveal" aria-hidden="true">
        <div className="hero-reveal-in">
          <small>HELLO, I’M ABDUL HAMID</small>
          <p>
            Who is behind <em>the code?</em>
          </p>
        </div>
      </div>
    </section>
  )
}
