import { useLayoutEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { skillGroups, skillRows } from '../data/content'
import Split from './Split'

export default function Skills() {
  const root = useRef(null)

  useLayoutEffect(() => {
    let tickFn
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.sk-title .wi', {
          yPercent: 112, rotate: 3, ease: 'none', stagger: 0.1,
          scrollTrigger: { trigger: '.sk-title', start: 'top 88%', end: 'top 35%', scrub: 0.6 },
        })
        gsap.from('.chip', {
          y: 28, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.035,
          scrollTrigger: { trigger: '.sk-grid', start: 'top 82%' },
        })
        // Two marquees run in opposite directions and surge with scroll velocity.
        const rows = gsap.utils.toArray('.mq-track')
        const tweens = rows.map((r, i) => ({
          dir: i % 2 ? -1 : 1,
          tw: gsap.fromTo(r, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, repeat: -1, duration: 34, ease: 'none' }),
        }))
        const boost = { v: 0 }
        ScrollTrigger.create({
          trigger: root.current, start: 'top bottom', end: 'bottom top',
          onUpdate: (self) => { boost.v = Math.max(boost.v, Math.min(Math.abs(self.getVelocity()) / 220, 9)) },
        })
        tickFn = () => {
          boost.v *= 0.94
          tweens.forEach(({ tw }) => tw.timeScale(1 + boost.v))
        }
        gsap.ticker.add(tickFn)
        // Skew the rows slightly while scrolling fast.
        gsap.to('.mq-row', { skewX: -6, ease: 'none', scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: true } })
      })
    }, root)
    return () => {
      tickFn && gsap.ticker.remove(tickFn)
      ctx.revert()
    }
  }, [])

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--sx', e.clientX - r.left + 'px')
    e.currentTarget.style.setProperty('--sy', e.clientY - r.top + 'px')
  }

  return (
    <section id="skills" className="scene skills" data-scene="dark" data-cover ref={root}>
      <div className="scene-inner">
        <div className="sec-head"><span>02 / THE TOOLKIT</span><span>SKILLS</span></div>
        <div className="sk-top">
          <h2 className="sk-title big"><Split text={'Tools are\nonly the *start.*'} /></h2>
          <p className="sk-note">A practical toolkit for building interfaces, connecting services and solving product problems.</p>
        </div>
      </div>

      <div className="marquee" aria-hidden="true">
        {skillRows.map((row, ri) => (
          <div className="mq-row" key={ri}>
            <div className="mq-track">
              {[0, 1].map((c) => (
                <div className="mq-set" key={c}>
                  {row.map((s) => (
                    <span key={s} className={ri ? 'solid' : ''}>{s}<i>✦</i></span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="scene-inner">
        <div className="sk-grid" onPointerMove={onMove}>
          {skillGroups.map((g, i) => (
            <div className="sk-group" key={g.title}>
              <small>0{i + 1}</small>
              <h3>{g.title}</h3>
              <ul>
                {g.items.map((s) => <li className="chip" key={s}>{s}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
