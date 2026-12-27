import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, scrollToId } from '../lib/scroll'
import { profile } from '../data/content'
import Split from './Split'
import Magnetic from './Magnetic'

export default function Contact({ onTerminal }) {
  const root = useRef(null)
  const title = useRef(null)
  const [copied, setCopied] = useState(false)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.ct-title .wi', {
          yPercent: 118, rotate: 5, duration: 1.3, ease: 'power4.out', stagger: 0.12,
          scrollTrigger: { trigger: '.ct-title', start: 'top 80%' },
        })
        gsap.from('.ct-row > *', {
          y: 30, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1,
          scrollTrigger: { trigger: '.ct-row', start: 'top 90%' },
        })
        gsap.fromTo('.ct-title', { scale: 0.9 }, {
          scale: 1, ease: 'none', transformOrigin: 'left center',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 20%', scrub: true },
        })
      })
    }, root)
    return () => ctx.revert()
  }, [])

  const sheen = (e) => {
    const r = title.current.getBoundingClientRect()
    title.current.style.setProperty('--sheen', ((e.clientX - r.left) / r.width) * 100 + '%')
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
    } catch {
      const t = document.createElement('textarea')
      t.value = profile.email
      document.body.appendChild(t)
      t.select()
      document.execCommand('copy')
      t.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <footer id="contact" className="scene contact" data-scene="dark" ref={root} onPointerMove={sheen}>
      <div className="scene-inner">
        <div className="sec-head"><span>06 / START A CONVERSATION</span><span>PUNE, INDIA · OPEN TO OPPORTUNITIES</span></div>
        <p className="ct-kicker">HAVE SOMETHING INTERESTING IN MIND?</p>
        <h2 className="ct-title metal" ref={title}>
          <Split text={'Let’s make\nit *real.*'} />
        </h2>

        <div className="ct-row">
          <Magnetic strength={0.2}>
            <a className="ct-mail" href={`mailto:${profile.email}`} data-cursor="Write">
              {profile.email} <span aria-hidden="true">↗</span>
            </a>
          </Magnetic>
          <button className="btn ghost light" onClick={copy} aria-live="polite">
            {copied ? 'Copied ✓' : 'Copy email'}
          </button>
          <a className="btn ghost light" href={profile.github} target="_blank" rel="noreferrer" data-cursor="Open">
            GitHub <span aria-hidden="true">↗</span>
          </a>
          <button className="btn ghost light" onClick={onTerminal}><kbd>⌘ K</kbd> Terminal</button>
        </div>

        <div className="ct-foot">
          <span>DESIGNED &amp; BUILT BY ABDUL HAMID SAYYED · © 2026</span>
          <button onClick={() => scrollToId('top')}>BACK TO TOP ↑</button>
        </div>
      </div>
    </footer>
  )
}
