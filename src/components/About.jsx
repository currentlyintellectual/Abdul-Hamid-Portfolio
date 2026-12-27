import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/scroll'
import Split from './Split'
import Clarity from './Clarity'

const LEAD =
  'I’m Abdul Hamid Sayyed, a Full Stack Developer based in Pune, India. I enjoy building useful digital products, thoughtful interfaces and reliable systems.'

export default function About() {
  const root = useRef(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.about-title .wi', {
          yPercent: 112, rotate: 3, ease: 'none', stagger: 0.12,
          scrollTrigger: { trigger: '.about-title', start: 'top 88%', end: 'top 28%', scrub: 0.6 },
        })
        gsap.fromTo('.sw', { opacity: 0.14 }, {
          opacity: 1, ease: 'none', stagger: 0.12,
          scrollTrigger: { trigger: '.lead', start: 'top 82%', end: 'bottom 48%', scrub: true },
        })
        gsap.from('.about-copy .rest, .fact', {
          y: 36, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1,
          scrollTrigger: { trigger: '.about-copy .rest', start: 'top 88%' },
        })
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="about" className="scene about" data-scene="light" ref={root}>
      <div className="scene-inner">
        <div className="sec-head"><span>01 / A LITTLE CONTEXT</span><span>ABOUT</span></div>

        <div className="about-grid">
          <div>
            <h2 className="about-title big">
              <Split text={'I like turning\n*ideas* into\n*clarity.*'} />
            </h2>
          </div>
          <div className="about-copy">
            <small className="kicker">THE PERSON BEHIND THE CODE</small>
            <p className="lead">
              {LEAD.split(' ').map((w, i) => (
                <span className="sw" key={i}>{w} </span>
              ))}
            </p>
            <p className="rest">
              My work spans React interfaces, REST API integration and backend collaboration. I care about making software feel clear, reliable and considered, not just making it function.
            </p>
            <ol className="facts">
              {['Design-aware development', 'Frontend to API integration', 'Curiosity for emerging technology'].map((f, i) => (
                <li className="fact" key={f}><small>0{i + 1}</small>{f}</li>
              ))}
            </ol>
          </div>
        </div>

        <Clarity />
      </div>
    </section>
  )
}
