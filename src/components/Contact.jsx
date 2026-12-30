import { useLayoutEffect, useRef, useState } from 'react'
import { FaEnvelope, FaGithub, FaInstagram, FaLinkedinIn } from 'react-icons/fa6'
import { gsap, scrollToId } from '../lib/scroll'
import { profile } from '../data/content'
import Split from './Split'
import Signature from './Signature'

// A row with an empty link stays hidden, so Instagram appears once you add its URL in content.js.
const LINKS = [
  { name: 'Email', note: profile.email, url: `mailto:${profile.email}`, Icon: FaEnvelope, tint: '#8b7cff' },
  { name: 'LinkedIn', note: 'Connect with me', url: profile.linkedin, Icon: FaLinkedinIn, tint: '#8fdce1' },
  { name: 'GitHub', note: '@currentlyintellectual', url: profile.github, Icon: FaGithub, tint: '#f2f0ea' },
  { name: 'Instagram', note: 'Behind the code', url: profile.instagram, Icon: FaInstagram, tint: '#ffc9a8' },
]

export default function Contact({ onTerminal }) {
  const root = useRef(null)
  const title = useRef(null)
  const [copied, setCopied] = useState(false)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // The page above lifts away like a sheet, uncovering this one underneath.
        gsap.fromTo('.ct-under', { yPercent: -34 }, {
          yPercent: 0, ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 10%', scrub: true },
        })
        gsap.fromTo('.ct-shade', { opacity: 0.85 }, {
          opacity: 0, ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 10%', scrub: true },
        })
        gsap.from('.ct-title .wi', {
          yPercent: 118, rotate: 5, duration: 1.2, ease: 'power4.out', stagger: 0.1,
          scrollTrigger: { trigger: '.ct-title', start: 'top 85%' },
        })
        gsap.from('.ct-link-in', {
          yPercent: 100, duration: 1, ease: 'power4.out', stagger: 0.1,
          scrollTrigger: { trigger: '.ct-links', start: 'top 85%' },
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
      <div className="ct-shade" aria-hidden="true" />
      <div className="ct-under">
        <div className="scene-inner">
          <div className="sec-head"><span>06 / START A CONVERSATION</span><span>PUNE, INDIA · OPEN TO OPPORTUNITIES</span></div>
          <p className="ct-kicker">HAVE SOMETHING INTERESTING IN MIND?</p>
          <h2 className="ct-title metal" ref={title}>
            <Split text={'Let’s make it *real.*'} />
          </h2>

          <ul className="ct-links">
            {LINKS.filter((l) => l.url).map(({ name, note, url, Icon, tint }, i) => (
              <li className="ct-link" key={name} style={{ '--tint': tint }}>
                <div className="ct-link-in">
                  <a href={url} {...(url.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})} data-cursor="Open">
                    <small>0{i + 1}</small>
                    <b>{name}</b>
                    <span className="ct-note">{note}</span>
                    <i className="ct-icon"><Icon aria-hidden="true" /></i>
                    <em aria-hidden="true">↗</em>
                  </a>
                  {name === 'Email' && (
                    <button className="ct-copy" onClick={copy} aria-live="polite">{copied ? 'Copied ✓' : 'Copy'}</button>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <Signature />

          <div className="ct-foot">
            <span>DESIGNED &amp; BUILT BY ABDUL HAMID SAYYED · © 2026</span>
            <button onClick={onTerminal}>OPEN TERMINAL ⌘K</button>
            <button onClick={() => scrollToId('top')}>BACK TO TOP ↑</button>
          </div>
        </div>
      </div>
    </footer>
  )
}
