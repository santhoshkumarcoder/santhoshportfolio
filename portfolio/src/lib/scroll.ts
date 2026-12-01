import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let instance: Lenis | null = null

/** Smooth scrolling that stays in sync with GSAP ScrollTrigger. Returns a cleanup. */
export function initSmoothScroll(): () => void {
  const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true })
  instance = lenis
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (time: number) => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis.destroy()
    instance = null
  }
}

export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (instance) instance.scrollTo(el, { offset: -72, duration: 1.2 })
  else el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function scrollToTop() {
  if (instance) instance.scrollTo(0, { duration: 1.2 })
  else window.scrollTo({ top: 0, behavior: 'smooth' })
}

export function lockScroll(lock: boolean) {
  if (lock) instance?.stop()
  else instance?.start()
}

export { gsap, ScrollTrigger }
