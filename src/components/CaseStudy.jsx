import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { projects } from '../data/content'
import { lockScroll, unlockScroll } from '../lib/scroll'
import TaskFlowDemo from './demos/TaskFlowDemo'
import EmployeeDemo from './demos/EmployeeDemo'
import VoiceDemo from './demos/VoiceDemo'
import GroceryDemo from './demos/GroceryDemo'

const DEMOS = { taskflow: TaskFlowDemo, employee: EmployeeDemo, voice: VoiceDemo, grocery: GroceryDemo }

// Full-screen case study. Locks page scroll, traps focus, closes on Escape.
export default function CaseStudy({ id, onClose }) {
  const p = projects.find((x) => x.id === id)
  const Demo = DEMOS[id]
  const root = useRef(null)
  const closeBtn = useRef(null)

  useEffect(() => {
    const prev = document.activeElement
    lockScroll()
    closeBtn.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
      if (e.key === 'Tab') {
        const f = root.current.querySelectorAll('button:not([disabled]), input, select, a[href], [tabindex]:not([tabindex="-1"])')
        if (!f.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      unlockScroll()
      prev?.focus?.()
    }
  }, [onClose])

  return (
    <motion.div
      ref={root}
      className="case"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-title"
      data-lenis-prevent
      initial={{ clipPath: 'inset(100% 0 0 0 round 32px)' }}
      animate={{ clipPath: 'inset(0% 0 0 0 round 0px)' }}
      exit={{ clipPath: 'inset(100% 0 0 0 round 32px)' }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="case-in">
        <header className="case-bar">
          <span>{p.no} / 04 — {p.kind}</span>
          <button ref={closeBtn} onClick={onClose} aria-label="Close case study" data-cursor="Close">CLOSE <kbd>ESC</kbd></button>
        </header>
        <motion.div className="case-grid" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
          <div className="case-info">
            <h2 id="case-title">{p.title}</h2>
            <p className="case-status"><i />{p.status}</p>
            <p className="case-sum">{p.summary}</p>
            <ul className="tags">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
            <h3>Capabilities</h3>
            <ul className="case-list">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            {p.decisions && (
              <>
                <h3>Architecture &amp; product decisions</h3>
                <dl className="case-dec">
                  {p.decisions.map(([t, d]) => (<div key={t}><dt>{t}</dt><dd>{d}</dd></div>))}
                </dl>
              </>
            )}
          </div>
          <div className="case-demo">
            <small className="kicker">TRY IT · LOCAL STATE ONLY, NOT CONNECTED TO ANY BACKEND</small>
            <Demo />
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
