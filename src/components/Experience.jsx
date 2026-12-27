import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/scroll'
import { experience, education } from '../data/content'
import Split from './Split'

export default function Experience() {
  const root = useRef(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.ex-title .wi', {
          yPercent: 112, rotate: 3, ease: 'none', stagger: 0.1,
          scrollTrigger: { trigger: '.ex-title', start: 'top 88%', end: 'top 35%', scrub: 0.6 },
        })
        // The timeline draws itself as you read.
        gsap.fromTo('.tl-line i', { scaleY: 0 }, {
          scaleY: 1, ease: 'none', transformOrigin: 'top',
          scrollTrigger: { trigger: '.tl', start: 'top 70%', end: 'bottom 60%', scrub: 0.4 },
        })
        gsap.from('.tl-point', {
          x: 30, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.09,
          scrollTrigger: { trigger: '.tl-points', start: 'top 82%' },
        })
        gsap.from('.edu-row', {
          y: 24, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1,
          scrollTrigger: { trigger: '.edu', start: 'top 88%' },
        })
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="experience" className="scene experience" data-scene="light" data-cover ref={root}>
      <div className="scene-inner">
        <div className="sec-head"><span>03 / THE JOURNEY</span><span>EXPERIENCE</span></div>
        <div className="ex-grid">
          <h2 className="ex-title big"><Split text={'Work in\n*progress.*'} /></h2>
          <div className="tl">
            <div className="tl-line" aria-hidden="true"><i /></div>
            <div className="tl-node" aria-hidden="true"><i /></div>
            <div className="tl-body">
              <div className="tl-meta"><span>{experience.company.toUpperCase()}</span><span>{experience.period}</span></div>
              <h3>{experience.role}</h3>
              <ul className="tl-points">
                {experience.points.map((p) => (
                  <li className="tl-point" key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="edu">
          <small className="kicker">EDUCATION &amp; LEARNING</small>
          {education.map(([a, b]) => (
            <div className="edu-row" key={a}><b>{a}</b><span>{b}</span></div>
          ))}
        </div>
      </div>
    </section>
  )
}
