// One place for smooth scrolling. Lenis drives the scroll; GSAP ScrollTrigger reads it.
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let lenis = null
let tick = null

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function initScroll() {
  if (reducedMotion() || lenis) return () => {}
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95, touchMultiplier: 1.4 })
  lenis.on('scroll', ScrollTrigger.update)
  tick = (t) => lenis && lenis.raf(t * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

export const getLenis = () => lenis

export function lockScroll() {
  document.documentElement.classList.add('scroll-locked')
  lenis?.stop()
}

export function unlockScroll() {
  document.documentElement.classList.remove('scroll-locked')
  lenis?.start()
}

export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  // Menus and the terminal pause scrolling; resume first or Lenis ignores the request.
  unlockScroll()
  if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else el.scrollIntoView({ behavior: 'auto', block: 'start' })
}

export { gsap, ScrollTrigger }
